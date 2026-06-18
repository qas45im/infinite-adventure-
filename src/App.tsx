import React, { useState, useEffect } from "react";
import {
  Sparkles,
  RefreshCw,
  Image,
  Zap,
  ArrowRight,
  History,
  AlertCircle,
  HelpCircle,
  BookOpen,
  Compass,
  Layers,
  Heart,
  Coins as CoinsIcon,
  Gamepad
} from "lucide-react";
import GameSetup from "./components/GameSetup";
import SidebarTracker from "./components/SidebarTracker";
import CompanionChat from "./components/CompanionChat";
import { AdventureState, StateHistoryItem, SavedCheckpoint, CharacterAttributes } from "./types";
import { playCoinSound, playJumpSound, playPowerupSound, playHitSound, playSuccessSound, playBuzzerSound } from "./utils/audio";

export default function App() {
  const [gameState, setGameState] = useState<AdventureState | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isStoryLoading, setIsStoryLoading] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [customChoiceText, setCustomChoiceText] = useState("");
  const [hasSavedGame, setHasSavedGame] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [imageWarning, setImageWarning] = useState<string | null>(null);

  // Status message for immersive loading screens
  const [loadingStatusText, setLoadingStatusText] = useState("Consulting the cosmic threads...");

  const loadingQuotes = [
    "Spinning destiny pathways...",
    "Drafting alternate universe nodes...",
    "Arranging consistent art variables...",
    "Polishing storyteller narrative vectors...",
    "Weaving immediate consequences into reality...",
    "Rendering environment pixels...",
    "Oracle is studying your inventory items..."
  ];

  // Rotate loading quotes randomly
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isStoryLoading || isImageLoading) {
      interval = setInterval(() => {
        const randIndex = Math.floor(Math.random() * loadingQuotes.length);
        setLoadingStatusText(loadingQuotes[randIndex]);
      }, 3500);
    }
    return () => clearInterval(interval);
  }, [isStoryLoading, isImageLoading]);

  // Check if save file exists on startup
  useEffect(() => {
    const saved = localStorage.getItem("infinite_adventure_campaign_v2");
    if (saved) {
      setHasSavedGame(true);
    }
  }, []);

  // 1. Start Campaign
  const handleStartCampaign = async (setupData: {
    characterName: string;
    setting: string;
    artStyle: string;
    imageSize: "1K" | "2K" | "4K";
    speedMode: "instant" | "vivid";
    attributes: CharacterAttributes;
  }) => {
    setIsStoryLoading(true);
    setErrorMessage(null);
    setImageWarning(null);
    setLoadingStatusText("Materializing initial timeline nodes...");

    try {
      const storyRes = await fetch("/api/adventure/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(setupData), // Contains setting, style, name, attributes
      });

      if (!storyRes.ok) {
        throw new Error("Failed to formulate initial campaign scenario");
      }

      const storyData = await storyRes.json();

      const initialState: AdventureState = {
        setting: setupData.setting,
        artStyle: setupData.artStyle,
        imageSize: setupData.imageSize,
        characterName: setupData.characterName,
        attributes: setupData.attributes,
        protagonistDescription: storyData.protagonistDescription || "",
        inventory: storyData.inventory || [],
        currentQuest: storyData.currentQuest || "Explore the surroundings",
        currentScenario: storyData.scenario || "",
        currentOptions: storyData.options || [],
        imageUrl: null,
        imagePrompt: storyData.imagePrompt || "",
        history: [],
        checkpoints: [],
        speedMode: setupData.speedMode,
        health: 3,  // Retro attributes
        coins: 0,
        score: 0,
        lives: 3,
        world: "WORLD 1-1"
      };

      setGameState(initialState);
      setIsPlaying(true);
      setIsStoryLoading(false);

      // Trigger scene image generation in background so the story text loads instantly!
      triggerImageGeneration(storyData.imagePrompt, setupData.imageSize, setupData.artStyle, initialState);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(`Visual starter failed: ${err.message}. Ensure your server is active and try again.`);
      setIsStoryLoading(false);
    }
  };

  // 2. Trigger Image generator (Pro Model)
  const triggerImageGeneration = async (
    prompt: string,
    size: "1K" | "2K" | "4K",
    style: string,
    currentState: AdventureState
  ) => {
    setIsImageLoading(true);
    setImageWarning(null);

    try {
      const imgRes = await fetch("/api/adventure/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imagePrompt: prompt,
          imageSize: size,
          artStyle: style,
        }),
      });

      if (!imgRes.ok) {
        throw new Error("Visual projection failed");
      }

      const imgData = await imgRes.json();

      if (imgData.warning) {
        setImageWarning(imgData.warning);
      }

      setGameState((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          imageUrl: imgData.imageUrl,
        };
      });
    } catch (err: any) {
      console.warn("Failed to generate image:", err);
    } finally {
      setIsImageLoading(false);
    }
  };

  // 3. Choice Action submission (Standard path choices)
  const handleSelectChoice = async (selectedChoiceText: string) => {
    if (!gameState || isStoryLoading) return;

    setIsStoryLoading(true);
    setErrorMessage(null);
    setLoadingStatusText("Unfolding alternate pathways...");

    // Store historical coordinates before state is updated, including alternatives options at that step
    const newHistoryItem: StateHistoryItem = {
      scenario: gameState.currentScenario,
      choice: selectedChoiceText,
      optionsAtStep: [...gameState.currentOptions],
    };

    const updatedHistory = [...gameState.history, newHistoryItem];

    try {
      const choiceRes = await fetch("/api/adventure/choice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          setting: gameState.setting,
          artStyle: gameState.artStyle,
          characterName: gameState.characterName,
          attributes: gameState.attributes, // Pass actual stats
          protagonistDescription: gameState.protagonistDescription,
          inventory: gameState.inventory,
          currentQuest: gameState.currentQuest,
          history: updatedHistory,
          choice: selectedChoiceText,
          speedMode: gameState.speedMode,
        }),
      });

      if (!choiceRes.ok) {
        throw new Error("Failed to process your decision consequence");
      }

      const choiceData = await choiceRes.json();
      const returnedText = (choiceData.scenario || "").toLowerCase();

      // --- Retro Mario/Arcade Stats Engine ---
      let deltaScore = 150 + Math.floor(Math.random() * 100);
      let deltaCoins = 0;
      let deltaHealth = 0;

      // Scan scenario keywords for gold, treasures, coins
      if (
        returnedText.includes("coin") ||
        returnedText.includes("gold") ||
        returnedText.includes("treasure") ||
        returnedText.includes("chest") ||
        returnedText.includes("jewel") ||
        returnedText.includes("credits") ||
        returnedText.includes("bonus") ||
        returnedText.includes("reward")
      ) {
        deltaCoins = returnedText.includes("treasure") || returnedText.includes("chest") ? 3 : 1;
      }

      // Scan scenario keywords for damage/healing
      if (
        returnedText.includes("damage") ||
        returnedText.includes("hurt") ||
        returnedText.includes("hit ") ||
        returnedText.includes("hit.") ||
        returnedText.includes("hit,") ||
        returnedText.includes("wound") ||
        returnedText.includes("trap") ||
        returnedText.includes("fall") ||
        returnedText.includes("pit") ||
        returnedText.includes("failed") ||
        returnedText.includes("spikes") ||
        returnedText.includes("hazard") ||
        returnedText.includes("lava") ||
        returnedText.includes("monster strike") ||
        returnedText.includes("attack") ||
        returnedText.includes("lost")
      ) {
        deltaHealth = -1;
      } else if (
        returnedText.includes("healthy") ||
        returnedText.includes("heal") ||
        returnedText.includes("restore") ||
        returnedText.includes("heart") ||
        returnedText.includes("mushroom") ||
        returnedText.includes("potion")
      ) {
        deltaHealth = 1;
      }

      let nextHealth = (gameState.health ?? 3) + deltaHealth;
      let nextLives = gameState.lives ?? 3;
      let nextCoins = (gameState.coins ?? 0) + deltaCoins;
      const nextScore = (gameState.score ?? 0) + deltaScore;

      // Ensure stats constraints
      if (nextHealth <= 0) {
        nextLives -= 1;
        nextHealth = 3; // Reset health hearts upon death
        if (nextLives <= 0) {
          playBuzzerSound();
        } else {
          playHitSound();
        }
      } else {
        if (deltaHealth < 0) {
          playHitSound();
        } else if (deltaHealth > 0) {
          playPowerupSound();
          nextHealth = Math.min(5, nextHealth);
        }
      }

      if (deltaCoins > 0) {
        playCoinSound();
      }

      // Coin 1UP mechanism: 10 coins gives 1UP for highly active gamification
      if (nextCoins >= 10) {
        nextCoins = nextCoins - 10;
        nextLives += 1;
        setTimeout(() => playPowerupSound(), 180);
      }

      // World level stage calculator based on milestones traversed
      const milestones = updatedHistory.length;
      const wId = 1 + Math.floor(milestones / 3);
      const sId = 1 + (milestones % 3);
      const nextWorld = `WORLD ${wId}-${sId}`;

      const nextState: AdventureState = {
        ...gameState,
        currentScenario: choiceData.scenario || "",
        currentOptions: choiceData.options || [],
        currentQuest: choiceData.currentQuest || gameState.currentQuest,
        inventory: choiceData.inventory || gameState.inventory,
        imagePrompt: choiceData.imagePrompt || "",
        imageUrl: null, // Wipe old image while new gets rendered
        history: updatedHistory,
        health: nextHealth,
        coins: nextCoins,
        score: nextScore,
        lives: nextLives,
        world: nextWorld
      };

      setGameState(nextState);
      setIsStoryLoading(false);
      setCustomChoiceText("");

      if (nextLives > 0) {
        // Trigger new visual rendering
        triggerImageGeneration(choiceData.imagePrompt, gameState.imageSize, gameState.artStyle, nextState);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(`Choice system failed: ${err.message}. Try another option or rewrite.`);
      setIsStoryLoading(false);
    }
  };

  // 4. Custom physical write-in choices
  const handleCustomChoiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customChoiceText.trim() || isStoryLoading) return;
    handleSelectChoice(customChoiceText.trim());
  };

  // Checkpoints timeline bookmark management
  const handleCreateCheckpoint = (name: string) => {
    if (!gameState) return;
    const now = new Date();
    const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    const newCheckpoint: SavedCheckpoint = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp,
      name,
      scenarioSnippet: gameState.currentScenario,
      questAtCheckpoint: gameState.currentQuest,
      inventoryState: [...gameState.inventory],
      imageState: gameState.imageUrl,
      imagePromptState: gameState.imagePrompt,
      optionsState: [...gameState.currentOptions],
      historyState: JSON.parse(JSON.stringify(gameState.history)),
      // Retro checkpoint states
      health: gameState.health ?? 3,
      coins: gameState.coins ?? 0,
      score: gameState.score ?? 0,
      lives: gameState.lives ?? 3,
      world: gameState.world ?? "WORLD 1-1"
    };

    setGameState((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        checkpoints: [...(prev.checkpoints || []), newCheckpoint],
      };
    });
    playSuccessSound();
  };

  const handleRestoreCheckpoint = (id: string) => {
    if (!gameState) return;
    const cp = gameState.checkpoints?.find((c) => c.id === id);
    if (!cp) return;

    setGameState((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        currentScenario: cp.scenarioSnippet,
        currentQuest: cp.questAtCheckpoint,
        inventory: [...cp.inventoryState],
        imageUrl: cp.imageState,
        imagePrompt: cp.imagePromptState,
        currentOptions: [...cp.optionsState],
        history: JSON.parse(JSON.stringify(cp.historyState)),
        // Rewind retro statuses
        health: cp.health ?? prev.health,
        coins: cp.coins ?? prev.coins,
        score: cp.score ?? prev.score,
        lives: Math.max(1, cp.lives ?? prev.lives), // Ensure they don't restore into immediate death
        world: cp.world ?? prev.world
      };
    });
    setErrorMessage(null);
    setImageWarning(null);
    playPowerupSound();
  };

  const handleDeleteCheckpoint = (id: string) => {
    setGameState((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        checkpoints: (prev.checkpoints || []).filter((c) => c.id !== id),
      };
    });
    playHitSound();
  };

  // Save / Load / Clear campaign state from local storage
  const handleSaveCampaign = () => {
    if (!gameState) return;
    localStorage.setItem("infinite_adventure_campaign_v2", JSON.stringify(gameState));
    setHasSavedGame(true);
    playCoinSound();
  };

  const handleLoadCampaign = () => {
    const saved = localStorage.getItem("infinite_adventure_campaign_v2");
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      setGameState(parsed);
      setIsPlaying(true);
      setErrorMessage(null);
      setImageWarning(null);
      playPowerupSound();
    } catch (err) {
      console.error(err);
    }
  };

  const handleRestart = () => {
    if (confirm("Abandon active campaign? You can save your progress before returning to the setup screen.")) {
      setGameState(null);
      setIsPlaying(false);
      setErrorMessage(null);
      setImageWarning(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased">
      {/* HEADER BAR */}
      <header className="border-b border-slate-900 bg-slate-950/80 sticky top-0 z-40 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 to-yellow-600 flex items-center justify-center text-slate-950 font-bold">
            ⚔️
          </div>
          <div>
            <span className="font-bold tracking-tight text-slate-100 font-sans uppercase text-sm">
              Infinite Adventure
            </span>
            <span className="hidden sm:inline-block text-[10px] text-amber-500 font-mono font-bold bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full ml-2">
              v2.5 Engine
            </span>
          </div>
        </div>

        {isPlaying && gameState && (
          <div className="flex items-center gap-3">
            <button
              id="header-restart-btn"
              onClick={handleRestart}
              className="text-xs font-semibold text-slate-400 hover:text-slate-200 transition bg-slate-900/40 px-3 py-1.5 rounded-lg border border-slate-900 cursor-pointer"
            >
              Setup Menu
            </button>
          </div>
        )}
      </header>

      {/* CORE BODY SCREEN AREA */}
      <main className="flex-1 w-full flex flex-col justify-center">
        {!isPlaying ? (
          /* GAME INITIALIZATION CONFIG COMPONENT */
          <div className="py-8">
            <GameSetup onStart={handleStartCampaign} isLoading={isStoryLoading} />
            {hasSavedGame && (
              <div className="max-w-md mx-auto text-center mt-3">
                <button
                  id="load-saved-campaign-btn"
                  onClick={handleLoadCampaign}
                  className="inline-flex items-center gap-2 text-slate-400 border border-slate-800 hover:border-slate-700 hover:text-slate-100 hover:bg-slate-900/40 font-semibold text-sm px-6 py-3 rounded-2xl transition cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-amber-400" /> Continue Previous Saved Campaign
                </button>
              </div>
            )}
          </div>
        ) : (
          /* PLAYING ARENA */
          gameState && (
            gameState.lives !== undefined && gameState.lives <= 0 ? (
              <div className="max-w-md mx-auto my-12 bg-slate-950 border-4 border-red-600 rounded-3xl p-8 shadow-[0_0_30px_rgba(239,68,68,0.4)] text-center font-mono animate-fade-in w-full">
                <div className="w-16 h-16 mx-auto mb-4 bg-red-950/40 rounded-full border border-red-500/30 flex items-center justify-center text-4xl animate-bounce">
                  💀
                </div>
                <div className="text-red-500 text-5xl font-black tracking-widest uppercase mb-4 animate-pulse drop-shadow-[0_0_10px_rgba(239,68,68,0.8)]">
                  GAME OVER
                </div>
                <div className="text-slate-400 text-xs mb-6 uppercase tracking-wider">
                  Your lives reached zero. Bowser or hazard got the best of you!
                </div>
                
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl mb-6 text-left space-y-2">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>HERO RECORD:</span>
                    <span className="text-yellow-400 font-bold">{gameState.characterName}</span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>FINAL SCORE:</span>
                    <span className="text-slate-100 font-bold tracking-widest">{String(gameState.score || 0).padStart(6, '0')}</span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>COINS COLLECTED:</span>
                    <span className="text-amber-400 font-bold">🪙 {gameState.coins}</span>
                  </div>
                </div>

                <div className="space-y-3.5">
                  {(gameState.coins ?? 0) >= 3 ? (
                    <button
                      onClick={() => {
                        setGameState({
                          ...gameState,
                          lives: 3,
                          health: 3,
                          coins: (gameState.coins ?? 0) - 3,
                        });
                        playPowerupSound();
                      }}
                      className="w-full bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-slate-950 font-black py-3 rounded-2xl text-xs uppercase cursor-pointer shadow-lg tracking-wider"
                    >
                      🪙 Spend 3 Coins to Continue! (3 Lives)
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setGameState({
                          ...gameState,
                          lives: 3,
                          health: 3,
                          coins: Math.max(0, gameState.coins ?? 0),
                        });
                        playPowerupSound();
                      }}
                      className="w-full bg-indigo-950 hover:bg-indigo-900 border border-cyan-500/50 text-cyan-400 hover:text-cyan-350 font-black py-3 rounded-2xl text-[11px] uppercase cursor-pointer tracking-wider transition shadow-[0_0_15px_rgba(6,182,212,0.15)] animate-pulse"
                    >
                      🪙 Free Arcade Insert Coin! (Revive stats)
                    </button>
                  )}

                  {gameState.checkpoints && gameState.checkpoints.length > 0 ? (
                    <div className="space-y-2 py-2">
                      <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Or Rewind To Active Milestone:</div>
                      <div className="max-h-36 overflow-y-auto space-y-1.5 scrollbar-thin">
                        {gameState.checkpoints.map((cp) => (
                          <button
                            key={cp.id}
                            onClick={() => handleRestoreCheckpoint(cp.id)}
                            className="w-full bg-sky-950/20 hover:bg-sky-950/60 border border-sky-800/60 hover:border-sky-500 text-sky-400 hover:text-sky-300 p-2 rounded-xl text-[10px] font-bold flex justify-between items-center transition cursor-pointer"
                          >
                            <span>⏪ {cp.name}</span>
                            <span className="text-[8px] font-normal tracking-tight opacity-70 font-mono">{cp.world}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="text-[9px] text-slate-600 italic py-1">
                      *No milestones bookmarked to rewind.
                    </div>
                  )}

                  <button
                    onClick={() => {
                      setGameState(null);
                      setIsPlaying(false);
                    }}
                    className="w-full bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-zinc-800 py-2.5 rounded-2xl text-xs uppercase cursor-pointer transition font-bold"
                  >
                    💔 Restart Game Screen
                  </button>
                </div>
              </div>
            ) : (
              <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* LEFT SIDE: STORY & SCENARIOS DECK (8 Columns) */}
              <div className="lg:col-span-8 space-y-6">
                
                {/* 1. SCENIC ILLUSTRATION SCREEN */}
                <div id="illustration-stage" className="bg-slate-900/20 border border-slate-800/80 rounded-3xl overflow-hidden shadow-xl aspect-video md:max-h-[380px] my-auto flex flex-col items-center justify-center relative min-h-[220px]">
                  {isImageLoading ? (
                    /* ILLUSTRATION SHIMMER LOADING PLACEHOLDER */
                    <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center gap-3 p-6 select-none animate-pulse">
                      <Image className="w-10 h-10 text-amber-500/30 animate-bounce" />
                      <span className="text-xs uppercase font-mono tracking-widest text-slate-400">
                        Synthesizing Illustration Canvas...
                      </span>
                      <span className="text-[10px] text-slate-500 text-center font-sans max-w-sm italic">
                        "{gameState.imagePrompt.slice(0, 120)}..."
                      </span>
                    </div>
                  ) : gameState.imageUrl ? (
                    <img
                      src={gameState.imageUrl}
                      alt="Active Adventure Scene Illustration"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition duration-500 hover:scale-[1.01]"
                    />
                  ) : (
                    <div className="text-center p-8 flex flex-col items-center justify-center gap-3">
                      <Image className="w-12 h-12 text-slate-700 animate-pulse" />
                      <span className="text-xs text-slate-500 uppercase font-mono tracking-wider">Scenery visualization idle...</span>
                      <button
                        id="regenerate-scenery-btn"
                        onClick={() => triggerImageGeneration(gameState.imagePrompt, gameState.imageSize, gameState.artStyle, gameState)}
                        className="bg-slate-900 hover:bg-slate-850 px-3 py-1.5 border border-slate-800 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition"
                      >
                        <RefreshCw className="w-3 h-3 text-amber-400" /> Draw Scenery
                      </button>
                    </div>
                  )}

                  {/* Visual warning toast */}
                  {imageWarning && (
                    <div className="absolute top-3 left-3 right-3 bg-indigo-950/90 border border-indigo-800/80 text-indigo-200 text-[10px] px-3 py-1.5 rounded-xl flex items-center gap-1.5 backdrop-blur-sm shadow-md">
                      <AlertCircle className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span>{imageWarning}</span>
                      <button
                        id="close-warning-btn"
                        onClick={() => setImageWarning(null)}
                        className="ml-auto text-indigo-400 hover:text-slate-100 font-bold font-sans"
                      >
                        ×
                      </button>
                    </div>
                  )}

                  {/* Size metadata HUD Overlay */}
                  {gameState.imageUrl && (
                    <div className="absolute bottom-3 right-3 bg-slate-950/70 backdrop-blur-sm border border-slate-800/80 text-[10px] font-mono font-bold text-slate-400 px-2 py-0.5 rounded-md flex items-center gap-1.5 select-none">
                      <Image className="w-3 h-3 text-slate-500" />
                      <span>Imagen {gameState.imageSize}</span>
                    </div>
                  )}
                </div>

                {/* ERROR NOTIFIER BOX */}
                {errorMessage && (
                  <div className="bg-red-950/30 border border-red-900/50 p-4 rounded-2xl flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-bold text-red-300">Dimension coordinate mismatch</h4>
                      <p className="text-xs text-slate-400 leading-relaxed mt-1">{errorMessage}</p>
                    </div>
                    <button
                      id="close-error-btn"
                      onClick={() => setErrorMessage(null)}
                      className="ml-auto text-slate-400 hover:text-slate-100 text-lg font-bold"
                    >
                      ×
                    </button>
                  </div>
                )}

                {/* 2. ATMOSPHERIC STORY BOOKLET CARD */}
                <div id="story-narrator-card" className="bg-slate-900/30 border border-slate-800 rounded-3xl p-6 sm:p-8 relative shadow-lg">
                  <div className="absolute right-6 top-6 bg-amber-500/5 w-24 h-24 rounded-full blur-3xl pointer-events-none" />

                  <span className="text-[10px] font-mono tracking-widest text-amber-500 uppercase font-bold block mb-2">
                    Current Scene Consequence
                  </span>

                  {isStoryLoading ? (
                    <div className="space-y-3 py-3 select-none">
                      <div className="h-4 bg-slate-800 rounded-md w-full animate-pulse" />
                      <div className="h-4 bg-slate-800 rounded-md w-11/12 animate-pulse" />
                      <div className="h-4 bg-slate-800 rounded-md w-4/5 animate-pulse" />
                      <div className="h-4 bg-slate-800 rounded-md w-3/4 animate-pulse-slow" />
                      <p className="text-xs text-amber-400/80 font-mono italic animate-pulse mt-4 flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                        {loadingStatusText}
                      </p>
                    </div>
                  ) : (
                    <p className="text-base sm:text-lg leading-relaxed font-sans text-slate-200 tracking-wide font-normal whitespace-pre-line">
                      {gameState.currentScenario || "Diverging dimensions... Try to choice another way."}
                    </p>
                  )}
                </div>

                {/* 3. OPTION PATHWAY SELECTORS DECK */}
                <div className="space-y-4">
                  <div className="flex items-center gap-1.5 px-1">
                    <History className="w-4 h-4 text-slate-500" />
                    <span className="text-[10px] font-bold tracking-widest text-slate-500 uppercase">
                      Select Your Decision Vector
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    {isStoryLoading
                      ? Array.from({ length: 3 }).map((_, i) => (
                          <div
                            key={i}
                            className="h-14 bg-slate-900/10 border border-slate-900 rounded-2xl animate-pulse"
                          />
                        ))
                      : gameState.currentOptions.map((opt, idx) => (
                          <button
                            id={`choice-option-btn-${idx}`}
                            key={idx}
                            disabled={isStoryLoading}
                            onClick={() => handleSelectChoice(opt)}
                            className="bg-slate-900/60 hover:bg-slate-900 text-slate-200 border border-slate-800 hover:border-amber-500/30 rounded-2xl p-4 text-sm font-semibold transition group text-left cursor-pointer flex items-center justify-between shadow-sm hover:shadow-md disabled:opacity-40"
                          >
                            <span className="flex-1 pr-4">{opt}</span>
                            <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-amber-400 group-hover:translate-x-1.5 transition shrink-0" />
                          </button>
                        ))}
                  </div>
                </div>

                {/* 4. INFINITE WRITE-IN CUSTOM ACTION FIELD */}
                <form
                  onSubmit={handleCustomChoiceSubmit}
                  className="bg-slate-900/40 p-4 border border-slate-800 rounded-2xl space-y-2.5 shadow-inner"
                >
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest pl-1 font-sans">
                    Command your own fate...
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="custom-choice-input"
                      type="text"
                      value={customChoiceText}
                      onChange={(e) => setCustomChoiceText(e.target.value)}
                      disabled={isStoryLoading}
                      placeholder="e.g. Draw your bow and coordinate with the companion, or hide under the cart..."
                      className="flex-1 text-sm bg-slate-950 border border-slate-800 text-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-amber-500 transition font-sans"
                    />
                    <button
                      id="custom-choice-send-btn"
                      type="submit"
                      disabled={!customChoiceText.trim() || isStoryLoading}
                      className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-5 py-3 rounded-xl transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center font-sans uppercase text-xs tracking-wider"
                    >
                      Acts Directly
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-normal pl-1">
                    *Typing active custom commands forces Gemini to synthesize consequences dynamically. Explore a completely unscripted storyline.
                  </p>
                </form>

                {/* 5. ROADMAP TIMELINE DYNAMIC MAP */}
                <div className="bg-slate-900/30 border border-slate-800 rounded-3xl p-5 shadow-lg space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5">
                    <Layers className="w-4 h-4 text-indigo-400" />
                    <h3 className="text-xs uppercase font-extrabold text-slate-200 tracking-wider">
                      Branching Quest Roadmap Timeline Map
                    </h3>
                  </div>

                  {gameState.history.length === 0 ? (
                    <div className="text-center py-6 text-slate-500 text-xs italic">
                      No decisions mapped yet. Choose an action option above to start sketching out the branching pathways tree!
                    </div>
                  ) : (
                    <div className="relative pl-6 border-l border-dashed border-slate-800/80 space-y-5">
                      {gameState.history.map((hist, idx) => (
                        <div key={idx} className="relative group">
                          {/* node bullet */}
                          <div className="absolute -left-[30px] top-1 w-4 h-4 rounded-full bg-slate-950 border-2 border-amber-500 flex items-center justify-center font-bold text-[8px] text-amber-500 font-mono">
                            {idx + 1}
                          </div>
                          
                          <div className="space-y-1 bg-slate-950/30 p-3 rounded-xl border border-slate-850">
                            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Milestone {idx + 1}</span>
                            <p className="text-xs text-slate-300 font-medium line-clamp-1 italic">
                              "{hist.scenario || "Discovered pathways"}"
                            </p>
                            <div className="text-xs font-semibold text-amber-400 mt-1">
                              ✦ Chosen pathway: <span className="bg-amber-950/25 border border-amber-500/10 px-2 py-0.5 rounded text-amber-300 ml-1">{hist.choice}</span>
                            </div>

                            {/* Unexplored sibling options representation */}
                            {hist.optionsAtStep && hist.optionsAtStep.filter((o) => o !== hist.choice).length > 0 && (
                              <div className="mt-2 pt-2 border-t border-slate-900 space-y-1">
                                <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider block">Unexplored Alternative Reality Forks:</span>
                                {hist.optionsAtStep.filter((o) => o !== hist.choice).map((skip, sIdx) => (
                                  <div key={sIdx} className="text-[10px] text-slate-500 line-through truncate leading-relaxed" title="Left unexplored on this fork">
                                    • {skip}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}

                      {/* Active reality step */}
                      <div className="relative group pt-1">
                        <div className="absolute -left-[30px] top-3.5 w-4 h-4 rounded-full bg-emerald-500 border border-emerald-400 animate-ping" />
                        <div className="absolute -left-[30px] top-3.5 w-4 h-4 rounded-full bg-emerald-500 border border-emerald-400 flex items-center justify-center text-[8px] text-emerald-950 font-mono font-bold">
                          ✦
                        </div>
                        <div className="bg-emerald-950/10 border border-emerald-900/30 rounded-xl p-3">
                          <span className="text-[9px] text-emerald-400 font-extrabold uppercase tracking-wider block mb-0.5">Active Horizon Node</span>
                          <p className="text-xs text-slate-300 italic leading-snug">
                            The space-time continuum expands. Make another option selection to trigger the next milestone.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 6. HISTORIC STORIES DIARY / PREDECESSORS LOG */}
                {gameState.history.length > 0 && (
                  <div className="bg-slate-900/25 border border-slate-850/60 rounded-2xl p-5 shadow-sm">
                    <details id="campaign-history-details" className="group">
                      <summary className="text-xs font-extrabold uppercase text-slate-400 font-sans tracking-wide flex items-center gap-1.5 cursor-pointer select-none">
                        <History className="w-3.5 h-3.5 text-slate-400" /> View Detailed Decision Text Log ({gameState.history.length})
                      </summary>
                      <div className="space-y-4 mt-4 text-xs max-h-56 overflow-y-auto pr-1">
                        {gameState.history.map((hist, index) => (
                          <div
                            id={`history-log-item-${index}`}
                            key={index}
                            className="border-l-2 border-slate-850 pl-3.5 py-1.5 space-y-1 bg-slate-950/20 rounded-r-lg"
                          >
                            <p className="text-slate-400 font-medium leading-relaxed italic">
                              "{hist.scenario.slice(0, 180)}..."
                            </p>
                            <p className="text-amber-400 font-semibold font-sans">
                              ✦ Chosen Pathway: {hist.choice}
                            </p>
                          </div>
                        ))}
                      </div>
                    </details>
                  </div>
                )}
              </div>

              {/* RIGHT SIDE: SIDEBAR ORGANIZERS & COMPANION CHATBOT (4 Columns) */}
              <div className="lg:col-span-4 space-y-6">
                {/* INVENTORY BAG, CHECKPOINTS & HERO SHEET HUD (Persistent Sidebar) */}
                <SidebarTracker
                  gameState={gameState}
                  onRestart={handleRestart}
                  onSave={handleSaveCampaign}
                  onLoad={handleLoadCampaign}
                  hasSavedGame={hasSavedGame}
                  onCreateCheckpoint={handleCreateCheckpoint}
                  onRestoreCheckpoint={handleRestoreCheckpoint}
                  onDeleteCheckpoint={handleDeleteCheckpoint}
                />

                {/* ADAPTIVE MULTI-TURN COMPANION CHATBOT CORE */}
                <CompanionChat gameState={gameState} />
              </div>
            </div>
          )
        )
      )}
    </main>

      {/* COMPANION FOOTER FOOTNOTES */}
      <footer className="border-t border-slate-900 bg-slate-950/80 p-5 mt-10 text-center text-slate-600 text-[10px] select-none uppercase tracking-widest font-mono">
        Infinite Adventure Engine — Powered by Google Gemini Intelligence
      </footer>
    </div>
  );
}
