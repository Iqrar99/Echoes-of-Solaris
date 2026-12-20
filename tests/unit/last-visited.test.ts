import { describe, expect, it } from 'vitest';

import {
  mergeProgress,
  parseLastVisited,
  resumeTarget,
  trackReading,
  type LastVisited,
} from '@/lib/progress/last-visited';

const valid = { href: '/main-story/chapter-01/act-01', title: 'Act 1', section: 'Main Story · Chapter 1' };
const next = { href: '/main-story/chapter-01/act-02', title: 'Act 2', section: 'Main Story · Chapter 1' };

describe('parseLastVisited', () => {
  it('accepts a well-formed record and clamps progress', () => {
    expect(parseLastVisited(JSON.stringify({ ...valid, progress: 140.4 }))).toEqual({
      ...valid,
      progress: 100,
      anchor: undefined,
    });
    // Records written before the next Act was resolved live still carry `next`; it is ignored.
    expect(parseLastVisited(JSON.stringify({ ...valid, anchor: 'mencari-echo', next }))).toEqual({
      ...valid,
      progress: undefined,
      anchor: 'mencari-echo',
    });
  });

  it('rejects missing, malformed or off-site records', () => {
    expect(parseLastVisited(null)).toBeNull();
    expect(parseLastVisited('{oops')).toBeNull();
    expect(parseLastVisited(JSON.stringify({ ...valid, href: 'https://example.com' }))).toBeNull();
    expect(parseLastVisited(JSON.stringify({ ...valid, href: '//example.com' }))).toBeNull();
    expect(parseLastVisited(JSON.stringify({ ...valid, title: ' ' }))).toBeNull();
  });

  it('only resumes story pages', () => {
    expect(parseLastVisited(JSON.stringify({ ...valid, href: '/resonators/jiyan', section: 'Resonator' }))).toBeNull();
  });

  it('drops an unsafe anchor but keeps the record', () => {
    expect(parseLastVisited(JSON.stringify({ ...valid, anchor: '"><script>' }))).toMatchObject({
      ...valid,
      anchor: undefined,
    });
  });
});

describe('mergeProgress', () => {
  const stored: LastVisited = { ...valid, progress: 60, anchor: 'tengah' };

  it('keeps the furthest point reached in the same Act', () => {
    expect(mergeProgress(stored, { ...valid, progress: 10, anchor: 'awal' })).toMatchObject({
      progress: 60,
      anchor: 'tengah',
    });
    expect(mergeProgress(stored, { ...valid, progress: 80, anchor: 'akhir' })).toMatchObject({
      progress: 80,
      anchor: 'akhir',
    });
  });

  it('starts over in a different Act', () => {
    expect(mergeProgress(stored, { ...next, progress: 0 })).toEqual({ ...next, progress: 0 });
  });
});

describe('resumeTarget', () => {
  const acts = [valid, next];

  it('resumes an unfinished Act at the last heading passed', () => {
    expect(resumeTarget({ ...valid, progress: 40, anchor: 'tengah' }, acts)).toEqual({
      ...valid,
      href: `${valid.href}#tengah`,
      progress: 40,
      upNext: false,
    });
  });

  it('hands a finished Act on to the next one', () => {
    expect(resumeTarget({ ...valid, progress: 100, anchor: 'akhir' }, acts)).toEqual({ ...next, upNext: true });
  });

  it('stays on the last Act when nothing follows it', () => {
    expect(resumeTarget({ ...next, progress: 100 }, acts)).toMatchObject({ href: next.href, upNext: false });
  });

  it('offers an Act published after the reader finished the last one', () => {
    const newer = { href: '/main-story/chapter-01/act-03', title: 'Act 3', section: 'Main Story · Chapter 1' };
    expect(resumeTarget({ ...next, progress: 100 }, [...acts, newer])).toEqual({ ...newer, upNext: true });
  });

  it('shows the current title, not the stored one', () => {
    expect(resumeTarget({ ...valid, title: 'Judul lama', progress: 40 }, acts)).toMatchObject({ title: valid.title });
  });

  it('hides Acts that no longer exist', () => {
    expect(resumeTarget({ ...valid, progress: 40 }, [next])).toBeNull();
  });
});

describe('trackReading', () => {
  const start = { credited: 0, last: undefined, following: false };
  const run = (track: Parameters<typeof trackReading>[0], ...steps: number[]) =>
    steps.reduce((current, progress) => trackReading(current, progress, 15), track);

  // A reach of 15 points: one screen on a page about seven screens long.
  it('credits steady scrolling', () => {
    expect(run(start, 0, 5, 12, 20, 30)).toMatchObject({ credited: 30, following: true });
  });

  it('ignores a jump past credited progress', () => {
    const track = run(start, 0, 10, 20, 100);
    expect(track).toMatchObject({ credited: 20, following: false });
    // Scrolling a little further at the end still does not count.
    expect(trackReading(track, 100, 15)).toMatchObject({ credited: 20, following: false });
  });

  it('resumes once the reader scrolls back within reach', () => {
    const track = run(start, 0, 10, 20, 95, 85, 70, 55, 40, 30);
    expect(track).toMatchObject({ credited: 30, following: true });
  });

  it('accepts a jump back to stored progress, as the resume link makes', () => {
    expect(run({ credited: 60, last: undefined, following: false }, 58, 64)).toMatchObject({
      credited: 64,
      following: true,
    });
  });
});
