// Listens through the microphone. The microphone is on only while you are
// telling him something, and is let go as soon as you stop.

/** Sarvam hears up to 30 seconds at a time, so he interrupts just before that. */
export const LONGEST = 29;

// In a silent room Sarvam sometimes "hears" one of the names on the page. If
// nothing was louder than this, there is no point in asking.
const FAINTEST_VOICE = 0.015;

// Small recordings that Sarvam can read. iPhones before iOS 18.4 make only MP4,
// which it may refuse, so they send the plain sound instead.
const FORMATS = [
  ['audio/webm;codecs=opus', 'webm'],
  ['audio/ogg;codecs=opus', 'ogg'],
];

export class Recorder {
  /** Send the plain sound, whatever this browser can record. */
  plain = false;
  #stream = null;
  #context = null;
  #finish = null;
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
      this.#context = new AudioContext();
      const microphone = this.#context.createMediaStreamSource(this.#stream);
      const format = !this.plain && FORMATS.find(([type]) => MediaRecorder.isTypeSupported(type));
      this.#finish = format ? recordSmall(this.#stream, format) : await recordPlain(microphone);
      this.#started = performance.now();
      this.#listen(microphone, onSound);
    } catch (error) {
      this.#letGo();
      throw error;
    }
    this.#alarm = setTimeout(onFull, LONGEST * 1000);
  }

  #listen(microphone, onSound) {
    const meter = new AnalyserNode(this.#context, { fftSize: 512 });
    microphone.connect(meter);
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
    this.#finish = null;
  }

  /** Stops listening. Returns the sound and its length in seconds, or null if nobody spoke. */
  async stop() {
    const finish = this.#finish;
    if (!finish) return null;
    this.#finish = null;
    const seconds = (performance.now() - this.#started) / 1000;
    const sound = await finish();
    this.#letGo();
    return this.#loudest < FAINTEST_VOICE ? null : { sound, seconds };
  }
}

/** Starts a small recording. Returns the function that ends it and gives the file. */
function recordSmall(stream, [type, extension]) {
  const recorder = new MediaRecorder(stream, { mimeType: type, audioBitsPerSecond: 48_000 });
  const pieces = [];
  recorder.ondataavailable = ({ data }) => pieces.push(data);
  const finished = new Promise((resolve) => {
    recorder.onstop = () => resolve(new File(pieces, `telling.${extension}`, { type: type.split(';')[0] }));
  });
  recorder.start();
  return () => {
    if (recorder.state !== 'inactive') recorder.stop();
    return finished;
  };
}

/** The same with the sound just as it is. The file is five times as large. */
async function recordPlain(microphone) {
  const { context } = microphone;
  await context.audioWorklet.addModule(new URL('ears.js', import.meta.url));
  // Speech needs no more than 16,000 samples a second, so of 48,000 every three become one.
  const every = Math.max(1, Math.floor(context.sampleRate / 16_000));
  const ears = new AudioWorkletNode(context, 'ears', { processorOptions: { every } });
  const pieces = [];
  ears.port.onmessage = ({ data }) => pieces.push(data);
  microphone.connect(ears).connect(context.destination);
  return async () => wav(pieces, context.sampleRate / every);
}

/** A WAV file with one channel, from pieces of 16-bit sound. */
export function wav(pieces, rate) {
  const size = pieces.reduce((sum, piece) => sum + piece.byteLength, 0);
  const head = new DataView(new ArrayBuffer(44));
  const write = (at, text) => [...text].forEach((letter, i) => head.setUint8(at + i, letter.charCodeAt(0)));
  write(0, 'RIFF');
  head.setUint32(4, 36 + size, true);
  write(8, 'WAVEfmt ');
  head.setUint32(16, 16, true); // the size of this part
  head.setUint16(20, 1, true); // plain samples
  head.setUint16(22, 1, true); // one channel
  head.setUint32(24, rate, true);
  head.setUint32(28, rate * 2, true); // bytes a second
  head.setUint16(32, 2, true); // bytes a sample
  head.setUint16(34, 16, true); // bits a sample
  write(36, 'data');
  head.setUint32(40, size, true);
  return new File([head, ...pieces], 'telling.wav', { type: 'audio/wav' });
}
