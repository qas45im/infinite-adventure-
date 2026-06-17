import React, { useState, useEffect } from "react";
import { Sparkles, Swords, Compass, Sliders, Play, Shield, Zap, User, Plus, Minus, Wand, Eye, Award } from "lucide-react";
import { CharacterAttributes } from "../types";

interface GameSetupProps {
  onStart: (setupData: {
    characterName: string;
    setting: string;
    artStyle: string;
    imageSize: "1K" | "2K" | "4K";
    speedMode: "instant" | "vivid";
    attributes: CharacterAttributes;
  }) => void;
  isLoading: boolean;
}

const SETTING_PRESETS = [
  {
    id: "fantasy",
    name: "Eldritch High Fantasy",
    desc: "Ancient dragons, forgotten magical spells, and towering runic ruins.",
    icon: Swords,
    color: "from-amber-500/20 to-orange-600/20 border-orange-500/30 text-amber-300",
  },
  {
    id: "cyberpunk",
    name: "Retro Cyberpunk 2088",
    desc: "Neon-dotted sky-high megacities, cybernetic netrun, and rogue artificial spirits.",
    icon: Zap,
    color: "from-fuchsia-500/20 to-purple-600/20 border-fuchsia-500/30 text-fuchsia-300",
  },
  {
    id: "spacemystery",
    name: "Deep Space Frontier",
    desc: "Rogue derelict spacecrafts, planetary research anomalies, and distant stars stargate.",
    icon: Compass,
    color: "from-blue-500/20 to-indigo-600/20 border-blue-500/30 text-blue-300",
  },
  {
    id: "noir",
    name: "Noir Detective 1940s",
    desc: "Rain-slicked cobblestones, smoky neon bars, and deep conspiracies.",
    icon: Shield,
    color: "from-slate-500/20 to-zinc-600/20 border-zinc-500/30 text-zinc-300",
  },
];

const ART_STYLE_PRESETS = [
  { name: "Ghibli Watercolor", desc: "Whimsical, soft textures, natural landscapes" },
  { name: "16-Bit Pixel Art", desc: "Retro retro-isometric arcade style with clean color palette" },
  { name: "Cinematic Dark Fantasy", desc: "High-contrast shadows, grim atmosphere, photorealistic detail" },
  { name: "Prismatic Retro-Anime", desc: "Neon gradients, classic 80s anime visual motifs" },
  { name: "Gothic Black Ink Sketch", desc: "Hand-drawn crosshatching, dark stark details" },
];

const ARCHETYPE_PRESETS = [
  {
    name: "Vanguard / Warrior",
    desc: "High durability and physical might. Perfect for smashing obstacles.",
    stats: { strength: 8, intelligence: 2, agility: 3, charisma: 2 },
    details: "Dressed in sturdy medieval chainmail, carrying a heavy battle iron-guard plate, short brown hair and a rugged battle-scarred expression",
  },
  {
    name: "Spellweaver / Mage",
    desc: "Master of mystical arcane sciences, cosmic decrypts, and ancient lore.",
    stats: { strength: 2, intelligence: 8, agility: 2, charisma: 3 },
    details: "Wearing elegant hooded deep-sapphire velvet robes embroidered with silver ley-line runes, holding a glowing crystal catalyst, hazel eyes",
  },
  {
    name: "Infiltrator / Rogue",
    desc: "Deft shadow acrobat. Excels in lockpicking, covert bypass, and precision strikes.",
    stats: { strength: 3, intelligence: 3, agility: 8, charisma: 1 },
    details: "Concealed in a dark leather hooded cowl with shadow-cloaked face, equipped with visual active tactical goggles and utility belts",
  },
  {
    name: "Diplomat / Envoy",
    desc: "Charismatic leader capable of charming, bartering, and negotiating paths.",
    stats: { strength: 2, intelligence: 3, agility: 2, charisma: 8 },
    details: "Adorned in luxurious gold-trimmed royal silk attire, exhibiting a confident and charming smile, well-groomed neat hair",
  },
];

export default function GameSetup({ onStart, isLoading }: GameSetupProps) {
  const [characterName, setCharacterName] = useState("Vaelen");
  
  // Class Customizer
  const [selectedArchetype, setSelectedArchetype] = useState("Vanguard / Warrior");
  const [strength, setStrength] = useState(8);
  const [intelligence, setIntelligence] = useState(2);
  const [agility, setAgility] = useState(3);
  const [charisma, setCharisma] = useState(2);
  const [availablePoints, setAvailablePoints] = useState(5);
  
  // Appearance
  const [visualDetails, setVisualDetails] = useState("Dressed in sturdy medieval chainmail, carrying a heavy battle iron-guard plate, short brown hair and a rugged battle-scarred expression");

  // Settings Presets
  const [selectedSetting, setSelectedSetting] = useState("Eldritch High Fantasy");
  const [customSetting, setCustomSetting] = useState("");
  const [isCustomSettingMode, setIsCustomSettingMode] = useState(false);

  // Art presets
  const [selectedArtStyle, setSelectedArtStyle] = useState("Ghibli Watercolor");
  const [customArtStyle, setCustomArtStyle] = useState("");
  const [isCustomArtMode, setIsCustomArtMode] = useState(false);

  const [imageSize, setImageSize] = useState<"1K" | "2K" | "4K">("1K");
  const [speedMode, setSpeedMode] = useState<"instant" | "vivid">("vivid");

  // Apply preset archetype statistics & details when changed
  const handleSelectArchetype = (archName: string) => {
    setSelectedArchetype(archName);
    const arch = ARCHETYPE_PRESETS.find((a) => a.name === archName);
    if (arch) {
      setStrength(arch.stats.strength);
      setIntelligence(arch.stats.intelligence);
      setAgility(arch.stats.agility);
      setCharisma(arch.stats.charisma);
      setVisualDetails(arch.details);
      setAvailablePoints(5); // resetting available points back for custom fine-tuning
    }
  };

  const handleStatChange = (stat: "str" | "int" | "agi" | "cha", delta: number) => {
    if (delta > 0 && availablePoints <= 0) return;
    
    if (stat === "str") {
      if (strength + delta < 1) return;
      setStrength(strength + delta);
    } else if (stat === "int") {
      if (intelligence + delta < 1) return;
      setIntelligence(intelligence + delta);
    } else if (stat === "agi") {
      if (agility + delta < 1) return;
      setAgility(agility + delta);
    } else if (stat === "cha") {
      if (charisma + delta < 1) return;
      setCharisma(charisma + delta);
    }
    setAvailablePoints(availablePoints - delta);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalSetting = isCustomSettingMode ? customSetting.trim() : selectedSetting;
    const finalArtStyle = isCustomArtMode ? customArtStyle.trim() : selectedArtStyle;

    onStart({
      characterName: characterName.trim() || "Adventurer",
      setting: finalSetting || "High Fantasy",
      artStyle: finalArtStyle || "Watercolor",
      imageSize,
      speedMode,
      attributes: {
        archetype: selectedArchetype,
        strength,
        intelligence,
        agility,
        charisma,
        visualDetails: visualDetails.trim() || "Wearing standard nomad travelling gear",
      }
    });
  };

  return (
    <div id="setup-container" className="max-w-4xl mx-auto py-6 px-4 sm:px-6">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl mb-3 text-amber-400">
          <Sparkles className="w-7 h-7 animate-pulse" />
        </div>
        <h1 className="text-4xl sm:text-5xl font-sans font-bold tracking-tight text-slate-100 bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
          INFINITE ADVENTURE
        </h1>
        <p className="text-slate-400 mt-2 text-md font-sans">
          Forge a tailored protagonist, allocate stats, and craft a limitless storyline path.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 bg-slate-900/50 border border-slate-800 rounded-3xl p-5 sm:p-8 backdrop-blur-md shadow-2xl">
        
        {/* CHARACTER IDENTITY BLOCK */}
        <div className="bg-slate-950/40 p-5 rounded-2xl border border-slate-800/80 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800/60 pb-2">
            <User className="w-4 h-4 text-amber-400" />
            <h2 className="text-xs uppercase font-extrabold text-amber-400 tracking-wider">Step 1: Protagonist Identity</h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 font-medium mb-1.5 font-sans text-xs uppercase tracking-wide">
                Hero Name
              </label>
              <input
                id="character-name-input"
                type="text"
                value={characterName}
                onChange={(e) => setCharacterName(e.target.value)}
                disabled={isLoading}
                placeholder="e.g. Alyx, Eldrin, Roy..."
                className="w-full bg-slate-950/80 border border-slate-800 text-slate-100 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-amber-500/50 transition font-sans font-semibold"
                required
              />
            </div>
            <div>
              <label className="block text-slate-300 font-medium mb-1.5 font-sans text-xs uppercase tracking-wide">
                Selected Archetype / Role
              </label>
              <div className="relative">
                <select
                  id="archetype-select"
                  value={selectedArchetype}
                  onChange={(e) => handleSelectArchetype(e.target.value)}
                  disabled={isLoading}
                  className="w-full bg-slate-950/80 border border-slate-800 text-slate-100 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-amber-500/50 transition font-sans cursor-pointer"
                >
                  {ARCHETYPE_PRESETS.map((arch) => (
                    <option key={arch.name} value={arch.name}>{arch.name}</option>
                  ))}
                  <option value="Custom Archetype">Custom Adventurer</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* STATS POINT ALLOCATION */}
        <div className="bg-slate-950/40 p-5 rounded-2xl border border-slate-800/80">
          <div className="flex items-center justify-between border-b border-slate-800/60 pb-2 mb-4">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-400" />
              <h2 className="text-xs uppercase font-extrabold text-emerald-400 tracking-wider">Step 2: Attribute Points</h2>
            </div>
            <span className="text-[11px] font-mono bg-emerald-950/30 border border-emerald-800/30 text-emerald-400 px-2.5 py-0.5 rounded-full font-bold">
              {availablePoints} points left to assign
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left Col stats */}
            <div className="space-y-3.5">
              {/* STRENGTH */}
              <div className="flex items-center justify-between bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <div>
                  <div className="font-semibold text-slate-200 text-sm">Strength (STR)</div>
                  <div className="text-[10px] text-slate-400">Physical leverage, heavy weapons & armor</div>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    id="dec-str-btn"
                    type="button"
                    onClick={() => handleStatChange("str", -1)}
                    className="p-1 sm:p-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-slate-200 hover:border-slate-700 transition"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-6 text-center font-mono font-bold text-slate-100 text-sm">{strength}</span>
                  <button
                    id="inc-str-btn"
                    type="button"
                    onClick={() => handleStatChange("str", 1)}
                    disabled={availablePoints <= 0}
                    className="p-1 sm:p-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-slate-200 hover:border-slate-700 transition disabled:opacity-30"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* INTELLIGENCE */}
              <div className="flex items-center justify-between bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <div>
                  <div className="font-semibold text-slate-200 text-sm">Intelligence (INT)</div>
                  <div className="text-[10px] text-slate-400">Lore analysis, technical bypass & decryption</div>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    id="dec-int-btn"
                    type="button"
                    onClick={() => handleStatChange("int", -1)}
                    className="p-1 sm:p-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-slate-200 hover:border-slate-700 transition"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-6 text-center font-mono font-bold text-slate-100 text-sm">{intelligence}</span>
                  <button
                    id="inc-int-btn"
                    type="button"
                    onClick={() => handleStatChange("int", 1)}
                    disabled={availablePoints <= 0}
                    className="p-1 sm:p-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-slate-200 hover:border-slate-700 transition disabled:opacity-30"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right Col stats */}
            <div className="space-y-3.5">
              {/* AGILITY */}
              <div className="flex items-center justify-between bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <div>
                  <div className="font-semibold text-slate-200 text-sm">Agility (AGI)</div>
                  <div className="text-[10px] text-slate-400">Stealth, dodge reaction speed & traps</div>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    id="dec-agi-btn"
                    type="button"
                    onClick={() => handleStatChange("agi", -1)}
                    className="p-1 sm:p-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-slate-200 hover:border-slate-700 transition"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-6 text-center font-mono font-bold text-slate-100 text-sm">{agility}</span>
                  <button
                    id="inc-agi-btn"
                    type="button"
                    onClick={() => handleStatChange("agi", 1)}
                    disabled={availablePoints <= 0}
                    className="p-1 sm:p-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-slate-200 hover:border-slate-700 transition disabled:opacity-30"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* CHARISMA */}
              <div className="flex items-center justify-between bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <div>
                  <div className="font-semibold text-slate-200 text-sm">Charisma (CHA)</div>
                  <div className="text-[10px] text-slate-400">Diplomacy, companion alignment, street trading</div>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    id="dec-cha-btn"
                    type="button"
                    onClick={() => handleStatChange("cha", -1)}
                    className="p-1 sm:p-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-slate-200 hover:border-slate-700 transition"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-6 text-center font-mono font-bold text-slate-100 text-sm">{charisma}</span>
                  <button
                    id="inc-cha-btn"
                    type="button"
                    onClick={() => handleStatChange("cha", 1)}
                    disabled={availablePoints <= 0}
                    className="p-1 sm:p-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-slate-200 hover:border-slate-700 transition disabled:opacity-30"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CHARACTER APPEARANCE DETAIL (Used heavily for AI image consistency prompts) */}
        <div className="bg-slate-950/40 p-5 rounded-2xl border border-slate-800/80 space-y-3">
          <div className="flex items-center gap-2 border-b border-slate-800/60 pb-2">
            <Eye className="w-4 h-4 text-sky-400" />
            <h2 className="text-xs uppercase font-extrabold text-sky-400 tracking-wider">Step 3: Character Appearance Custonizaton</h2>
          </div>
          <p className="text-[11px] text-slate-400">
            Specify fine visual descriptions (clothing color, materials, hairstyle, unique markings).
            The AI engine extracts these exact details when rendering illustration stages to maintain high avatar consistency!
          </p>
          <textarea
            id="visual-details-input"
            rows={2}
            value={visualDetails}
            onChange={(e) => setVisualDetails(e.target.value)}
            disabled={isLoading}
            placeholder="Describe armor details, hair color style, specific accessories, cloak..."
            className="w-full bg-slate-950/80 border border-slate-850 text-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-sky-500 transition text-xs font-mono leading-relaxed resize-none"
            required
          />
        </div>

        {/* CHOOSE GENRE/SETTING */}
        <div>
          <div className="flex justify-between items-center mb-3">
            <span className="text-slate-300 font-medium font-sans text-xs uppercase tracking-wider">
              Step 4: Campaign Environment Setting
            </span>
            <button
              id="toggle-custom-setting"
              type="button"
              onClick={() => setIsCustomSettingMode(!isCustomSettingMode)}
              className="text-amber-400 text-xs font-semibold hover:underline cursor-pointer"
            >
              {isCustomSettingMode ? "Select Preset Setting" : "Write Custom Genre"}
            </button>
          </div>

          {isCustomSettingMode ? (
            <input
              id="custom-setting-input"
              type="text"
              value={customSetting}
              onChange={(e) => setCustomSetting(e.target.value)}
              disabled={isLoading}
              placeholder="e.g. Cyber-Victorian Steampunk, Sunken Underwater Atlantean Metropolis..."
              className="w-full bg-slate-950/70 border border-amber-500/30 text-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-amber-500/50 transition font-sans text-sm"
              required
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {SETTING_PRESETS.map((p) => {
                const Icon = p.icon;
                const isSelected = selectedSetting === p.name;
                return (
                  <button
                    id={`setting-${p.id}`}
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedSetting(p.name)}
                    disabled={isLoading}
                    className={`flex items-start text-left p-4 rounded-2xl border transition ${
                      isSelected
                        ? `bg-slate-950/90 border-amber-500/80 ring-2 ring-amber-500/10`
                        : "bg-slate-950/40 border-slate-800/80 hover:border-slate-700 hover:bg-slate-950/60"
                    }`}
                  >
                    <div className={`p-2.5 rounded-xl bg-gradient-to-br ${p.color} mr-3.5 mt-0.5`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-200 font-sans text-sm">{p.name}</h3>
                      <p className="text-[11px] text-slate-400 font-sans mt-1 line-clamp-2">{p.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* CHOOSE IMAGE ART STYLE */}
        <div>
          <div className="flex justify-between items-center mb-3">
            <span className="text-slate-300 font-medium font-sans text-xs uppercase tracking-wider">
              Step 5: Visual Art Illustration Style
            </span>
            <button
              id="toggle-custom-art-style"
              type="button"
              onClick={() => setIsCustomArtMode(!isCustomArtMode)}
              className="text-amber-400 text-xs font-semibold hover:underline cursor-pointer"
            >
              {isCustomArtMode ? "Select Style Preset" : "Write Custom Art Style"}
            </button>
          </div>

          {isCustomArtMode ? (
            <input
              id="custom-art-style-input"
              type="text"
              value={customArtStyle}
              onChange={(e) => setCustomArtStyle(e.target.value)}
              disabled={isLoading}
              placeholder="e.g. Surrealist oil canvas, Pastel illustration, 1990s retro vaporwave..."
              className="w-full bg-slate-950/70 border border-amber-500/30 text-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-amber-500/50 transition font-sans text-sm"
              required
            />
          ) : (
            <div className="flex flex-wrap gap-2">
              {ART_STYLE_PRESETS.map((style) => {
                const isSelected = selectedArtStyle === style.name;
                return (
                  <button
                    id={`art-style-${style.name.replace(/\s+/g, '-').toLowerCase()}`}
                    key={style.name}
                    type="button"
                    onClick={() => setSelectedArtStyle(style.name)}
                    disabled={isLoading}
                    title={style.desc}
                    className={`px-4 py-2 rounded-xl border text-xs font-medium transition ${
                      isSelected
                        ? "bg-amber-500/10 text-amber-400 border-amber-500/50 outline-none"
                        : "bg-slate-950/40 text-slate-300 border-slate-800/80 hover:border-slate-700 hover:text-slate-200"
                    }`}
                  >
                    {style.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* IMAGE SIZE & NARRATION SPEED TUNING */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-950/50 p-5 rounded-2xl border border-slate-800">
          {/* IMAGE SIZE */}
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <span className="text-slate-300 font-medium font-sans text-xs tracking-wider uppercase">
                Illustration Quality Size (Gemini 3 Pro)
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(["1K", "2K", "4K"] as const).map((sz) => (
                <button
                  id={`image-size-${sz}`}
                  key={sz}
                  type="button"
                  onClick={() => setImageSize(sz)}
                  className={`py-2 px-3 rounded-lg border text-xs font-bold transition ${
                    imageSize === sz
                      ? "bg-amber-500/15 text-amber-400 border-amber-500/50"
                      : "bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  {sz === "1K" ? "1K (Standard)" : sz === "2K" ? "2K (Detailed)" : "4K (Ultra HD)"}
                </button>
              ))}
            </div>
          </div>

          {/* RESPONSE SPEED */}
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <span className="text-slate-300 font-medium font-sans text-xs tracking-wider uppercase">
                Story Narrative Speed Tuning
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                id="speed-instant"
                type="button"
                onClick={() => setSpeedMode("instant")}
                className={`py-2 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1 transition ${
                  speedMode === "instant"
                    ? "bg-amber-500/15 text-amber-400 border-amber-500/50"
                    : "bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700"
                }`}
              >
                <Zap className="w-3.5 h-3.5" /> Instant (Flash Lite)
              </button>
              <button
                id="speed-vivid"
                type="button"
                onClick={() => setSpeedMode("vivid")}
                className={`py-2 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1 transition ${
                  speedMode === "vivid"
                    ? "bg-amber-500/15 text-amber-400 border-amber-500/50"
                    : "bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" /> Vivid (Flash 3.5)
              </button>
            </div>
          </div>
        </div>

        {/* ENTER ADVENTURE BUTTON */}
        <button
          id="enter-adventure-btn"
          type="submit"
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 text-slate-950 font-bold py-4 px-6 rounded-xl hover:from-amber-400 hover:to-yellow-500 transition shadow-lg shadow-amber-500/10 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-base uppercase tracking-wide"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
              Manifesting Adventure Reality with Stats Integration...
            </>
          ) : (
            <>
              <Play className="w-5 h-5 fill-current" />
              Begin Your Customized Quest
            </>
          )}
        </button>
      </form>
    </div>
  );
}
