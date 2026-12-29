// Pictures fetched by the pages.

/** An image loaded from `src`: rejects if it cannot be -- or, `orNull`, resolves with null. */
export const loadImage = (src, { orNull = false } = {}) => new Promise((ok, no) => {
  const im = new Image();
  im.onload = () => ok(im);
  im.onerror = (e) => (orNull ? ok(null) : no(e));
  im.src = src;
});
