// The picture on top of the README.
//
// GET returns it as SVG, so it stays sharp at any size and is always up to date.

import { PICTURE } from '../lib/picture.js';

export const GET = () =>
  new Response(PICTURE, {
    headers: {
      'content-type': 'image/svg+xml; charset=utf-8',
      'cache-control': 'public, max-age=3600, s-maxage=86400',
    },
  });
