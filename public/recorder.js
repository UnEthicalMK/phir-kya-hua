// Listens through the microphone. The microphone is on only while you are
// telling the story, and is let go as soon as you stop.

/** Sarvam hears up to 30 seconds at a time, so he interrupts just before that. */
export const LONGEST = 29;

// In a silent room Sarvam sometimes "hears" one of the names on the page. If
// nothing was louder than this, there is no point in asking.
const FAINTEST_VOICE = 0.015;

const FORMATS = [
  ['audio/webm;codecs=opus', 'webm'],
  ['audio/ogg;codecs=opus', 'ogg'],
  ['audio/mp4', 'mp4'],
];

export class Recorder {
  #stream = null;
  #recorder = null;
  #context = null;
  #watching = 0;
  #alarm = 0;
  #started = 0;
  #loudest = 0;

  /**
   * @param onSound  called many times a second with the loudness (0 to 1) and the seconds so far
   * @param onFull   called once, when the time is up
   */
  async start({ onSound, onFull }) {
    if (navigator.audioSession) navigator.audioSession.type = 'play-and-record';
    this.#stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
    try {
      this.#record();
      this.#listen(onSound);
    } catch (error) {
      this.#letGo();
      throw error;
    }
    this.#alarm = setTimeout(onFull, LONGEST * 1000);
  }

  #record() {
    const [type, extension] = FORMATS.find(([format]) => MediaRecorder.isTypeSupported(format)) ?? ['', 'webm'];
    const recorder = new MediaRecorder(this.#stream, { mimeType: type, audioBitsPerSecond: 48_000 });
    const pieces = [];
    recorder.ondataavailable = ({ data }) => pieces.push(data);
    recorder.finished = new Promise((resolve) => {
      recorder.onstop = () => resolve(new File(pieces, `telling.${extension}`, { type: type.split(';')[0] }));
    });
    recorder.start();
    this.#recorder = recorder;
    this.#started = performance.now();
  }

  #listen(onSound) {
    this.#context = new AudioContext();
    const meter = new AnalyserNode(this.#context, { fftSize: 512 });
    this.#context.createMediaStreamSource(this.#stream).connect(meter);
    const wave = new Float32Array(meter.fftSize);
    this.#loudest = 0;
    const watch = () => {
      meter.getFloatTimeDomainData(wave);
      const loudness = Math.sqrt(wave.reduce((sum, x) => sum + x * x, 0) / wave.length);
      this.#loudest = Math.max(this.#loudest, loudness);
      onSound(Math.min(1, loudness * 6), (performance.now() - this.#started) / 1000);
      this.#watching = requestAnimationFrame(watch);
    };
    watch();
  }

  #letGo() {
    clearTimeout(this.#alarm);
    cancelAnimationFrame(this.#watching);
    this.#stream?.getTracks().forEach((track) => track.stop());
    this.#context?.close();
    this.#stream = null;
    this.#context = null;
    this.#recorder = null;
  }

  /** Stops listening. Returns the sound and its length in seconds, or null if nobody spoke. */
  async stop() {
    const recorder = this.#recorder;
    if (!recorder) return null;
    this.#recorder = null;
    const seconds = (performance.now() - this.#started) / 1000;
    if (recorder.state !== 'inactive') recorder.stop();
    const sound = await recorder.finished;
    this.#letGo();
    return this.#loudest < FAINTEST_VOICE ? null : { sound, seconds };
  }
}
