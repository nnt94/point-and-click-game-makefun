// Sounds only: a tiny WebAudio synth, no audio files and no network. A soft
// pluck for clicks, a two-note chime for picking something up, and a warm
// little arpeggio when the lantern lights. The context starts on the first
// gesture, so browsers never block it.

export function createAudio() {
  let context = null;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      return null;
    }
    return context;
  }

  function note(freq, at, dur, type, gain) {
    if (!context) return;
    const osc = context.createOscillator();
    const amp = context.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(0, context.currentTime + at);
    amp.gain.linearRampToValueAtTime(gain, context.currentTime + at + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + at + dur);
    osc.connect(amp);
    amp.connect(context.destination);
    osc.start(context.currentTime + at);
    osc.stop(context.currentTime + at + dur + 0.05);
  }

  return {
    unlock() {
      const ctx = ensure();
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    },
    click() {
      if (!ensure()) return;
      note(660, 0, 0.08, 'triangle', 0.12);
    },
    chime() {
      if (!ensure()) return;
      note(523.25, 0, 0.18, 'sine', 0.15);
      note(783.99, 0.09, 0.25, 'sine', 0.15);
    },
    win() {
      if (!ensure()) return;
      const seq = [523.25, 659.25, 783.99, 1046.5];
      seq.forEach((freq, i) => note(freq, i * 0.12, 0.4, 'sine', 0.16));
    },
  };
}
