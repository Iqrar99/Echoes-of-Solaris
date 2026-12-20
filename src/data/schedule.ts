import { getCollection } from 'astro:content';

import { parseDuration, readingMinutes } from '@/lib/content/feed';
import { plainText } from '@/lib/content/inline-text';
import { buildReadingOrder, chapterIdOf, labelActs } from '@/lib/content/main-story';
import { includeDrafts, isVisible } from '@/lib/content/status';

export type Channel = 'characters' | 'main-story' | 'companion-quests';

/** One readable, listenable entry as the homepage schedule shows it. */
export interface ScheduleEntry {
  id: string;
  channel: Channel;
  /** Where the entry sits, e.g. `Main Story · Chapter 1`. */
  section: string;
  /** An Act's place in its chapter, e.g. `Act 03`, `Interlude` or `Segue`. */
  actLabel?: string | undefined;
  title: string;
  /** English in-game title, for Acts that have one. */
  originalTitle?: string | undefined;
  href: string;
  introduction?: string | undefined;
  audio?: string | undefined;
  audioSeconds?: number | undefined;
  readingMinutes: number;
  lastUpdated: Date;
  /** Show the spoiler chip. Resonators opt in via frontmatter; story entries always carry it. */
  spoiler: boolean;
}

export interface ChannelSummary {
  channel: Channel;
  name: string;
  description: string;
  href: string;
  count: number;
}

const visible = <T extends { data: { status: 'draft' | 'published' } }>(entry: T) =>
  isVisible(entry.data.status, includeDrafts);

const seconds = (value: string | undefined) => (value === undefined ? undefined : parseDuration(value));

// Companion Quests have no pages yet, so listing one would link to a 404. They join every list (homepage, search,
// "Muncul dalam cerita") on their own once a route exists under src/pages/companion-quests.
const companionQuestPagesExist = Object.keys(import.meta.glob('/src/pages/companion-quests/**/*.astro')).length > 0;

/** Every visible character, Act and Companion Quest, plus channel totals. */
export async function getSchedule() {
  const [characters, chapters, acts, quests] = await Promise.all([
    getCollection('characters', visible),
    getCollection('mainStoryChapters', visible),
    getCollection('mainStoryActs', visible),
    companionQuestPagesExist ? getCollection('companionQuests', visible) : [],
  ]);

  const chapterNames = new Map(chapters.map((chapter) => [chapter.id, chapter.data.name]));
  // An Act is only listed while its chapter is visible too.
  const liveActs = acts.filter((act) => chapterNames.has(chapterIdOf(act.id)));
  const readingOrder = buildReadingOrder(
    chapters.map((chapter) => ({ id: chapter.id, order: chapter.data.order })),
    liveActs.map((act) => ({ id: act.id, order: act.data.order })),
  );
  // Labelled per chapter in reading order, as on the Act pages, so interludes and segues stay unnumbered.
  const kindById = new Map(liveActs.map((act) => [act.id, act.data.kind]));
  const actLabels = new Map(
    chapters.flatMap((chapter) => [
      ...labelActs(
        readingOrder
          .filter((entry) => entry.chapterId === chapter.id)
          .map((entry) => ({ id: entry.actId, kind: kindById.get(entry.actId) ?? 'act' })),
      ),
    ]),
  );

  const entries: ScheduleEntry[] = [
    ...characters.map((entry) => ({
      id: `characters/${entry.id}`,
      channel: 'characters' as const,
      section: 'Resonator',
      title: entry.data.name,
      href: `/resonators/${entry.id}`,
      introduction: entry.data.introduction,
      // Schedules play one audio: the summary, or the deep dive while the summary is not out yet.
      audio: entry.data.audioSummary ?? entry.data.audioDetail,
      audioSeconds: seconds(entry.data.audioSummary ? entry.data.audioSummaryDuration : entry.data.audioDetailDuration),
      readingMinutes: readingMinutes(entry.body ?? ''),
      lastUpdated: entry.data.lastUpdated,
      spoiler: entry.data.spoiler,
    })),
    ...liveActs.map((entry) => ({
      id: `main-story/${entry.id}`,
      channel: 'main-story' as const,
      section: `Main Story · ${chapterNames.get(chapterIdOf(entry.id)) ?? ''}`,
      actLabel: actLabels.get(entry.id)?.label,
      title: plainText(entry.data.title),
      originalTitle: entry.data.originalTitle,
      href: `/main-story/${entry.id}`,
      introduction: entry.data.introduction,
      audio: entry.data.audio,
      audioSeconds: seconds(entry.data.audioDuration),
      readingMinutes: readingMinutes(entry.body ?? ''),
      lastUpdated: entry.data.lastUpdated,
      spoiler: true,
    })),
    ...quests.map((entry) => ({
      id: `companion-quests/${entry.id}`,
      channel: 'companion-quests' as const,
      section: 'Companion Quest',
      title: entry.data.name,
      href: `/companion-quests/${entry.id}`,
      introduction: entry.data.introduction,
      audio: entry.data.audio,
      audioSeconds: seconds(entry.data.audioDuration),
      readingMinutes: readingMinutes(entry.body ?? ''),
      lastUpdated: entry.data.lastUpdated,
      spoiler: true,
    })),
  ];

  const count = (channel: Channel) => entries.filter((entry) => entry.channel === channel).length;
  const channels: ChannelSummary[] = [
    {
      channel: 'characters',
      name: 'Resonator',
      description: 'Latar belakang dan kisah para Resonator.',
      href: '/resonators',
      count: count('characters'),
    },
    {
      channel: 'main-story',
      name: 'Main Story',
      description: 'Alur cerita utama, per Chapter dan Act.',
      href: '/main-story',
      count: count('main-story'),
    },
    {
      channel: 'companion-quests',
      name: 'Companion Quest',
      description: 'Kisah personal bersama para Resonator.',
      href: '/companion-quests',
      count: count('companion-quests'),
    },
  ];

  const first = readingOrder[0];
  const firstAct = first ? entries.find((entry) => entry.id === `main-story/${first.actId}`) : undefined;

  // Main Story Acts in reading order, for Continue Reading to find the Act after a finished one.
  const storyOrder = readingOrder.flatMap((item) => {
    const entry = entries.find((candidate) => candidate.id === `main-story/${item.actId}`);
    return entry ? [{ href: entry.href, title: entry.title, section: entry.section }] : [];
  });

  return { entries, channels, firstAct, storyOrder };
}
