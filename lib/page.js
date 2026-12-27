// Turns the blocks that Sarvam Vision finds in a picture into paragraphs that
// Aryan can light up.

const SHORT = 90; // a line of dialogue, too small to light up on its own
const ENOUGH = 260;

const sameColumn = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 0.5 * Math.min(a[2] - a[0], b[2] - b[0]);
const around = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];

/** Keeps the paragraphs, and joins short neighbours such as lines of dialogue. */
export function toParagraphs(blocks) {
  const paragraphs = [];
  for (const { layout_tag: tag, text, bbox_norm: box } of blocks) {
    const words = text?.replace(/\s+/g, ' ').trim();
    // Titles, page numbers and the toolbars of an e-book have tags of their own.
    if (tag !== 'paragraph' || !words || !Array.isArray(box)) continue;
    const last = paragraphs.at(-1);
    const joins =
      last &&
      (words.length < SHORT || last.text.length < SHORT) &&
      last.text.length + words.length < ENOUGH &&
      sameColumn(last.box, box);
    if (joins) {
      last.text += ` ${words}`;
      last.box = around(last.box, box);
    } else {
      paragraphs.push({ text: words, box });
    }
  }
  return paragraphs;
}
