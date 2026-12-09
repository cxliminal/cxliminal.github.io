import { useEffect, useId, useRef, useState } from 'react';
import type { AnimationMixer, BufferGeometry, Material, Object3D, Texture, WebGLRenderer, WebGLRenderTarget } from 'three';
import './tower.css';

const posterUrl = '/yingce/media/pyramid-blender.webp';
const modelUrl = '/yingce/media/pyramid-studio.glb';
const motionQuery = '(prefers-reduced-motion: reduce)';
const defaultView = { yaw: 0.3, pitch: 0.3, zoom: 1 };
type ViewStatus = 'loading' | 'ready' | 'fallback';
type ViewerControls = { reset: () => void; update: () => void };

function disposeModel(root: Object3D) {
  const geometries = new Set<BufferGeometry>();
  const materials = new Set<Material>();
  const textures = new Set<Texture>();
  root.traverse((node) => {
    if ('geometry' in node) geometries.add(node.geometry as BufferGeometry);
    if (!('material' in node)) return;
    const surface = node.material as Material | Material[];
    (Array.isArray(surface) ? surface : [surface]).forEach((material) => materials.add(material));
  });
  for (const material of materials) {
    for (const value of Object.values(material)) {
      if (value?.isTexture) textures.add(value as Texture);
    }
    material.dispose();
  }
  for (const texture of textures) texture.dispose();
  for (const geometry of geometries) geometry.dispose();
}

export function TowerView() {
  const captionId = useId();
  const [status, setStatus] = useState<ViewStatus>('loading');
  const [active, setActive] = useState(true);
  const [playing, setPlaying] = useState(() => !matchMedia(motionQuery).matches);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<ViewerControls | null>(null);
  const playingRef = useRef(playing);

  useEffect(() => {
    if (!active) return;
    const canvasElement = canvasRef.current;
    const viewportElement = viewportRef.current;
    if (!canvasElement || !viewportElement) return;
    const canvas = canvasElement;
    const viewport = viewportElement;
    const events = new AbortController();
    const motion = matchMedia(motionQuery);
    let renderer: WebGLRenderer | undefined;
    let reflections: WebGLRenderTarget | undefined;
    let model: Object3D | undefined;
    let mixer: AnimationMixer | undefined;
    let resize: ResizeObserver | undefined;
    let visibility: IntersectionObserver | undefined;
    let frame = 0;

    function cleanUp() {
      events.abort();
      cancelAnimationFrame(frame);
      resize?.disconnect();
      visibility?.disconnect();
      controlsRef.current = null;
      if (model) {
        mixer?.stopAllAction();
        mixer?.uncacheRoot(model);
        disposeModel(model);
      }
      reflections?.dispose();
      renderer?.dispose();
      renderer?.forceContextLoss();
    }

    async function mount() {
      try {
        const [THREE, { GLTFLoader }, { RoomEnvironment }] = await Promise.all([
          import('three'),
          import('three/addons/loaders/GLTFLoader.js'),
          import('three/addons/environments/RoomEnvironment.js'),
        ]);
        if (events.signal.aborted) return;
        const surface = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
        renderer = surface;
        surface.setClearColor(0, 0);
        surface.toneMapping = THREE.ACESFilmicToneMapping;
        surface.toneMappingExposure = 0.94;
        surface.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.55));
        const response = await fetch(modelUrl, { signal: events.signal });
        if (!response.ok) throw new Error('无法加载三维模型');
        const data = await response.arrayBuffer();
        const gltf = await new GLTFLoader().parseAsync(data, '/yingce/media/');
        if (events.signal.aborted) {
          disposeModel(gltf.scene);
          return;
        }
        model = gltf.scene;
        const scene = new THREE.Scene();
        const sculpture = new THREE.Group();
        sculpture.add(model);
        const bounds = new THREE.Box3().setFromObject(model, true);
        const size = bounds.getSize(new THREE.Vector3());
        const unit = 8 / Math.max(size.x, size.y, size.z);
        sculpture.scale.setScalar(unit);
        sculpture.position.copy(bounds.getCenter(new THREE.Vector3())).multiplyScalar(-unit);
        scene.add(sculpture);
        scene.updateMatrixWorld(true);

        const studio = new RoomEnvironment();
        const generator = new THREE.PMREMGenerator(surface);
        try {
          reflections = generator.fromScene(studio, 0.04);
          scene.environment = reflections.texture;
          scene.environmentIntensity = 0.63;
        } finally {
          studio.dispose();
          generator.dispose();
        }
        const key = new THREE.DirectionalLight(0xffedcf, 2.1);
        key.position.set(-6, 9, 4.8);
        const rim = new THREE.DirectionalLight(0xcce8fc, 1.02);
        rim.position.set(6, 5, -6);
        scene.add(new THREE.HemisphereLight(0xfff6e8, 0xc7b397, 1.03), key, rim);

        mixer = new THREE.AnimationMixer(model);
        for (const clip of gltf.animations) mixer.clipAction(clip).play();
        const camera = new THREE.OrthographicCamera(-5, 5, 5, -5, 0.1, 80);
        const extent = size.multiplyScalar(unit / 2);
        let view = { ...defaultView };
        let lastTime = 0;
        let visible = true;

        function updateCamera() {
          const aspect = Math.max(viewport.clientWidth, 1) / Math.max(viewport.clientHeight, 1);
          const lateral = Math.abs(Math.cos(view.yaw)) * extent.x + Math.abs(Math.sin(view.yaw)) * extent.z;
          const projectedHeight = Math.cos(view.pitch) * extent.y
            + Math.abs(Math.sin(view.pitch)) * (Math.abs(Math.sin(view.yaw)) * extent.x + Math.abs(Math.cos(view.yaw)) * extent.z);
          const half = Math.max(lateral / aspect, projectedHeight) * 1.08 / view.zoom;
          camera.left = -half * aspect;
          camera.right = half * aspect;
          camera.top = half;
          camera.bottom = -half;
          camera.position.setFromSphericalCoords(22, Math.PI / 2 - view.pitch, view.yaw);
          camera.lookAt(0, 0, 0);
          camera.updateProjectionMatrix();
        }

        function invalidate() {
          if (!frame && visible && !document.hidden && !events.signal.aborted) frame = requestAnimationFrame(render);
        }
        function render(now: number) {
          frame = 0;
          if (playingRef.current) {
            mixer?.update(lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0);
            lastTime = now;
            invalidate();
          } else {
            lastTime = 0;
          }
          surface.render(scene, camera);
        }
        function setView(next: typeof defaultView) {
          view = {
            yaw: next.yaw,
            pitch: THREE.MathUtils.clamp(next.pitch, 0.08, 0.74),
            zoom: THREE.MathUtils.clamp(next.zoom, 0.8, 1.6),
          };
          updateCamera();
          invalidate();
        }
        function fitViewport() {
          surface.setSize(viewport.clientWidth, viewport.clientHeight, false);
          updateCamera();
          invalidate();
        }

        resize = new ResizeObserver(fitViewport);
        resize.observe(viewport);
        visibility = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          invalidate();
        });
        visibility.observe(viewport);
        document.addEventListener('visibilitychange', invalidate, { signal: events.signal });
        motion.addEventListener('change', () => {
          if (motion.matches) {
            playingRef.current = false;
            setPlaying(false);
          }
          invalidate();
        }, { signal: events.signal });

        let drag: { id: number; x: number; y: number; start: typeof defaultView } | null = null;
        canvas.addEventListener('pointerdown', (event) => {
          if (!event.isPrimary || event.button !== 0) return;
          drag = { id: event.pointerId, x: event.clientX, y: event.clientY, start: { ...view } };
          canvas.setPointerCapture(event.pointerId);
        }, { signal: events.signal });
        canvas.addEventListener('pointermove', (event) => {
          if (!drag || event.pointerId !== drag.id) return;
          setView({
            ...drag.start,
            yaw: drag.start.yaw - (event.clientX - drag.x) * 0.009,
            pitch: drag.start.pitch + (event.clientY - drag.y) * 0.004,
          });
        }, { signal: events.signal });
        canvas.addEventListener('lostpointercapture', () => { drag = null; }, { signal: events.signal });
        canvas.addEventListener('keydown', (event) => {
          const next = { ...view };
          switch (event.key) {
            case 'ArrowLeft': next.yaw -= 0.14; break;
            case 'ArrowRight': next.yaw += 0.14; break;
            case 'ArrowUp': next.pitch += 0.08; break;
            case 'ArrowDown': next.pitch -= 0.08; break;
            case '+':
            case '=': next.zoom += 0.12; break;
            case '-': next.zoom -= 0.12; break;
            case 'Home': Object.assign(next, defaultView); break;
            default: return;
          }
          event.preventDefault();
          setView(next);
        }, { signal: events.signal });
        canvas.addEventListener('webglcontextlost', (event) => {
          event.preventDefault();
          if (document.activeElement === canvas) viewport.focus({ preventScroll: true });
          setStatus('fallback');
          setActive(false);
        }, { signal: events.signal });

        controlsRef.current = { reset: () => setView(defaultView), update: invalidate };
        fitViewport();
        surface.render(scene, camera);
        setStatus('ready');
      } catch {
        if (!events.signal.aborted) {
          setStatus('fallback');
          setActive(false);
        }
      }
    }
    void mount();
    return cleanUp;
  }, [active]);

  function retryView() {
    viewportRef.current?.focus({ preventScroll: true });
    const animate = !matchMedia(motionQuery).matches;
    playingRef.current = animate;
    setPlaying(animate);
    setStatus('loading');
    setActive(true);
  }

  function togglePlaying() {
    const next = !playingRef.current;
    playingRef.current = next;
    setPlaying(next);
    controlsRef.current?.update();
  }

  return (
    <figure className="yingce-tower" data-view={status} aria-labelledby={captionId}>
      <div className="yingce-tower-viewport" ref={viewportRef} tabIndex={-1} aria-busy={status === 'loading'}>
        <img
          className="yingce-tower-poster"
          src={posterUrl}
          alt="赢策电商增量引擎的浅色石殿"
          width={1392}
          height={1053}
          fetchPriority="high"
          aria-hidden={status === 'ready'}
        />
        {active && (
          <canvas
            className="yingce-tower-canvas"
            ref={canvasRef}
            tabIndex={status === 'ready' ? 0 : -1}
            role="img"
            aria-label="星台石殿三维模型。用方向键旋转，正负键缩放，Home 键复位。"
            aria-hidden={status !== 'ready'}
          />
        )}
      </div>
      <figcaption className="yingce-tower-caption">
        <div className="yingce-tower-copy">
          <strong id={captionId}>电商增量引擎</strong>
          {status === 'loading' && <span role="status">三维模型加载中</span>}
          {status === 'ready' && <span>拖动或按方向键旋转</span>}
          {status === 'fallback' && <span role="status">三维暂不可用，可查看静态渲染图。</span>}
        </div>
        <div className="yingce-tower-controls">
          {status === 'ready' && (
            <>
              <button type="button" className="yingce-tower-motion" onClick={togglePlaying}>
                {playing ? '暂停动效' : '播放动效'}
              </button>
              <button type="button" onClick={() => controlsRef.current?.reset()}>复位</button>
            </>
          )}
          {status === 'fallback' && <button type="button" onClick={retryView}>重试加载</button>}
        </div>
      </figcaption>
    </figure>
  );
}
