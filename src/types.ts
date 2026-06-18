export interface StateHistoryItem {
  scenario: string;
  choice: string;
  optionsAtStep: string[];
}

export interface CharacterAttributes {
  archetype: string;
  strength: number;
  intelligence: number;
  agility: number;
  charisma: number;
  visualDetails: string;
}

export interface SavedCheckpoint {
  id: string;
  timestamp: string;
  name: string;
  scenarioSnippet: string;
  questAtCheckpoint: string;
  inventoryState: string[];
  imageState: string | null;
  imagePromptState: string;
  optionsState: string[];
  historyState: StateHistoryItem[];
  // Retro statuses
  health: number;
  coins: number;
  score: number;
  lives: number;
  world: string;
}

export interface AdventureState {
  setting: string;
  artStyle: string;
  imageSize: "1K" | "2K" | "4K";
  characterName: string;
  attributes: CharacterAttributes;
  protagonistDescription: string;
  inventory: string[];
  currentQuest: string;
  currentScenario: string;
  currentOptions: string[];
  imageUrl: string | null;
  imagePrompt: string;
  history: StateHistoryItem[];
  checkpoints: SavedCheckpoint[];
  speedMode: "instant" | "vivid";
  // Retro statuses
  health: number;
  coins: number;
  score: number;
  lives: number;
  world: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
}
