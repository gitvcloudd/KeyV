// Release focus, keyboard input and pending visits immediately. Only a
// short-lived, inert visual copy fades out, outside the interactive tree.
export function dismissReaderDialog(dialog: HTMLDialogElement | null, done: () => void) {
  const room = dialog?.closest<HTMLElement>('.reader-portal');
  if (!room || !dialog?.open || !dialog.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    done();
    return;
  }
  const note = dialog.classList.contains('reader-note');
  const small = matchMedia('(max-width:760px),(max-height:520px)').matches;
  const style = getComputedStyle(dialog);
  const backdrop = getComputedStyle(dialog, '::backdrop').backgroundColor;
  const veil = document.createElement('div');
  veil.inert = true;
  veil.setAttribute('aria-hidden','true');
  veil.className = 'reader-departure';
  veil.style.background = backdrop;
  const image = dialog.cloneNode(true) as HTMLDialogElement;
  image.removeAttribute('open');
  image.removeAttribute('id');
  for (const node of image.querySelectorAll('[id],[autofocus]')) {
    node.removeAttribute('id');
    node.removeAttribute('autofocus');
  }
  Object.assign(image.style, {
    display:style.display, position:'fixed', pointerEvents:'none',
    opacity:style.opacity, translate:style.translate, scale:style.scale, transformOrigin:style.transformOrigin
  });
  veil.append(image);
  room.append(veil);
  for (const list of dialog.querySelectorAll<HTMLElement>('.reading-options,.nav-list,.reader-note-text')) {
    const copy = image.querySelector<HTMLElement>('.'+list.classList[0]);
    if (copy) copy.scrollTop = list.scrollTop;
  }
  done();
  const timing = { duration:135, easing:'cubic-bezier(.4,0,.7,.4)', fill:'forwards' as const };
  image.animate([{translate:note ? '0 3px' : small ? '0 20px' : '0 7px', scale:note ? .96 : .99}],timing);
  const exit = veil.animate([{opacity:1},{opacity:0}],timing);
  const clear = () => veil.remove();
  exit.finished.then(clear, clear);
}
