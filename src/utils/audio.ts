// Retro Arcade Web Audio API Synth Synthesizer
// Provides nostalgic 8-bit chip-tune sound effects without any external files / assets

let audioCtx: AudioContext | null = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playCoinSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    
    // Classic Mario Coin sound: two square wave pulses, first lower, second higher
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = "square";
    osc.frequency.setValueAtTime(987.77, now); // B5
    osc.frequency.setValueAtTime(1318.51, now + 0.08); // E6
    
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.35);
  } catch (e) {
    console.warn("Audio synthesis suspended or blocked:", e);
  }
}

export function playJumpSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    
    // Classic retro leap sweep sound (rapid upward frequency pitch sweep)
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = "triangle";
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(800, now + 0.18);
    
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.2);
  } catch (e) {
    console.warn("Audio synthesis failed:", e);
  }
}

export function playPowerupSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    
    // Rapid arpeggio scaling upwards
    const notes = [330.00, 392.00, 659.25, 523.25, 587.33, 783.99]; // E4, G4, E5, C5, D5, G5
    const duration = 0.06;
    
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = "square";
      osc.frequency.setValueAtTime(freq, now + idx * duration);
      
      gain.gain.setValueAtTime(0.06, now + idx * duration);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (idx + 1.2) * duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(now + idx * duration);
      osc.stop(now + (idx + 1.2) * duration);
    });
  } catch (e) {
    console.warn("Audio synthesis failed:", e);
  }
}

export function playHitSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    
    // Downwards pitch frequency sweep with slightly crunch saw wave
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.25);
    
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.28);
  } catch (e) {
    console.warn("Audio failed:", e);
  }
}

export function playSuccessSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    
    // Joyous chime arpeggio chord: C major ascending
    const notes = [261.63, 329.63, 392.00, 523.25, 659.25]; // C4, E4, G4, C5, E5
    const duration = 0.12;
    
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * duration);
      
      gain.gain.setValueAtTime(0.08, now + idx * duration);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * duration + 0.3);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(now + idx * duration);
      osc.stop(now + idx * duration + 0.3);
    });
  } catch (e) {
    console.warn("Success audio failed:", e);
  }
}

export function playBuzzerSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.setValueAtTime(90, now + 0.1);
    
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.25);
  } catch (e) {
    console.warn("Buzzer audio failed:", e);
  }
}
