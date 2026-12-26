// Interface sounds, synthesised on the fly. No audio files.
let ac = null; let on = true;
try { on = localStorage.getItem('ss-sound') !== 'off'; } catch { /* storage may be blocked */ }
export const soundOn = () => on;
export function setSound(v) { on = v; try { localStorage.setItem('ss-sound', v ? 'on' : 'off'); } catch { /* fine */ } if (v) play('tick'); }
const tone = (f, t, d, type = 'sine', g = 0.05, to) => { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + 0.006); a.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + d + 0.02); };
const hiss = (t, d, f, g) => { const n = ac.createBufferSource(), b = ac.createBuffer(1, Math.ceil(ac.sampleRate * d), ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length); n.buffer = b; const q = ac.createBiquadFilter(); q.type = 'bandpass'; q.frequency.value = f; const a = ac.createGain(); a.gain.value = g; n.connect(q).connect(a).connect(ac.destination); n.start(t); };
const S = {
  tick: (t) => tone(1400, t, 0.03, 'triangle', 0.02), open: (t) => tone(320, t, 0.12, 'sine', 0.03, 620), close: (t) => tone(520, t, 0.1, 'sine', 0.025, 260), snap: (t) => { hiss(t, 0.05, 2600, 0.16); tone(180, t, 0.07, 'triangle', 0.08, 90); }, bad: (t) => { tone(200, t, 0.12, 'square', 0.02); tone(160, t + 0.1, 0.16, 'square', 0.02); },
  good: (t) => { tone(660, t, 0.16, 'sine', 0.05); tone(990, t + 0.08, 0.24, 'sine', 0.05); }, win: (t) => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, t + i * 0.085, 0.42, 'triangle', 0.05)), beep: (t) => tone(1000, t, 0.16, 'square', 0.03), beep3: (t) => [0, 0.3, 0.6].forEach((d) => tone(1000, t + d, 0.18, 'square', 0.03)), rabbit: (t) => [392, 523, 494, 740, 698, 988].forEach((f, i) => tone(f, t + i * 0.07, 0.16, 'triangle', 0.045)), fan: (t) => hiss(t, 1.4, 420, 0.05),
};
export function play(n) { if (!on) return; try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); S[n]?.(ac.currentTime + 0.005); } catch { /* sound is optional */ } }
