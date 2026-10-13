/**
 * Marks the section being read in a desktop table of contents (`[data-toc]` links) and keeps that link visible
 * inside the list, which scrolls on its own (`[data-toc-scroll]`) when it is taller than the viewport.
 * Without JavaScript the links still jump.
 */
const links = new Map(
  [...document.querySelectorAll<HTMLAnchorElement>('[data-toc]')].map((link) => [link.dataset['toc'], link]),
);
const targets = [...links.keys()]
  .map((id) => (id ? document.getElementById(id) : null))
  .filter((target) => target !== null);

if (targets.length > 0) {
  const mark = () => {
    // The current section is the last heading that has passed the upper third of the viewport.
    const line = window.innerHeight / 3;
    let current = targets[0];
    for (const target of targets) if (target.getBoundingClientRect().top <= line) current = target;
    for (const [id, link] of links) link.setAttribute('aria-current', String(id === current?.id));
    if (current?.id !== shown) {
      shown = current?.id;
      reveal(links.get(shown ?? ''));
    }
  };
  // Scrolls only the list, never the page, and only when the active link is hidden or under a fade.
  const reveal = (link: HTMLAnchorElement | undefined) => {
    const box = link?.closest<HTMLElement>('[data-toc-scroll]');
    if (!link || !box) return;
    const top = link.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
    if (top < box.scrollTop + FADE) box.scrollTop = top - FADE;
    else if (top + link.offsetHeight > box.scrollTop + box.clientHeight - FADE) {
      box.scrollTop = top + link.offsetHeight - box.clientHeight + FADE;
    }
  };
  // Clear of the 2.5rem edge fade (global.css `.toc-scroll`), so the active link is never dimmed.
  const FADE = 48;
  let shown: string | undefined;
  let queued = false;
  window.addEventListener(
    'scroll',
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        mark();
      });
    },
    { passive: true },
  );
  mark();
}

// Flags hidden items above or below so the list can fade its edges there.
for (const box of document.querySelectorAll<HTMLElement>('[data-toc-scroll]')) {
  const edges = () => {
    box.toggleAttribute('data-more-above', box.scrollTop > 1);
    box.toggleAttribute('data-more-below', box.scrollTop + box.clientHeight < box.scrollHeight - 1);
  };
  box.addEventListener('scroll', edges, { passive: true });
  window.addEventListener('resize', edges, { passive: true });
  edges();
}
