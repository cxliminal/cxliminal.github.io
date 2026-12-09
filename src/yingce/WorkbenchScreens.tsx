import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react';
import './screens.css';

const SCREENS = [
  {
    id: 'home',
    title: '工作台首页',
    description: '从同一个入口进入专家工作室、对话与产物。',
  },
  {
    id: 'team',
    title: '专家团页',
    description: '浏览赢分析、赢制作、赢投放、赢直播四个专家团及各自分工。',
  },
  {
    id: 'expert',
    title: '专家详情页',
    description: '查看赢制作的工作范围，以及可以接手不同任务的员工。',
  },
  {
    id: 'employee',
    title: '员工详情页',
    description: '查看商品口播混剪师需要的商品资料、交付要求和提问入口。',
  },
  {
    id: 'chat',
    title: 'AI 对话页',
    description: '查看赢分析如何围绕一款演示商品回答素材表现问题。',
  },
  {
    id: 'skills',
    title: '技能库',
    description: '筛选经营分析技能，查看商品盘点、趋势分析和素材排行。',
  },
  {
    id: 'library',
    title: '资料库',
    description: '按来源、类型和标签查找可以在对话中引用的资料。',
  },
  {
    id: 'reports',
    title: '报告库',
    description: '回看工作台生成的演示分析报告，并查看导出入口。',
  },
  {
    id: 'login',
    title: '登录页',
    description: '赢策工作台的项目入口和登录界面。',
  },
] as const;

function screenImage(id: (typeof SCREENS)[number]['id']) {
  return `/yingce/screens/${id}.webp`;
}

export function WorkbenchScreens() {
  const [current, setCurrent] = useState(0);
  const [open, setOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const page = SCREENS[current];

  useEffect(() => {
    if (open) {
      dialog.current?.showModal();
      closeButton.current?.focus();
    }
  }, [open]);

  function move(delta: number) {
    setCurrent((index) => (index + delta + SCREENS.length) % SCREENS.length);
  }

  function handleDialogKey(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  }

  return (
    <section className="yc-shell yc-screens" id="screenshots" aria-labelledby="yc-screens-heading">
      <div className="yc-section-head">
        <div>
          <h2 id="yc-screens-heading">工作台截图</h2>
          <p>从进入工作台到调用员工，查看赢策各页面的实际界面。</p>
        </div>
        <span className="yc-sample-label">界面使用演示资料</span>
      </div>

      <div className="yc-screen-gallery">
        <figure className="yc-screen-preview">
          <button
            className="yc-screen-enlarge"
            type="button"
            aria-label={`放大查看${page.title}`}
            onClick={() => setOpen(true)}
          >
            <img
              className="yc-screen-image"
              src={screenImage(page.id)}
              alt={`赢策${page.title}实际界面`}
              width={1440}
              height={900}
              loading="lazy"
              decoding="async"
            />
            <span className="yc-screen-zoom-label"><Maximize2 size={16} aria-hidden="true" /> 查看大图</span>
          </button>
          <figcaption className="yc-screen-description" aria-live="polite">
            <h3>{page.title}</h3>
            <p>{page.description}</p>
          </figcaption>
        </figure>

        <div className="yc-screen-index" role="group" aria-label="选择工作台页面">
          {SCREENS.map((item, index) => (
            <button
              type="button"
              key={item.id}
              aria-pressed={current === index}
              onClick={() => setCurrent(index)}
            >
              <img src={screenImage(item.id)} alt="" width={1440} height={900} loading="lazy" decoding="async" />
              <span>{item.title}</span>
            </button>
          ))}
        </div>
      </div>

      <dialog
        className="yc-screen-dialog"
        ref={dialog}
        aria-labelledby="yc-screen-dialog-title"
        onClose={() => {
          setOpen(false);
          setZoomed(false);
        }}
        onKeyDown={handleDialogKey}
      >
        {open && (
          <div className="yc-screen-dialog-content">
            <header className="yc-screen-dialog-toolbar">
              <div>
                <h3 id="yc-screen-dialog-title">{page.title}</h3>
                <span aria-live="polite">{current + 1} / {SCREENS.length}</span>
              </div>
              <div className="yc-screen-dialog-controls">
                <button type="button" aria-label={zoomed ? '适应窗口' : '原始尺寸'} onClick={() => setZoomed((value) => !value)}>
                  {zoomed ? <ZoomOut size={19} aria-hidden="true" /> : <ZoomIn size={19} aria-hidden="true" />}
                </button>
                <button type="button" aria-label="上一张截图" onClick={() => move(-1)}><ChevronLeft size={19} aria-hidden="true" /></button>
                <button type="button" aria-label="下一张截图" onClick={() => move(1)}><ChevronRight size={19} aria-hidden="true" /></button>
                <button type="button" aria-label="关闭大图" ref={closeButton} onClick={() => dialog.current?.close()}><X size={19} aria-hidden="true" /></button>
              </div>
            </header>
            <div className={zoomed ? 'yc-screen-dialog-view yc-screen-dialog-zoomed' : 'yc-screen-dialog-view'}>
              <img src={screenImage(page.id)} alt={`赢策${page.title}的放大截图`} />
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
