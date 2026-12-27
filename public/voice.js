// Plays Aryan's voice and reports how loud he is, so that his mouth can move.

// Playing the sound faster and letting the pitch rise with it is what turns the
// recorded voice into a child's.
const SPEED = 1.12;

export class Voice {
  #context = null;
  #sounds = new Map();
  #stop = null;
  #onLevel;

  constructor(onLevel) {
    this.#onLevel = onLevel;
  }

  /**
   * Browsers allow sound only after a tap, so every tap calls this. An iPhone
   * also pauses the speaker while the microphone is on.
   */
  unlock() {
    if (this.#speaker().state !== 'running') this.#context.resume();
  }

  #speaker() {
    this.#context ??= new AudioContext();
    return this.#context;
  }

  /** Fetches a sound ahead of time. The same sound is fetched only once. */
  load(address) {
    if (!this.#sounds.has(address)) {
      const sound = this.#fetch(address);
      sound.catch(() => this.#sounds.delete(address));
      this.#sounds.set(address, sound);
    }
    return this.#sounds.get(address);
  }

  async #fetch(address) {
    const response = await fetch(address);
    if (!response.ok) throw new Error(`${address} answered ${response.status}`);
    return this.#speaker().decodeAudioData(await response.arrayBuffer());
  }

  /** Plays a sound to the end. Resolves early if stop() is called. `volume` goes from 0 to 1. */
  async play(address, volume = 1) {
    this.stop();
    let stopped = false;
    let finish = () => {};
    this.#stop = () => {
      stopped = true;
      finish();
    };

    const sound = await this.load(address);
    if (stopped) return;

    // Without this, an iPhone with its ringer switched off stays silent.
    if (navigator.audioSession) navigator.audioSession.type = 'playback';

    const source = new AudioBufferSourceNode(this.#context, { buffer: sound, playbackRate: SPEED });
    const meter = new AnalyserNode(this.#context, { fftSize: 512 });
    const quieter = new GainNode(this.#context, { gain: volume });
    source.connect(meter).connect(quieter).connect(this.#context.destination);

    const wave = new Float32Array(meter.fftSize);
    let watching = 0;
    const watch = () => {
      meter.getFloatTimeDomainData(wave);
      const loudness = Math.sqrt(wave.reduce((sum, x) => sum + x * x, 0) / wave.length);
      this.#onLevel(Math.min(1, loudness * 5));
      watching = requestAnimationFrame(watch);
    };

    await new Promise((resolve) => {
      finish = resolve;
      source.onended = resolve;
      // If the browser holds the sound back, the night still goes on.
      setTimeout(resolve, (sound.duration / SPEED) * 1000 + 1200);
      this.unlock();
      source.start();
      watch();
    });
    cancelAnimationFrame(watching);
    this.#onLevel(0);
    source.stop();
    source.disconnect();
    meter.disconnect();
    quieter.disconnect();
  }

  stop() {
    this.#stop?.();
    this.#stop = null;
  }
}
