import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { Activity, ArrowDown, ArrowLeft, ArrowUpRight, ChartNoAxesCombined, Clapperboard, Radio } from 'lucide-react';
import { TowerView } from './TowerView';
import { WorkbenchScreens } from './WorkbenchScreens';
import { MEDIA_RESULTS, TEAMS } from './samples';
import './showcase.css';

const SHOWCASE_VIDEO = '/yingce/media/yingce-portfolio.mp4';

const ICONS = {
  analysis: ChartNoAxesCombined,
  production: Clapperboard,
  media: Activity,
  live: Radio,
};
const CURRENCY = new Intl.NumberFormat('zh-CN', {
  style: 'currency',
  currency: 'CNY',
  maximumFractionDigits: 0,
});

type Team = (typeof TEAMS)[number];
type WorkStep = Team['steps'][number];

function MediaResults() {
  const [sortBy, setSortBy] = useState<'gmv' | 'roi'>('gmv');
  const totals = MEDIA_RESULTS.reduce(
    (total, item) => ({
      spend: total.spend + item.spend,
      gmv: total.gmv + item.gmv,
      orders: total.orders + item.orders,
    }),
    { spend: 0, gmv: 0, orders: 0 },
  );
  const rows = [...MEDIA_RESULTS].sort((a, b) => (
    sortBy === 'gmv' ? b.gmv - a.gmv : b.gmv / b.spend - a.gmv / a.spend
  ));
  const maximum = Math.max(...rows.map((row) => sortBy === 'gmv' ? row.gmv : row.gmv / row.spend));

  return (
    <div className="yc-media-results">
      <div className="yc-sort" aria-label="素材排序指标" role="group">
        <button type="button" aria-pressed={sortBy === 'gmv'} onClick={() => setSortBy('gmv')}>按归因成交</button>
        <button type="button" aria-pressed={sortBy === 'roi'} onClick={() => setSortBy('roi')}>按 ROI</button>
      </div>
      <ol className="yc-bars" aria-label={sortBy === 'gmv' ? '按归因成交排名' : '按 ROI 排名'}>
        {rows.map((row) => (
          <li key={row.label}>
            <div><span>{row.label}</span><strong>{sortBy === 'gmv' ? CURRENCY.format(row.gmv) : (row.gmv / row.spend).toFixed(2)}</strong></div>
            <span className="yc-bar-track" aria-hidden="true">
              <span style={{ width: `${(sortBy === 'gmv' ? row.gmv : row.gmv / row.spend) / maximum * 100}%` }} />
            </span>
          </li>
        ))}
      </ol>
      <dl className="yc-totals">
        <div><dt>总消耗</dt><dd>{CURRENCY.format(totals.spend)}</dd></div>
        <div><dt>支付订单</dt><dd>{totals.orders.toLocaleString('zh-CN')}</dd></div>
        <div><dt>整体 ROI</dt><dd>{(totals.gmv / totals.spend).toFixed(2)}</dd></div>
      </dl>
      <p className="yc-sample-note">整体 ROI 按总归因成交除以总消耗计算。</p>
    </div>
  );
}

function WorkSteps({ steps }: { steps: readonly WorkStep[] }) {
  const [activeStep, setActiveStep] = useState(0);
  const current = steps[activeStep];

  return (
    <>
      <div className="yc-steps" role="group" aria-label="选择片段">
        {steps.map((step, index) => (
          <button
            type="button"
            key={step.label}
            aria-pressed={index === activeStep}
            onClick={() => setActiveStep(index)}
          >
            <span>{step.time}</span>
            <strong>{step.label}</strong>
          </button>
        ))}
      </div>
      <div className="yc-step-detail" aria-live="polite">
        <span>{current.time}</span>
        <h4>{current.title}</h4>
        <p>{current.text}</p>
      </div>
    </>
  );
}

function WorkShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const team = TEAMS[activeIndex];

  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const lastIndex = TEAMS.length - 1;
    let nextIndex: number;
    switch (event.key) {
      case 'ArrowRight': nextIndex = index === lastIndex ? 0 : index + 1; break;
      case 'ArrowLeft': nextIndex = index === 0 ? lastIndex : index - 1; break;
      case 'Home': nextIndex = 0; break;
      case 'End': nextIndex = lastIndex; break;
      default: return;
    }
    event.preventDefault();
    setActiveIndex(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <section className="yc-shell yc-works" id="works" aria-labelledby="works-heading">
      <div className="yc-section-head">
        <div>
          <h2 id="works-heading">四个团队，四种交付物</h2>
          <p>以一款通勤随行杯为例，看各团队如何接手同一个内容任务。</p>
        </div>
        <span className="yc-sample-label">演示样本</span>
      </div>
      <div className="yc-tabs" role="tablist" aria-label="赢策作品">
        {TEAMS.map((item, index) => {
          const Icon = ICONS[item.id];
          return (
            <button
              type="button"
              role="tab"
              key={item.id}
              id={`yc-tab-${item.id}`}
              aria-controls="yc-work-panel"
              aria-selected={activeIndex === index}
              tabIndex={activeIndex === index ? 0 : -1}
              ref={(element) => { tabRefs.current[index] = element; }}
              onClick={() => setActiveIndex(index)}
              onKeyDown={(event) => navigateTabs(event, index)}
            >
              <Icon size={19} aria-hidden="true" />
              {item.name}
            </button>
          );
        })}
      </div>
      <div id="yc-work-panel" role="tabpanel" aria-labelledby={`yc-tab-${team.id}`} tabIndex={0}>
        <article className={`yc-work-card yc-work-${team.id}`} key={team.id}>
          <div className="yc-context">
            <img
              src={team.image}
              alt={team.imageAlt}
              loading="lazy"
              decoding="async"
            />
            <div>
              <h3>{team.title}</h3>
              <p>{team.description}</p>
            </div>
          </div>
          <div className="yc-output">
            <div className="yc-output-head">
              <h3>{team.deliverable}</h3>
              <span>通勤随行杯</span>
            </div>
            {team.id === 'media'
              ? <MediaResults />
              : <WorkSteps steps={team.steps} />}
          </div>
        </article>
      </div>
    </section>
  );
}

function YingceShowcase() {
  useEffect(() => {
    const sectionId = window.location.hash.slice(1);
    if (sectionId) document.getElementById(sectionId)?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }, []);

  return (
    <>
      <a className="yc-skip" href="#showcase-content">跳到主要内容</a>
      <header className="yc-header">
        <div className="yc-shell yc-header-inner">
          <a className="yc-back" href="/#projects"><ArrowLeft size={17} aria-hidden="true" /> 作品集</a>
          <nav className="yc-header-links" aria-label="赢策专题导航">
            <a className="yc-header-work" href="#video">项目视频</a>
            <a className="yc-header-work" href="#screenshots">页面截图</a>
            <a className="yc-header-work" href="#works">交互样例 <ArrowUpRight size={17} aria-hidden="true" /></a>
          </nav>
        </div>
      </header>
      <main id="showcase-content">
        <section className="yc-hero yc-shell" aria-labelledby="yc-title">
          <div className="yc-hero-copy">
            <p className="yc-hero-kicker">电商增长工作台</p>
            <h1 id="yc-title">赢策</h1>
            <p className="yc-hero-description">
              从找到一条有效的素材证据，到做成新版本，再回看投放和直播的表现。
            </p>
            <a className="yc-primary" href="#video">观看项目视频 <ArrowDown size={18} aria-hidden="true" /></a>
          </div>
          <TowerView />
        </section>
        <section className="yc-shell yc-video" id="video" aria-labelledby="video-heading">
          <div className="yc-section-head">
            <div>
              <h2 id="video-heading">项目视频</h2>
              <p>用一款通勤随行杯串起四个业务模块，也讲讲我在工作台与交互展示上的工作。</p>
            </div>
            <span className="yc-video-duration">2 分 09 秒</span>
          </div>
          <video
            className="yc-video-player"
            width={1920}
            height={1080}
            controls
            playsInline
            preload="none"
            poster="/yingce/media/yingce-portfolio-cover.webp"
            aria-label="赢策电商增长工作台项目展示视频"
            aria-describedby="video-heading"
          >
            <source src={SHOWCASE_VIDEO} type="video/mp4" />
            <a href={SHOWCASE_VIDEO}>打开项目视频 MP4</a>
          </video>
        </section>
        <WorkbenchScreens />
        <WorkShowcase />
      </main>
      <footer className="yc-footer">
        <div className="yc-shell">
          <a className="yc-back" href="/#projects"><ArrowLeft size={17} aria-hidden="true" /> 返回精选作品</a>
          <span>林屿 · 个人作品集</span>
        </div>
      </footer>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<YingceShowcase />);
