import React, { useState } from "react";
import {
  Backpack,
  Compass,
  Scroll,
  User,
  Activity,
  Coins,
  Shield,
  Key,
  Flame,
  Wand,
  Save,
  Trash2,
  FolderOpen,
  Anchor,
  Flag,
  RotateCcw,
  Zap,
  Sword,
  Search,
  Users,
  Eye,
  Camera,
  Layers,
  Heart,
  Gamepad
} from "lucide-react";
import { AdventureState, SavedCheckpoint } from "../types";
import { playCoinSound, playJumpSound, playPowerupSound, playHitSound, playSuccessSound } from "../utils/audio";

interface SidebarTrackerProps {
  gameState: AdventureState;
  onRestart: () => void;
  onSave: () => void;
  onLoad: () => void;
  hasSavedGame: boolean;
  onCreateCheckpoint: (name: string) => void;
  onRestoreCheckpoint: (id: string) => void;
  onDeleteCheckpoint: (id: string) => void;
}

// Map inventory item strings dynamically to beautiful progress / tools icons
const getInventoryIcon = (item: string) => {
  const norm = item.toLowerCase();
  if (norm.includes("sword") || norm.includes("blade") || norm.includes("dagger") || norm.includes("rapier") || norm.includes("axe") || norm.includes("bow")) {
    return <Sword className="w-4 h-4 text-rose-400" />;
  }
  if (norm.includes("key") || norm.includes("lockpx") || norm.includes("passcode") || norm.includes("card")) {
    return <Key className="w-4 h-4 text-cyan-400" />;
  }
  if (norm.includes("shield") || norm.includes("armor") || norm.includes("breastplate") || norm.includes("helmet")) {
    return <Shield className="w-4 h-4 text-emerald-400" />;
  }
  if (norm.includes("torch") || norm.includes("lamp") || norm.includes("candle") || norm.includes("lantern") || norm.includes("fire")) {
    return <Flame className="w-4 h-4 text-amber-500 animate-pulse" />;
  }
  if (norm.includes("potion") || norm.includes("elixir") || norm.includes("flask") || norm.includes("vial") || norm.includes("bottle") || norm.includes("cure")) {
    return <Activity className="w-4 h-4 text-fuchsia-400" />;
  }
  if (norm.includes("scroll") || norm.includes("parchment") || norm.includes("letter") || norm.includes("tome") || norm.includes("book") || norm.includes("map")) {
    return <Scroll className="w-4 h-4 text-yellow-300" />;
  }
  if (norm.includes("coin") || norm.includes("gold") || norm.includes("gem") || norm.includes("silver") || norm.includes("ruby") || norm.includes("credits")) {
    return <Coins className="w-4 h-4 text-yellow-500" />;
  }
  return <Backpack className="w-4 h-4 text-slate-400" />;
};

export default function SidebarTracker({
  gameState,
  onRestart,
  onSave,
  onLoad,
  hasSavedGame,
  onCreateCheckpoint,
  onRestoreCheckpoint,
  onDeleteCheckpoint
}: SidebarTrackerProps) {
  const {
    setting,
    artStyle,
    characterName,
    attributes,
    protagonistDescription,
    inventory,
    currentQuest,
    imageSize,
    speedMode,
    checkpoints,
    health = 3,
    coins = 0,
    score = 0,
    lives = 3,
    world = "WORLD 1-1"
  } = gameState;

  const [checkpointName, setCheckpointName] = useState("");

  const handleCreateCheckpoint = (e: React.FormEvent) => {
    e.preventDefault();
    const name = checkpointName.trim() || `Milestone ${checkpoints.length + 1}`;
    onCreateCheckpoint(name);
    setCheckpointName("");
    playSuccessSound();
  };

  const padNum = (num: number, size: number) => {
    return String(num || 0).padStart(size, "0");
  };

  const renderHearts = (hp: number) => {
    const hearts = [];
    const maxHearts = 5;
    for (let i = 1; i <= maxHearts; i++) {
      if (i <= hp) {
        hearts.push(
          <Heart key={i} className="w-4.5 h-4.5 text-red-500 fill-red-500 drop-shadow-[0_0_4px_rgba(239,68,68,0.5)] animate-pulse inline-block" />
        );
      } else {
        hearts.push(
          <Heart key={i} className="w-4.5 h-4.5 text-slate-700 fill-none inline-block opacity-40" />
        );
      }
    }
    return <div className="flex gap-1 items-center">{hearts}</div>;
  };

  // Convert stats to helper display lists
  const statsList = [
    { label: "Strength (STR)", val: attributes?.strength || 5, color: "bg-rose-500", desc: "For athletic feat, smash, combat" },
    { label: "Intelligence (INT)", val: attributes?.intelligence || 5, color: "bg-sky-500", desc: "For decoding lore, hack, bypass" },
    { label: "Agility (AGI)", val: attributes?.agility || 5, color: "bg-emerald-500", desc: "For stealth, bypass noise, trap dodge" },
    { label: "Charisma (CHA)", val: attributes?.charisma || 5, color: "bg-amber-500", desc: "For diplomatic words, buy discounts" },
  ];

  return (
    <aside id="sidebar-tracker" className="w-full lg:w-80 flex flex-col gap-5 font-sans">
      
      {/* RETRO MARIO STYLE SCOREBOARD OVERLAY */}
      <div className="bg-slate-950 border-2 border-slate-800 rounded-2xl p-4 font-mono shadow-[inset_0_0_15px_rgba(0,0,0,0.9)] border-red-500/20 text-slate-100">
        <div className="text-center font-bold text-[10px] uppercase tracking-wider text-red-500 mb-2 select-none flex items-center justify-center gap-1.5">
          <Gamepad className="w-3.5 h-3.5 animate-pulse text-red-500" />
          <span>🕹️ RETRO STATUS CONSOLE 🕹️</span>
        </div>
        <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-xs border-b border-slate-850 pb-3 mb-3">
          <div>
            <div className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">HERO</div>
            <div className="text-yellow-400 font-extrabold tracking-wide uppercase truncate">{characterName}</div>
          </div>
          <div>
            <div className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">WORLD STAGE</div>
            <div className="text-emerald-400 font-extrabold tracking-widest uppercase">{world}</div>
          </div>
          <div>
            <div className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">SCOREBOARD</div>
            <div className="text-slate-100 font-black tracking-widest text-sm">{padNum(score, 6)}</div>
          </div>
          <div>
            <div className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">COINS BANK</div>
            <div className="text-amber-400 font-black tracking-wider text-sm flex items-center gap-1">
              <span className="animate-bounce inline-block text-[11px]">🪙</span> x{padNum(coins, 2)}
            </div>
          </div>
        </div>
        <div className="space-y-1.5 pt-0.5">
          <div className="flex justify-between items-center text-[10px]">
            <span className="text-slate-500 font-bold uppercase">REMAINING LIVES</span>
            <span className="text-amber-500 font-black tracking-wide flex items-center gap-1 font-mono">
              👾 x{padNum(lives, 2)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-500 text-[10px] font-bold uppercase">HEARTS METER</span>
            {renderHearts(health)}
          </div>
        </div>
      </div>

      {/* 1. HERO SHEET PROFILE & ATTRS */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 shadow-lg backdrop-blur-sm space-y-4">
        <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
          <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <User className="w-5 h-5 animate-pulse" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-100 uppercase tracking-wide leading-tight">
                {characterName}
              </h2>
              <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 bg-amber-500/10 border border-amber-500/30 font-bold text-amber-400 rounded">
                Lvl 1
              </span>
            </div>
            <div className="text-[10px] text-slate-400 font-medium">
              Class: {attributes?.archetype || "Explorer"}
            </div>
          </div>
        </div>

        {/* STATS PROGRESSION HUD */}
        <div className="space-y-2">
          <span className="block text-slate-500 uppercase tracking-widest font-bold text-[9px]">Attributes Sheet</span>
          <div className="grid grid-cols-2 gap-2">
            {statsList.map((st) => (
              <div key={st.label} className="bg-slate-950/55 p-1.5 rounded-lg border border-slate-850/60" title={st.desc}>
                <div className="flex justify-between items-center text-[9px] mb-1">
                  <span className="text-slate-400 font-mono text-[8px] font-semibold">{st.label.split(" ")[0]}</span>
                  <span className="font-bold text-slate-100 font-mono">{st.val}</span>
                </div>
                {/* Visual bar */}
                <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                  <div className={`${st.color} h-full`} style={{ width: `${Math.min(st.val * 10, 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* GENRE AND STYLE SPECIFICS */}
        <div className="space-y-2 border-t border-slate-800/60 pt-3 text-xs leading-relaxed text-slate-300">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <span className="block text-slate-500 uppercase tracking-widest font-bold text-[8px] mb-0.5">Campaign Realm</span>
              <span className="text-slate-200 font-semibold text-[11px] block truncate">{setting}</span>
            </div>
            <div>
              <span className="block text-slate-500 uppercase tracking-widest font-bold text-[8px] mb-0.5">Visual Art Style</span>
              <span className="text-slate-200 font-semibold text-[11px] block truncate">{artStyle}</span>
            </div>
          </div>

          <div className="bg-slate-950/40 p-2.5 rounded-xl border border-slate-850/70">
            <div className="flex items-center gap-1 mb-1 text-slate-400 font-bold text-[8px] uppercase tracking-wider">
              <Camera className="w-3 h-3 text-sky-400" />
              <span>Tailored Consistency Prompt</span>
            </div>
            <p className="text-[10px] text-slate-400 italic line-clamp-3 leading-snug">
              "{attributes?.visualDetails || protagonistDescription}"
            </p>
          </div>
        </div>
      </div>

      {/* 2. DYNAMIC QUEST BOARD */}
      <div className="bg-gradient-to-br from-amber-500/5 to-yellow-600/5 bg-slate-900/60 border border-amber-500/20 rounded-2xl p-4 shadow-lg shadow-amber-500/2">
        <div className="flex items-center gap-2 mb-2">
          <Scroll className="w-3.5 h-3.5 text-amber-400" />
          <h3 className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">
            Current Quest Objective
          </h3>
        </div>
        <div className="bg-amber-500/5 border border-amber-500/10 relative overflow-hidden rounded-xl p-3 min-h-[50px] flex items-center">
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-amber-400 to-yellow-600" />
          <p className="text-slate-200 text-xs font-semibold leading-relaxed italic">
            "{currentQuest || "Awaiting quest directions..."}"
          </p>
        </div>
      </div>

      {/* 3. AUTOMATIC BACKPACK INVENTORY */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 shadow-lg">
        <div className="flex items-center justify-between mb-2.5 border-b border-slate-800 pb-1.5">
          <div className="flex items-center gap-2">
            <Backpack className="w-3.5 h-3.5 text-slate-400" />
            <h3 className="text-[10px] uppercase font-bold text-slate-300 tracking-wider">
              Inventory Bags
            </h3>
          </div>
          <span className="text-[9px] px-2 py-0.5 bg-slate-850 rounded-full font-mono text-slate-400 font-semibold">
            {inventory.length} items
          </span>
        </div>

        {inventory.length === 0 ? (
          <div className="text-center py-4 text-slate-500 text-[11px] italic">
            No items in bags.
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
            {inventory.map((item, idx) => (
              <div
                id={`inventory-item-${idx}`}
                key={`${item}-${idx}`}
                className="flex items-center gap-1.5 bg-slate-950/60 border border-slate-850 px-2 py-1.5 rounded-lg text-[10px] text-slate-200 hover:border-slate-700 hover:bg-slate-950/95 transition duration-150"
              >
                <div className="p-1 rounded-md bg-slate-900 border border-slate-850/80 flex items-center justify-center shrink-0">
                  {getInventoryIcon(item)}
                </div>
                <span className="font-semibold truncate max-w-[110px]">{item}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. TIMELINE CHECKPOINTS PANEL */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
          <div className="flex items-center gap-2">
            <Flag className="w-3.5 h-3.5 text-sky-400" />
            <h3 className="text-[10px] uppercase font-bold text-slate-300 tracking-wider">
              Timeline Checkpoints
            </h3>
          </div>
          <span className="text-[9px] px-2 py-0.5 bg-slate-850 rounded-full font-mono text-slate-400 font-semibold">
            {checkpoints?.length || 0} bookmarks
          </span>
        </div>

        {/* INPUT FORM TO ADD INSTANT CHECKPOINT */}
        <form onSubmit={handleCreateCheckpoint} className="flex gap-1.5">
          <input
            id="checkpoint-name-input"
            type="text"
            value={checkpointName}
            onChange={(e) => setCheckpointName(e.target.value)}
            placeholder="Name active timeline..."
            className="flex-1 bg-slate-950 border border-slate-850 text-[10px] text-slate-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-sky-500 text-xs font-sans"
          />
          <button
            id="create-checkpoint-btn"
            type="submit"
            className="bg-sky-600 hover:bg-sky-500 text-slate-950 font-bold px-2.5 py-1.5 rounded-lg text-[10px] cursor-pointer"
          >
            Saves point
          </button>
        </form>

        {/* LIST OF SAVED CHECKPOINTS */}
        {!checkpoints || checkpoints.length === 0 ? (
          <div className="text-center py-2 text-slate-500 text-[10px] italic">
            *Create points to rewind if you fail actions.
          </div>
        ) : (
          <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
            {checkpoints.map((cp) => (
              <div
                id={`checkpoint-item-${cp.id}`}
                key={cp.id}
                className="bg-slate-950/70 border border-slate-850/80 p-2 rounded-xl text-[10px] flex items-center justify-between gap-2"
              >
                <div className="flex-1 truncate">
                  <span className="font-semibold block text-slate-200 truncate">{cp.name}</span>
                  <span className="text-[8px] text-slate-500 font-mono tracking-tighter shrink-0 block">{cp.timestamp}</span>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    id={`restore-checkpoint-btn-${cp.id}`}
                    onClick={() => onRestoreCheckpoint(cp.id)}
                    title="Restore active game state to this point"
                    className="p-1 px-2 border border-sky-800 bg-sky-950/20 hover:bg-sky-950/80 text-sky-400 rounded-md transition cursor-pointer flex items-center gap-0.5 text-[9px]"
                  >
                    <RotateCcw className="w-2.5 h-2.5" /> Rewind
                  </button>
                  <button
                    id={`delete-checkpoint-btn-${cp.id}`}
                    onClick={() => onDeleteCheckpoint(cp.id)}
                    title="Delete timeline bookmark"
                    className="p-1 text-slate-500 hover:text-red-400 rounded-md transition cursor-pointer"
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. UTILITIES: SAVE / RESTART PANEL */}
      <div className="bg-slate-900/40 border border-slate-800/60 rounded-2xl p-3 flex flex-col gap-2">
        <div className="flex gap-1.5">
          <button
            id="save-campaign-btn"
            onClick={onSave}
            title="Save campaign to browser storage"
            className="flex-1 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 text-[10px] font-semibold py-1.5 px-2.5 rounded-lg flex items-center justify-center gap-1 transition cursor-pointer"
          >
            <Save className="w-3 h-3 text-emerald-400" /> Save Campaign
          </button>
          <button
            id="load-campaign-btn"
            onClick={onLoad}
            disabled={!hasSavedGame}
            title="Load campaign from browser storage"
            className="flex-1 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 text-[10px] font-semibold py-1.5 px-2.5 rounded-lg flex items-center justify-center gap-1 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <FolderOpen className="w-3 h-3 text-sky-400" /> Load State
          </button>
        </div>

        <button
          id="restart-adventure-btn"
          onClick={onRestart}
          className="w-full bg-red-950/20 hover:bg-red-950/40 border border-red-900/30 text-red-400 text-[10px] font-semibold py-1.5 px-2 rounded-lg flex items-center justify-center gap-1 transition cursor-pointer"
        >
          <Trash2 className="w-3 h-3" /> Terminate Active Campaign
        </button>
      </div>
    </aside>
  );
}
