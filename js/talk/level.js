// How loud the voices are (the Voices slider in Settings), saved per machine.
const KEY = 'tf_voices';
let level = .55;          // where the slider starts
try { const v = parseFloat(localStorage.getItem(KEY)); if (!isNaN(v)) level = Math.max(0, Math.min(1, v)); } catch { /* storage blocked */ }
export const voiceLevel = () => level;
export function setVoiceLevel(v) { level = Math.max(0, Math.min(1, v)); try { localStorage.setItem(KEY, String(level)); } catch { /* session only */ } }
