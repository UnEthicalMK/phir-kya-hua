// Runs beside the page, right behind the microphone, and passes the sound on in
// pieces of a twentieth of a second.

const PIECE = 800;

class Ears extends AudioWorkletProcessor {
  #every;
  #piece = new Int16Array(PIECE);
  #filled = 0;
  #sum = 0;
  #count = 0;

  /** @param every  how many samples from the microphone become one */
  constructor({ processorOptions: { every } }) {
    super();
    this.#every = every;
  }

  process([[samples]]) {
    for (const sample of samples ?? []) {
      this.#sum += sample;
      this.#count += 1;
      if (this.#count === this.#every) this.#keep(this.#sum / this.#every);
    }
    return true;
  }

  #keep(sample) {
    this.#piece[this.#filled] = Math.max(-1, Math.min(1, sample)) * 32767;
    this.#filled += 1;
    this.#sum = 0;
    this.#count = 0;
    if (this.#filled === PIECE) {
      this.port.postMessage(this.#piece);
      this.#filled = 0;
    }
  }
}

registerProcessor('ears', Ears);
