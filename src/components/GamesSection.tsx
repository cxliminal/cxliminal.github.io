import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, Gamepad2, History, Play, X } from 'lucide-react';
import { getCampaignSummary, getPlayRecord, isGameHistoryChange, savePlayRecord, type CampaignSummary, type PlayRecord } from '../utils/gameHistory';

interface Game {
  id: string;
  title: string;
  description: string;
  category: string;
  cover?: string;
  playUrl?: string;
  campaignLevels?: number;
}

const PACKING_GAME: Game = {
  id: '01-packing',
  title: '最后一件装得下吗？',
  description: '旋转并拖动形状各异的货物，把车厢装满。120 关可按章节任选，布局和取货规则逐步升级。',
  category: '益智',
  cover: '/media/games/last-piece-packing.jpg',
  playUrl: '/games/01-packing/index.html',
  campaignLevels: 120,
};

const INITIAL_CARD_COUNT = 8;
const DATE_FORMAT = new Intl.DateTimeFormat('zh-CN', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

function readHistory(games: Game[]): Record<string, PlayRecord> {
  const history: Record<string, PlayRecord> = {};
  for (const game of games) {
    const record = getPlayRecord(game.id);
    if (record) history[game.id] = record;
  }
  return history;
}

function readCampaigns(games: Game[]): Record<string, CampaignSummary> {
  const campaigns: Record<string, CampaignSummary> = {};
  for (const game of games) {
    const summary = getCampaignSummary(game.id);
    if (summary) campaigns[game.id] = summary;
  }
  return campaigns;
}

function GamePlayer({ game, onClose }: { game: Game; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const playUrl = game.playUrl ?? `/games/${game.id}/index.html`;

  useEffect(() => {
    dialogRef.current?.showModal();
    closeRef.current?.focus();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="game-player-title"
      onClose={onClose}
      className="portfolio-game-dialog fixed inset-0 m-auto h-dvh max-h-none w-full max-w-none overflow-hidden bg-[#0A0D20] p-0 text-white shadow-2xl backdrop:bg-[#03040C]/85 sm:h-[min(94dvh,860px)] sm:max-w-[34rem] sm:rounded-2xl sm:border sm:border-white/15"
    >
      <div className="flex h-full min-h-0 flex-col">
        <header className="flex min-h-14 shrink-0 items-center justify-between gap-3 border-b border-white/10 px-3 pb-1.5 pt-[max(0.375rem,env(safe-area-inset-top))] sm:px-4">
          <h2 id="game-player-title" className="min-w-0 text-sm font-semibold sm:text-base">
            {game.title}
          </h2>
          <div className="flex shrink-0 items-center gap-1">
            <a
              href={playUrl}
              target="_blank"
              rel="noopener"
              aria-label="在新标签页打开游戏"
              title="在新标签页打开游戏"
              className="grid size-11 place-items-center rounded-lg text-zinc-300 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-cyan-300"
            >
              <ArrowUpRight className="size-[18px]" aria-hidden="true" />
            </a>
            <button
              ref={closeRef}
              type="button"
              aria-label="关闭游戏"
              onClick={() => dialogRef.current?.close()}
              className="grid size-11 cursor-pointer place-items-center rounded-lg text-zinc-200 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-cyan-300"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
        </header>
        <iframe
          title={game.title}
          src={playUrl}
          allow="autoplay"
          className="block min-h-0 w-full flex-1 border-0"
        />
      </div>
    </dialog>
  );
}

function GameCard({
  game,
  record,
  campaign,
  onPlay,
}: {
  game: Game;
  record?: PlayRecord;
  campaign?: CampaignSummary;
  onPlay: (game: Game) => void;
}) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#0E1329]/90 transition-colors hover:border-cyan-300/45">
      <div className="relative aspect-[16/10] overflow-hidden border-b border-white/10 bg-[#151C37]">
        {game.cover ? (
          <img
            src={game.cover}
            alt=""
            loading="lazy"
            decoding="async"
            className="size-full object-cover object-center"
          />
        ) : (
          <div className="grid h-full place-items-center text-cyan-200/65">
            <Gamepad2 className="size-12" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-start p-3 sm:p-4">
        <p className="text-xs font-medium text-cyan-200">{game.category}</p>
        <h3 className="mt-1 text-sm sm:text-base font-semibold text-white">{game.title}</h3>
        <p className="mt-2 flex-1 text-[13px] leading-relaxed text-zinc-300 sm:text-sm">{game.description}</p>
        {game.campaignLevels && (
          <div className="mt-3 w-full text-xs font-medium tabular-nums text-cyan-100">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <span>{campaign ? (campaign.completed === game.campaignLevels ? '主线全通' : '已通关') : '主线'}</span>
              <span>{campaign ? `${campaign.completed} / ` : ''}{game.campaignLevels} 关</span>
            </div>
            {campaign && (
              <progress
                className="mt-2 block h-1 w-full overflow-hidden rounded bg-white/10 accent-cyan-300 [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:bg-cyan-300"
                aria-label={game.title + '通关进度'}
                value={campaign.completed}
                max={game.campaignLevels}
              />
            )}
          </div>
        )}
        {record && (
          <p className="mt-3 text-xs leading-relaxed text-zinc-400">
            上次玩于 <time dateTime={new Date(record.lastPlayedAt).toISOString()}>{DATE_FORMAT.format(record.lastPlayedAt)}</time>
            {' · '}玩过 {record.plays} 次
          </p>
        )}
        <button
          type="button"
          onClick={() => onPlay(game)}
          aria-label={`${record || campaign ? '继续玩' : '开始玩'}${game.title}${campaign ? ' · 第 ' + campaign.currentLevel + ' 关' : ''}`}
          className="mt-4 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-cyan-100 px-1.5 text-[13px] sm:text-sm font-semibold text-[#0B1224] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
        >
          <Play className="size-4" aria-hidden="true" />
          {campaign ? `第 ${campaign.currentLevel} 关` : record ? '继续玩' : '开始玩'}
        </button>
      </div>
    </article>
  );
}

export function GamesSection({
  hidden,
  projectQuery,
  onCatalogSettled,
}: {
  hidden: boolean;
  projectQuery: string;
  onCatalogSettled: () => void;
}) {
  const [games, setGames] = useState([PACKING_GAME]);
  const [history, setHistory] = useState(() => readHistory([PACKING_GAME]));
  const [campaigns, setCampaigns] = useState(() => readCampaigns([PACKING_GAME]));
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [recentOnly, setRecentOnly] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const unsaved = useRef<Record<string, PlayRecord>>({});
  const [storageUnavailable, setStorageUnavailable] = useState(false);
  const [catalogStatus, setCatalogStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');

  useEffect(() => {
    const controller = new AbortController();
    async function loadCatalog() {
      try {
        const response = await fetch('/games/catalog.json', { signal: controller.signal });
        if (!response.ok) throw new Error('Could not load game catalog');
        const catalog: Game[] = await response.json();
        setGames([PACKING_GAME, ...catalog.map((game) => ({ ...game, campaignLevels: game.campaignLevels ?? 120 }))]);
        setCatalogStatus('ready');
      } catch {
        if (!controller.signal.aborted) setCatalogStatus('unavailable');
      }
    }
    void loadCatalog();
    return () => controller.abort();
  }, []);

  useLayoutEffect(() => {
    if (catalogStatus !== 'loading') onCatalogSettled();
  }, [catalogStatus, onCatalogSettled]);

  useEffect(() => {
    setHistory((previous) => ({ ...previous, ...readHistory(games) }));
    setCampaigns((previous) => ({ ...previous, ...readCampaigns(games) }));
    function refreshHistory(event: StorageEvent) {
      if (isGameHistoryChange(event)) {
        setHistory({ ...readHistory(games), ...unsaved.current });
        setCampaigns(readCampaigns(games));
      }
    }
    window.addEventListener('storage', refreshHistory);
    return () => window.removeEventListener('storage', refreshHistory);
  }, [games]);

  function play(game: Game) {
    const previous = unsaved.current[game.id] ?? getPlayRecord(game.id) ?? history[game.id];
    const record = { plays: (previous?.plays ?? 0) + 1, lastPlayedAt: Date.now() };
    if (savePlayRecord(game.id, record)) delete unsaved.current[game.id];
    else unsaved.current[game.id] = record;
    setStorageUnavailable(Object.keys(unsaved.current).length > 0);
    setHistory((current) => ({ ...current, [game.id]: record }));
    setSelectedGame(game);
  }

  const categories = [...new Set(games.map((game) => game.category))];
  const normalizedQuery = query.trim().toLowerCase();
  const normalizedProjectQuery = projectQuery.trim().toLowerCase();
  const filteredGames = games.filter((game) => {
    const searchable = `小游戏 ${game.title} ${game.description} ${game.category}`.toLowerCase();
    return (!category || game.category === category) &&
      (!recentOnly || history[game.id]) &&
      searchable.includes(normalizedQuery) &&
      searchable.includes(normalizedProjectQuery);
  });
  if (recentOnly) {
    filteredGames.sort((a, b) => history[b.id].lastPlayedAt - history[a.id].lastPlayedAt);
  }
  const lastGame = !recentOnly && !normalizedQuery && !normalizedProjectQuery && !category
    ? games.filter(game => history[game.id]).sort((a,b) => history[b.id].lastPlayedAt - history[a.id].lastPlayedAt)[0]
    : undefined;
  const visibleGames = showAll ? filteredGames : filteredGames.slice(0, INITIAL_CARD_COUNT);

  return (
    <section id="games" hidden={hidden} aria-labelledby="games-heading" className="mt-12 scroll-mt-20 border-y border-white/10 bg-[#090D20]/65">
      <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <h2 id="games-heading" className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
              小游戏
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
              {catalogStatus === 'ready' ? `${games.length} 款小游戏，每款 120 关。任选一关开始，进度保存在当前浏览器。` : '任选一关开始，进度保存在当前浏览器。'}
            </p>
          </div>
          <button
            type="button"
            aria-pressed={recentOnly}
            onClick={() => setRecentOnly((active) => !active)}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 text-sm font-medium text-zinc-100 hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-cyan-300 aria-pressed:border-cyan-300/60 aria-pressed:bg-cyan-300/15 aria-pressed:text-cyan-100"
          >
            <History className="size-4" aria-hidden="true" />
            最近玩过
          </button>
        </div>

        {lastGame && (
          <button
            type="button"
            onClick={() => play(lastGame)}
            className="mt-5 flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-xl border border-cyan-300/25 bg-cyan-300/5 p-2.5 text-left hover:bg-cyan-300/10 focus-visible:outline-2 focus-visible:outline-cyan-300 sm:w-auto sm:min-w-80"
          >
            {lastGame.cover && <img alt="" src={lastGame.cover} className="h-11 w-16 rounded-md object-cover" />}
            <span className="flex-1">
              <span className="block text-xs text-cyan-200">
                继续上次的游戏{campaigns[lastGame.id] && ` · 第 ${campaigns[lastGame.id].currentLevel} 关`}
              </span>
              <span className="mt-0.5 block text-sm font-semibold text-white">{lastGame.title}</span>
            </span>
            <Play className="mr-2 size-4 text-cyan-100" aria-hidden="true" />
          </button>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <input
            type="search"
            aria-label="搜索小游戏"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索小游戏"
            className="min-h-11 min-w-0 flex-1 rounded-xl border border-white/15 bg-white/5 px-3 text-sm text-white placeholder:text-zinc-400 focus:border-cyan-300 focus:outline-none sm:max-w-xs"
          />
          <select
            aria-label="游戏类型"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="min-h-11 max-w-40 rounded-xl border border-white/15 bg-[#10162B] px-3 text-sm text-white focus:border-cyan-300 focus:outline-none"
          >
            <option value="">全部类型</option>
            {categories.map((name) => <option key={name}>{name}</option>)}
          </select>
          <p aria-live="polite" className="basis-full text-sm text-zinc-400 sm:basis-auto">
            {filteredGames.length} 款游戏
          </p>
        </div>

        {catalogStatus === 'loading' && <p role="status" className="mt-4 text-sm text-zinc-400">正在加载小游戏…</p>}
        {catalogStatus === 'unavailable' && <p role="status" className="mt-4 text-sm text-amber-200">游戏清单暂时无法加载，可以刷新后重试。</p>}
        {storageUnavailable && <p role="status" className="mt-4 text-sm text-amber-200">当前浏览器无法保存记录，刷新后本次记录会丢失。</p>}

        {visibleGames.length ? (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {visibleGames.map((game) => (
              <GameCard key={game.id} game={game} record={history[game.id]} campaign={campaigns[game.id]} onPlay={play} />
            ))}
          </div>
        ) : (
          <p className="mt-6 rounded-xl border border-white/10 px-4 py-6 text-sm text-zinc-300">
            {recentOnly && !Object.keys(history).length ? '开始玩一款游戏后，记录会出现在这里。' : '没有符合条件的小游戏。'}
          </p>
        )}

        {filteredGames.length > INITIAL_CARD_COUNT && (
          <div className="mt-6 text-center">
            <button
              type="button"
              aria-expanded={showAll}
              onClick={() => setShowAll((expanded) => !expanded)}
              className="min-h-11 cursor-pointer rounded-xl border border-white/15 px-5 text-sm font-semibold text-cyan-100 hover:border-cyan-300/60 hover:bg-cyan-300/10 focus-visible:outline-2 focus-visible:outline-cyan-300"
            >
              {showAll ? '收起小游戏' : `显示全部 ${filteredGames.length} 款小游戏`}
            </button>
          </div>
        )}
      </div>
      {selectedGame && (
        <GamePlayer
          game={selectedGame}
          onClose={() => {
            setSelectedGame(null);
            setHistory({ ...readHistory(games), ...unsaved.current });
            setCampaigns(readCampaigns(games));
          }}
        />
      )}
    </section>
  );
}
