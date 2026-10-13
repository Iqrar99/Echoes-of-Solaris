/** Marks the section being read in a desktop table of contents (`[data-toc]` links). Without JavaScript the links still jump. */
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
  };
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
