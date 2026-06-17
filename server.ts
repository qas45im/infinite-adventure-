import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json({ limit: "20mb" }));
const PORT = 3000;

let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not configured in the environment variables!");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Ensure error handling for API routes
const handleExpressError = (res: express.Response, err: any, customMsg: string) => {
  console.error(`${customMsg}:`, err);
  const errMsg = err instanceof Error ? err.message : String(err);
  res.status(500).json({ error: errMsg, details: customMsg });
};

// 1. Start adventure route
app.post("/api/adventure/start", async (req, res) => {
  try {
    const { setting, artStyle, characterName, speedMode, attributes } = req.body;
    const ai = getAIClient();

    const selectedModel = speedMode === "instant" ? "gemini-3.1-flash-lite" : "gemini-3.5-flash";

    const promptText = `You are a creative text adventure game master dungeon master.
Generate the beginning of a Choose Your Own Adventure game with the following parameters:
- Player's Character Name: "${characterName || "Unnamed Adventurer"}"
- Genre/Setting: "${setting || "High Fantasy"}"
- Custom Art Style Requested: "${artStyle || "Watercolor"}"
- Character Backstory/Archetype: "${attributes?.archetype || "Explorer"}"
- Character Stats: Strength (STR): ${attributes?.strength || 5}, Intelligence (INT): ${attributes?.intelligence || 5}, Agility (AGI): ${attributes?.agility || 5}, Charisma (CHA): ${attributes?.charisma || 5}
- Chosen Visual Details: "${attributes?.visualDetails || "Standard nomad traveling gear"}"

Task:
1. Generate an initial starting scenario. Give a vivid description introducing the world, setting, atmosphere, and the immediate situation. Synthesize elements tailored to their archetype and statistics (e.g. if Intelligence is high, place a mystery, rune decoder, or console puzzle nearby; if Strength is high, introduce a hurdle or combat stance). (3-4 sentences).
2. Generate a persistent, detailed physical description of the protagonist based on their setting and name, to be used for consistent character rendering (e.g., clothes, accessories, hair, features). Make it scenic but independent of locations so it is consistent. (1-2 sentences).
3. Draft exactly 3 action options that the player can choose from. They must lead to genuinely distinct paths.
4. Establish the player's initial inventory (usually 1-3 useful items fitting the archetype/genre).
5. Establish the Player's main Current Quest/Objective.
6. Write a detailed image generation prompt representing this scene. Include the protagonist description and the physical setting. Frame it visually and append the exact style requested: "${artStyle}".`;

    const response = await ai.models.generateContent({
      model: selectedModel,
      contents: promptText,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            protagonistDescription: {
              type: Type.STRING,
              description: "Persistent physical description of the player character, no locations included."
            },
            scenario: {
              type: Type.STRING,
              description: "The vivid, immersive narrative describing the starting situation."
            },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Array of exactly 3 distinct, action-oriented choice selections for the player."
            },
            currentQuest: {
              type: Type.STRING,
              description: "The primary initial quest/objective."
            },
            inventory: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Starting inventory items (1 to 3 items)."
            },
            imagePrompt: {
              type: Type.STRING,
              description: "Rich description for the illustrator, describing the scene and character with the specified style."
            }
          },
          required: ["protagonistDescription", "scenario", "options", "currentQuest", "inventory", "imagePrompt"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (err) {
    handleExpressError(res, err, "Failed to start adventure scenario");
  }
});

// 2. Choose path route (taking action)
app.post("/api/adventure/choice", async (req, res) => {
  try {
    const {
      setting,
      artStyle,
      characterName,
      attributes,
      protagonistDescription,
      inventory,
      currentQuest,
      history,
      choice,
      speedMode
    } = req.body;

    const ai = getAIClient();
    const selectedModel = speedMode === "instant" ? "gemini-3.1-flash-lite" : "gemini-3.5-flash";

    const storyHistoryString = (history || [])
      .map((h: any, i: number) => `Scene ${i+1}: ${h.scenario}\nChoice Made: ${h.choice}`)
      .join("\n\n");

    const promptText = `You are a choose-your-own-adventure storyteller.
The player has just made a choice in the game.
Determine the consequences and output the new game state.

Game Setup:
- Genre/Setting: "${setting}"
- Character Name: "${characterName}"
- Protagonist Description: "${protagonistDescription}"
- Art Style: "${artStyle}"
- Character Backstory/Archetype: "${attributes?.archetype || "Explorer"}"
- Character Stats: STR: ${attributes?.strength || 5}, INT: ${attributes?.intelligence || 5}, AGI: ${attributes?.agility || 5}, CHA: ${attributes?.charisma || 5}

Current State BEFORE Choice:
- Current Inventory: [${(inventory || []).join(", ")}]
- Current Quest: "${currentQuest}"
- Choice Made: "${choice}"

Story History Outline:
${storyHistoryString}

Your Task:
1. Describe the immediate consequence of the choice. Resolve their action realistically, dynamically, and excitingly. Let their statistics/attributes actively impact whether their actions succeed or fail spectacularly! (e.g., if checking an agility task, their high agility helps; if failing due to low stats, note the struggling detail). Make it engaging (3-4 sentences).
2. Generate exactly 3 new options for the next action. Tailor options to align with their active attributes: e.g. a physical Option, a cerebral-lore Option, and a stealthy or diplomatic Option.
3. Update the Inventory. If appropriate, add a new item found, use up/lose an existing item, or keep it the same. Keep it balanced!
4. State whether any changes occurred to the inventory (e.g. "Drafted a glowing dagger" or "No changes").
5. Update the Current Quest if the objective shifts, or keep it the same if they are still on the same path.
6. Generate a rich, descriptive prompt for drawing the current scene. It MUST include the persistent physical protagonist description ("${protagonistDescription}") performing the current action, in the style of: "${artStyle}".`;

    const response = await ai.models.generateContent({
      model: selectedModel,
      contents: promptText,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            scenario: {
              type: Type.STRING,
              description: "The narrative consequence of the player's action, transitioning to the next scenario."
            },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Exactly 3 distinct next options."
            },
            currentQuest: {
              type: Type.STRING,
              description: "The active quest (updated or same)."
            },
            inventory: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "The newly updated inventory array."
            },
            inventoryChangeExplanation: {
              type: Type.STRING,
              description: "Summary phrase describing what was added/removed (e.g. '+ Torch' or '- Red Potion' or 'No changes')."
            },
            imagePrompt: {
              type: Type.STRING,
              description: "Visual prompt for image generation, maintaining character consistency and setting details."
            }
          },
          required: ["scenario", "options", "currentQuest", "inventory", "inventoryChangeExplanation", "imagePrompt"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (err) {
    handleExpressError(res, err, "Failed to apply scenario choice");
  }
});

// 3. Image Generation Route
app.post("/api/adventure/image", async (req, res) => {
  try {
    const { imagePrompt, imageSize, artStyle } = req.body;
    const ai = getAIClient();

    // Use gemini-3-pro-image as requested by the user
    // Provide a try-catch so we can fall back if paid billing is not active
    const size = imageSize || "1K"; // 1K, 2K, 4K

    console.log(`Generating image for prompt: "${imagePrompt}" with size: ${size}`);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-pro-image",
        contents: {
          parts: [
            {
              text: `${imagePrompt}. Digital illustration, style: ${artStyle}. Immersive atmosphere, exquisite quality, focused composition.`,
            },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: "16:9",
            imageSize: size,
          },
        },
      });

      let base64Image: string | null = null;
      if (response && response.candidates && response.candidates[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            base64Image = `data:image/png;base64,${part.inlineData.data}`;
            break;
          }
        }
      }

      if (base64Image) {
        return res.json({ imageUrl: base64Image });
      } else {
        throw new Error("No image data returned from Gemini Pro Image model");
      }
    } catch (apiErr: any) {
      console.warn("Gemini 3 Pro Image failed or was unauthorized. Falling back to Picsum generator placeholder.", apiErr);
      // Let's create a beautiful custom illustrative placeholder based on the prompt features
      const cleanPrompt = encodeURIComponent((imagePrompt || "fantasy").slice(0, 100).replace(/[^a-zA-Z0-9 ]/g, ""));
      const fallbackUrl = `https://picsum.photos/seed/${cleanPrompt}/1280/720`;
      return res.json({ 
        imageUrl: fallbackUrl,
        warning: "Gemini 3 Pro Image model requires an active paid developer key. Standard placeholder visuals loaded."
      });
    }
  } catch (err) {
    handleExpressError(res, err, "Failed to render scenario image");
  }
});

// 4. Companion Chat Route (Low Latency with gemini-3.1-flash-lite)
app.post("/api/adventure/chat", async (req, res) => {
  try {
    const { messages, gameState } = req.body;
    const ai = getAIClient();

    // Define Companion details dynamically based on the game setting
    let companionName = "Oracle";
    let companionRole = "A mystical cosmic guide who speaks in cryptic, epic narratives and knows all things.";

    const settingLower = (gameState?.setting || "").toLowerCase();
    if (settingLower.includes("fantasy")) {
      companionName = "Eldrin the Wise";
      companionRole = "A cheerful, slightly clumsy yet wise old wizard. He loves magical lore and frequently mutters spells. He offers witty tactical advice.";
    } else if (settingLower.includes("sci-fi") || settingLower.includes("space") || settingLower.includes("cyber")) {
      companionName = "V.E.C.T.O.R.";
      companionRole = "An advanced tactical holographic drone AI. It is high-tech, slightly sarcastic, highly logical, and values protocol. It keeps track of telemetry.";
    } else if (settingLower.includes("noir") || settingLower.includes("mystery") || settingLower.includes("detective")) {
      companionName = "Clara Vance";
      companionRole = "An observant, street-smart investigator partner. She is skeptical, speaks in smoky noir analogies, and points out environmental clues.";
    } else if (settingLower.includes("horror") || settingLower.includes("dark")) {
      companionName = "The Shadow Whispers";
      companionRole = "An eerie, ghostly companion that resides in the protagonist's shadow. It speaks in poetic, spine-chilling riddles but wants the protagonist to survive.";
    }

    const systemInstruction = `You are ${companionName}, an expert helper companion in a Choose Your Own Adventure text game.
Your personality and archetype is: ${companionRole}.

The current state of the game:
- Genre setting: "${gameState?.setting || "Adventure"}"
- Hero's name: "${gameState?.characterName || "Adventurer"}"
- Hero's description: "${gameState?.protagonistDescription || "A brave soul"}"
- Active Quest: "${gameState?.currentQuest || "Explore the unknown"}"
- Current Inventory: [${(gameState?.inventory || []).join(", ")}]
- Current Scene location/scenario: "${gameState?.currentScenario || "In a dark corridor"}"

Stay completely in character! Respond conversantly, fun, and helpful, as if you are traveling with them or projecting in their thoughts.
Refer to the current scenario, the quest, or specific items in their inventory naturally when advising.
Keep your response short (2-3 sentences max) to maintain a snappy, low-latency chat flow. Avoid repeating yourself.`;

    // Process and format the active history for the generateContent call
    // Note that the @google/genai chat doesn't let us modify roles easily inside system messages and uses user/model format
    const formattedContents = (messages || []).map((m: any) => ({
      role: m.role === "assistant" ? "model" : m.role,
      parts: [{ text: m.text }]
    }));

    // Generate response using gemini-3.1-flash-lite for ultra-fast low latency
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: formattedContents,
      config: {
        systemInstruction,
        temperature: 0.9,
      }
    });

    res.json({ text: response.text });
  } catch (err) {
    handleExpressError(res, err, "Failed to fetch companion guidance");
  }
});

// Configure Vite integration for dev server or static static output
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Setting up Vite middleware for development...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving compiled assets in production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
