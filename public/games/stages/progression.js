// Frozen v2 order. Numbers are shortest actions in original map order, not difficulty
// ratings. Never reorder these saves in place. Publish a new version for future changes.
const courses = {
  '22-push': {
    key: 'paper-courtyard-campaign-v1',
    chapter: 25,
    actions: [
      2, 14, 8, 15, 14, 6, 10, 8, 13, 18, 9, 7, 24, 5, 12, 18, 8, 13, 9, 20, 8, 11, 17, 21, 9,
      17, 15, 13, 15, 18, 17, 9, 11, 9, 17, 8, 11, 10, 6, 13, 17, 28, 13, 14, 20, 11, 19, 21, 14, 24,
      27, 10, 14, 13, 17, 19, 12, 21, 13, 28, 14, 19, 20, 19, 15, 17, 24, 18, 29, 37, 27, 23, 6, 28, 15,
      22, 19, 21, 18, 29, 18, 11, 25, 23, 30, 25, 20, 16, 20, 39, 24, 27, 23, 15, 16, 21, 41, 39, 24, 57,
      22, 31, 30, 65, 32, 34, 31, 34, 38, 38, 35, 36, 26, 33, 46, 54, 28, 62, 36, 38,
    ],
  },
  '23-crossword': {
    key: 'zixiang-crossword-atlas-v1',
    chapter: 25,
    actions: [
      2, 3, 5, 4, 5, 6, 5, 5, 4, 5, 6, 6, 6, 5, 6, 4, 6, 4, 5, 7, 5, 5, 6, 6, 6,
      3, 4, 7, 5, 4, 9, 5, 5, 9, 7, 5, 6, 5, 7, 10, 6, 10, 8, 9, 5, 5, 4, 6, 7, 6,
      6, 11, 9, 9, 10, 9, 7, 8, 13, 6, 8, 9, 8, 10, 10, 8, 7, 7, 7, 10, 11, 8, 9, 7, 7,
      14, 16, 10, 11, 11, 10, 16, 11, 11, 13, 14, 14, 11, 16, 13, 11, 10, 16, 12, 11, 11, 12, 12, 14, 12,
      13, 14, 12, 12, 13, 19, 15, 16, 14, 18, 13, 12, 16, 13, 16, 13, 13, 13, 16, 14,
    ],
  },
  '27-stealth': {
    key: 'moon-garden.stealth.27.v1',
    chapter: 25,
    actions: [
      6, 14, 10, 8, 15, 7, 9, 8, 8, 10, 12, 4, 15, 19, 9, 5, 8, 11, 13, 10, 12, 12, 12, 8, 14,
      11, 7, 11, 9, 7, 14, 15, 9, 12, 12, 9, 15, 10, 14, 13, 8, 9, 12, 7, 12, 14, 10, 11, 11, 7,
      13, 7, 11, 15, 13, 17, 14, 12, 14, 12, 13, 11, 7, 11, 22, 9, 17, 9, 7, 10, 12, 14, 13, 10, 15,
      9, 8, 17, 9, 17, 17, 15, 11, 18, 14, 18, 14, 18, 12, 22, 13, 21, 11, 17, 17, 11, 16, 24, 19, 9,
      24, 11, 19, 14, 22, 17, 18, 29, 12, 22, 13, 20, 28, 16, 21, 14, 23, 11, 25, 25,
    ],
  },
  '30-code': {
    key: 'gear-post-office-v1',
    chapter: 15,
    actions: [
      2, 4, 6, 7, 6, 7, 9, 8, 8, 10, 12, 9, 14, 12, 10,
      9, 9, 12, 9, 9, 10, 11, 14, 14, 12, 14, 13, 13, 12, 16,
      9, 9, 12, 10, 11, 11, 9, 8, 11, 7, 14, 15, 14, 12, 14,
      14, 17, 19, 13, 15, 18, 18, 14, 12, 17, 16, 16, 14, 14, 15,
      11, 11, 13, 9, 15, 11, 9, 9, 16, 12, 16, 18, 13, 15, 17,
      11, 25, 19, 17, 25, 25, 15, 19, 19, 20, 19, 21, 17, 25, 23,
      16, 21, 18, 18, 18, 17, 20, 17, 16, 14, 16, 21, 18, 23, 22,
      23, 25, 18, 21, 23, 21, 14, 28, 15, 25, 26, 28, 22, 36, 27,
    ],
  },
};

// Original players keep the precise map their walk, route or program was written for.
// Native saves can survive independently of the common HUD, and vice versa.
export function stageOrder(id, campaign, hasAttempts) {
  const course = courses[id];
  if (!course) return undefined;
  if (campaign?.stageOrder === 1 || campaign?.stageOrder === 2) return campaign.stageOrder;
  let native;
  try {
    const value = JSON.parse(localStorage.getItem('portfolio.game.' + id + '.' + course.key));
    native = typeof value === 'string' ? JSON.parse(value) : value;
  } catch {}
  if (native?.stageOrder === 1 || native?.stageOrder === 2) return native.stageOrder;
  if (id === '23-crossword' && (Object.keys(native?.drafts || {}).length || Object.values(native?.solved || {}).some(Boolean))) return 1;
  const progress = native?.trail || ['drafts', 'best', 'solutions'].some((key) =>
    Object.values(native?.[key] || {}).some((v) => typeof v === 'number' ? v > 0 : v?.length > 0)
  );
  return hasAttempts || progress ? 1 : 2;
}

export function chapterLevels(id, levels, version) {
  if (version !== 2) return levels;
  const { chapter, actions } = courses[id];
  const ordered = [];
  for (let i = 0; i < actions.length; i += chapter) {
    const part = actions.slice(i, i + chapter).map((cost, j) => ({ index: i + j, cost }));
    part.sort((a, b) => a.cost - b.cost || a.index - b.index);
    for (const { index } of part) {
      const level = levels[index];
      ordered.push(id === '30-code' ? { ...level, id: ordered.length + 1 } : level);
    }
  }
  return ordered.concat(levels.slice(actions.length));
}
