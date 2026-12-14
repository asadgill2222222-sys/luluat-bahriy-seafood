'use strict';

const find = (selector, parent = document) => parent.querySelector(selector);
const all = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const hero = find('.hero');
const mast = find('header');
const floating = find('a.float');
const mainImage = find('[data-wide-image]', hero);
if (mainImage) {
  const table = mainImage.closest('picture');
  const wide = matchMedia(find('source', table).media);
  function frameTable() {
    mainImage.alt = wide.matches ? mainImage.dataset.wideAlt : table.dataset.alt;
    if (!mainImage.currentSrc || !mainImage.naturalWidth) return;
    table.style.backgroundImage = wide.matches ? '' : 'url("' + mainImage.currentSrc + '")';
  }
  mainImage.addEventListener('load', frameTable);
  wide.addEventListener('change', frameTable);
  frameTable();
}
// On tall phones retain the full width of the platters. Reuse the
// browser-selected WebP for the small edges behind the two fades.
const platter = find('picture.platter', hero);
if (platter) {
  const photo = find('img', platter);
  const framePlatter = () => {
    if (!photo.currentSrc || !photo.naturalWidth) return;
    platter.style.setProperty('--portrait', 'url("' + photo.currentSrc + '")');
  };
  photo.addEventListener('load', framePlatter);
  framePlatter();
}
// Use the browser's layout result instead of forcing a layout during startup.
function checkHorizon(entries) {
  const visible = entries.at(-1).boundingClientRect.bottom > 0;
  mast.classList.toggle('past-hero', !visible);
  if (floating) {
    floating.hidden = visible;
    floating.inert = visible;
  }
}
const horizon = new IntersectionObserver(checkHorizon, {threshold:[0,.001,1]});
horizon.observe(hero);

function prepare(dialog, onClose) {
  const close = find('[data-close]', dialog);
  let origin;
  close.onclick = () => dialog.close();
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const list = all('a[href], button:enabled', dialog);
    if (event.shiftKey) list.reverse();
    if (document.activeElement === list.at(-1)) {
      event.preventDefault();
      list[0].focus();
    }
  });
  dialog.onclose = () => {
    onClose?.();
    origin.setAttribute('aria-expanded','false');
    origin.focus({preventScroll:true});
  };
  return source => {
    origin = source;
    origin.setAttribute('aria-expanded','true');
    dialog.showModal();
    dialog.scrollTop = 0;
    (find('[aria-current]', dialog) || close).focus({preventScroll:true});
  };
}
const menu = prepare(find('#menu'));
find('button.toggle').onclick = event => menu(event.currentTarget);

// The three short notes sit side by side when there's room. Native touch
// scrolling still works when the controls are unavailable.
const notes = find('.reel');
if (notes) {
  const pager = find('.leaf');
  const [back, forward] = all('button',pager);
  const pitch = () => notes.children[1].offsetLeft - notes.children[0].offsetLeft;
  const current = () => Math.round(notes.scrollLeft / pitch());
  const total = notes.children.length;
  const canMove = () => notes.scrollWidth > notes.clientWidth + 1;
  const sync = () => {
    const movable = canMove();
    const at = movable ? current() : 0;
    pager.hidden = !movable;
    if (!movable) { notes.removeAttribute('tabindex'); return; }
    notes.tabIndex = 0;
    back.disabled = at === 0;
    forward.disabled = at >= total - 1;
    find('span', pager).textContent = (at + 1) + ' of ' + total;
  };
  const flip = step => {
    const movement = matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth';
    notes.scrollTo({left:(current() + step) * pitch(),behavior:movement});
  };
  back.onclick = () => flip(-1);
  forward.onclick = () => flip(1);
  notes.onkeydown = event => {
    if (!['ArrowRight','ArrowLeft'].includes(event.key)) return;
    event.preventDefault();
    flip(event.key === 'ArrowRight' ? 1 : -1);
  };
  new ResizeObserver(sync).observe(notes);
  notes.addEventListener('scroll',sync,{passive:true});
}

// The viewer borrows each picture, then puts it back in the same frame.
const album = find('#album');
if (album) {
  const prints = all('.gallery > figure');
  const view = find('figure',album);
  const slides = prints.map(figure => {
    const picture = find('picture',figure);
    const img = find('img',picture);
    return {figure,picture,img,sizes:img.sizes,caption:find('figcaption span',figure).textContent};
  });
  let position = 0;
  const reset = () => {
    const {img,picture,figure,sizes} = slides[position];
    figure.prepend(picture);
    img.sizes = sizes;
  };
  const show = prepare(album, reset);
  const change = target => {
    reset();
    position = (target + slides.length) % slides.length;
    const {img,picture,caption} = slides[position];
    img.sizes = '(min-width:768px) 740px, 94vw';
    view.prepend(picture);
    find('figcaption',view).textContent = caption;
    find('.controls span',album).textContent = (position+1) + ' of ' + slides.length;
  };
  prints.forEach((figure,n) => {
    const open = find('.zoom',figure);
    open.hidden = false;
    open.onclick = () => { change(n); show(open); };
  });
  const [previous,next] = all('.controls button',album);
  previous.onclick = () => change(position - 1);
  next.onclick = () => change(position + 1);
  album.addEventListener('keydown',e => {
    if (e.key === 'ArrowLeft') previous.click();
    if (e.key === 'ArrowRight') next.click();
  });
}
