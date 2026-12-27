/** Checking the outer size alone misses an unchanged-height column whose
 * line breaks moved after a type, alignment, inset or margin change. */
export function proseSignature(root: HTMLElement, article: HTMLElement) {
  const box = root.getBoundingClientRect();
  const css = getComputedStyle(article);
  return [box.width, box.height, root.clientWidth, article.offsetHeight, css.width,
    css.fontFamily, css.fontSize, css.fontWeight, css.fontStyle, css.lineHeight,
    css.letterSpacing, css.textAlign, css.columnGap, css.columnCount, css.paddingInline,
    css.paddingBlock, css.marginInline, css.marginBlock, css.getPropertyValue('--reading-indent'),
    css.getPropertyValue('--reading-paragraph-gap'), css.getPropertyValue('--reading-initial'),css.getPropertyValue('--keyv-initial-style'),css.getPropertyValue('--keyv-heading-style'),css.getPropertyValue('--keyv-drop-cap'), css.getPropertyValue('--keyv-edition'),article.dataset.paint].join('/');
}

/** A late image decode may change columns without a ResizeObserver callback.
 * Batch multiple loads into one layout and let React remove failed images first. */
export function watchProse(article: HTMLElement, layout: () => void) {
  let frame = 0;
  const image = () => {
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; layout(); });
  };
  article.addEventListener('load', image, true);
  article.addEventListener('error', image, true);
  document.fonts.addEventListener('loadingdone', layout);
  document.fonts.addEventListener('loadingerror', layout);
  return () => {
    cancelAnimationFrame(frame);
    article.removeEventListener('load', image, true);
    article.removeEventListener('error', image, true);
    document.fonts.removeEventListener('loadingdone', layout);
    document.fonts.removeEventListener('loadingerror', layout);
  };
}
