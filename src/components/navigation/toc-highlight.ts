/**
 * Marks the section being read in every table of contents on the page (`[data-toc]` links: the desktop sidebar and
 * the mobile floating panel) and keeps the sidebar link visible inside its list, which scrolls on its own
 * (`[data-toc-scroll]`) when it is taller than the viewport. Without JavaScript the links still jump.
 */
const links = new Map<string | undefined, HTMLAnchorElement[]>();
for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-toc]')) {
  const id = link.dataset['toc'];
  links.set(id, [...(links.get(id) ?? []), link]);
}
const targets = [...links.keys()]
  .map((id) => (id ? document.getElementById(id) : null))
  .filter((target) => target !== null);

if (targets.length > 0) {
  const mark = () => {
    // The current section is the last heading that has passed the upper third of the viewport.
    const line = window.innerHeight / 3;
    let current = targets[0];
    for (const target of targets) if (target.getBoundingClientRect().top <= line) current = target;
    for (const [id, group] of links)
      for (const link of group) link.setAttribute('aria-current', String(id === current?.id));
    if (current?.id !== shown) {
      shown = current?.id;
      for (const link of links.get(shown) ?? []) reveal(link);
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
