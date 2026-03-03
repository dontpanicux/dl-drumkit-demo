/**
 * MPC-style Drum Kit - Web Audio API drum synthesizer
 */

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

// Resume AudioContext on first user interaction (browser requirement)
document.body.addEventListener("click", () => {
  if (audioCtx.state === "suspended") audioCtx.resume();
}, { once: true });

function playKick() {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.frequency.setValueAtTime(150, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
  osc.type = "sine";
  gain.gain.setValueAtTime(1, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + 0.2);
}

function playSnare() {
  const noise = audioCtx.createBufferSource();
  const noiseBuffer = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.2, audioCtx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  noise.buffer = noiseBuffer;

  const noiseGain = audioCtx.createGain();
  noiseGain.gain.setValueAtTime(0.4, audioCtx.currentTime);
  noiseGain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);

  const osc = audioCtx.createOscillator();
  osc.frequency.setValueAtTime(200, audioCtx.currentTime);
  osc.type = "triangle";

  const oscGain = audioCtx.createGain();
  oscGain.gain.setValueAtTime(0.3, audioCtx.currentTime);
  oscGain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);

  const filter = audioCtx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 1000;

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(audioCtx.destination);
  osc.connect(oscGain);
  oscGain.connect(audioCtx.destination);

  noise.start(audioCtx.currentTime);
  noise.stop(audioCtx.currentTime + 0.2);
  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + 0.1);
}

function playTom(freq = 80) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.5, audioCtx.currentTime + 0.15);
  osc.type = "sine";
  gain.gain.setValueAtTime(0.8, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + 0.15);
}

function playHiHat(open = false) {
  const bufferSize = audioCtx.sampleRate * (open ? 0.3 : 0.05);
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;

  const filter = audioCtx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 7000;

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(open ? 0.3 : 0.5, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + (open ? 0.3 : 0.05));

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);
  noise.start(audioCtx.currentTime);
  noise.stop(audioCtx.currentTime + (open ? 0.3 : 0.05));
}

const sounds = {
  kick: playKick,
  snare: playSnare,
  "tom-high": () => playTom(120),
  "tom-mid": () => playTom(90),
  "tom-low": () => playTom(60),
  "hihat-open": () => playHiHat(true),
  "hihat-closed": () => playHiHat(false),
};

document.querySelectorAll(".pad").forEach((pad) => {
  pad.addEventListener("click", () => {
    const sound = pad.dataset.sound;
    if (sounds[sound]) {
      sounds[sound]();
      pad.classList.add("playing");
      setTimeout(() => pad.classList.remove("playing"), 100);
    }
  });

  pad.addEventListener("keydown", (e) => {
    if (e.code === "Enter" || e.code === "Space") {
      e.preventDefault();
      pad.click();
    }
  });
});

// Keyboard shortcuts (A–H row for 6 pads)
const keyMap = {
  a: "kick",
  s: "snare",
  d: "tom-high",
  f: "tom-mid",
  g: "hihat-open",
  h: "hihat-closed",
};

document.addEventListener("keydown", (e) => {
  const sound = keyMap[e.key.toLowerCase()];
  if (sound && !e.repeat) {
    const pad = document.querySelector(`[data-sound="${sound}"]`);
    if (pad) {
      pad.click();
    }
  }
});
