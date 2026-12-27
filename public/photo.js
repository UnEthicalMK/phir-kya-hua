// The photo or the screenshot of the reader's own page.

// About 1500 by 2000 for a photo. Counting pixels, and not the longest side,
// keeps the letters readable in a long and narrow screenshot.
const MOST_PIXELS = 3_000_000;

/** Turns a picture into an upright JPEG that is small enough to send. */
export async function shrink(file) {
  // The browser turns a photo upright by itself.
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, Math.sqrt(MOST_PIXELS / (picture.width * picture.height)));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  const context = canvas.getContext('2d');
  // A screenshot can have see-through edges, and a JPEG would turn them black.
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
  return {
    file: new File([blob], 'page.jpg', { type: 'image/jpeg' }),
    photo: URL.createObjectURL(blob),
    width: canvas.width,
    height: canvas.height,
  };
}

/** Moves in on one paragraph of the picture and turns the lights off around it. */
export function layOutPhoto(leaf, { photo, width, height }, [left, top, right, bottom]) {
  const frame = document.createElement('div');
  frame.className = 'photo';
  const image = Object.assign(new Image(), { src: photo, alt: 'Your page' });
  const light = document.createElement('div');
  light.className = 'lit';
  frame.append(image, light);
  leaf.replaceChildren(frame);

  const wide = (right - left) * width;
  const tall = (bottom - top) * height;
  const margin = 6;

  // The book is still sliding open now, and a phone can be turned later.
  new ResizeObserver(() => {
    const { clientWidth: roomWide, clientHeight: roomTall } = frame;
    const scale = Math.min((roomWide * 0.92) / wide, (roomTall * 0.8) / tall, 1.4);
    const x = roomWide / 2 - ((left + right) / 2) * width * scale;
    const y = roomTall / 2 - ((top + bottom) / 2) * height * scale;
    Object.assign(image.style, { left: `${x}px`, top: `${y}px`, width: `${width * scale}px` });
    Object.assign(light.style, {
      left: `${x + left * width * scale - margin}px`,
      top: `${y + top * height * scale - margin}px`,
      width: `${wide * scale + margin * 2}px`,
      height: `${tall * scale + margin * 2}px`,
    });
  }).observe(frame);
}
