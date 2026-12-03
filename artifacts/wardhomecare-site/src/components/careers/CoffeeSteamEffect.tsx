import { useEffect, useRef, type RefObject } from 'react';

export type SteamAnchor = {
  /** Rim center, as a fraction of the source image. */
  x: number;
  y: number;
  /** Cup opening width, as a fraction of the source image width. */
  width: number;
};

export type SteamSource = {
  imageRef: RefObject<HTMLImageElement | null>;
  anchor: SteamAnchor;
  minWidth: number;
  maxWidth: number;
};

type Ribbon = {
  phase: number;
  speed: number;
  freq: number;
  amp: number;
  offset: number;
  weight: number;
  alpha: number;
};

const RIBBONS: Ribbon[] = [
  { phase: 0.15, speed: 0.85, freq: 0.95, amp: 0.2, offset: -0.08, weight: 1.2, alpha: 0.82 },
  { phase: 2.4, speed: 0.62, freq: 1.15, amp: 0.26, offset: 0.08, weight: 1, alpha: 0.66 },
  { phase: 4.2, speed: 1.05, freq: 0.75, amp: 0.14, offset: 0, weight: 0.8, alpha: 0.5 },
];

function hash(ix: number, iy: number) {
  const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function fade(t: number) {
  return t * t * (3 - 2 * t);
}

function noise2(x: number, y: number) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const sx = fade(fx);
  const sy = fade(fy);
  const n00 = hash(x0, y0);
  const n10 = hash(x0 + 1, y0);
  const n01 = hash(x0, y0 + 1);
  const n11 = hash(x0 + 1, y0 + 1);
  return n00 * (1 - sx) * (1 - sy) + n10 * sx * (1 - sy) + n01 * (1 - sx) * sy + n11 * sx * sy;
}

function parsePositionPart(part: string) {
  if (part === 'left' || part === 'top') return 0;
  if (part === 'center') return 0.5;
  if (part === 'right' || part === 'bottom') return 1;
  if (part.endsWith('%')) return Number.parseFloat(part) / 100;
  return 0.5;
}

function objectPosition(img: HTMLImageElement) {
  const [x = '50%', y = '50%'] = getComputedStyle(img).objectPosition.trim().split(/\s+/);
  return [parsePositionPart(x), parsePositionPart(y)] as const;
}

function pixelRatio(viewport: number) {
  const dpr = window.devicePixelRatio || 1;
  if (viewport < 768) return 1;
  if (viewport < 1024) return Math.min(1.5, dpr);
  return Math.min(2, dpr);
}

function makeVapor() {
  const size = 160;
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const ctx = sprite.getContext('2d');
  if (!ctx) return sprite;
  const glow = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  glow.addColorStop(0, 'rgba(238, 244, 247, 0.7)');
  glow.addColorStop(0.28, 'rgba(220, 230, 236, 0.55)');
  glow.addColorStop(0.62, 'rgba(200, 212, 220, 0.16)');
  glow.addColorStop(1, 'rgba(200, 212, 220, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);
  return sprite;
}

function ribbonPoint(ribbon: Ribbon, t: number, width: number, height: number, time: number) {
  const sway = Math.sin(t * ribbon.freq * Math.PI * 2 - time * ribbon.speed + ribbon.phase);
  const curl = Math.sin(t * ribbon.freq * Math.PI * 3.2 - time * ribbon.speed * 0.65 + ribbon.phase * 1.3);
  const spread = 0.2 + t * 0.8;
  const drift = noise2(ribbon.phase, time * 0.12 + t * 1.2) - 0.5;
  const x = width * (0.5 + ribbon.offset) + (sway * 0.8 + curl * 0.2 + drift * 0.25) * ribbon.amp * width * spread;
  const y = height * (0.9 - t * 0.86);
  return [x, y] as const;
}

function drawRibbon(
  ctx: CanvasRenderingContext2D,
  sprite: HTMLCanvasElement,
  ribbon: Ribbon,
  width: number,
  height: number,
  time: number,
) {
  const steps = width < 120 ? 36 : 52;
  let previousX = width * 0.5;
  let previousY = height;
  for (let step = 0; step <= steps; step += 1) {
    const t = step / steps;
    const [x, y] = ribbonPoint(ribbon, t, width, height, time);
    const angle = Math.atan2(y - previousY, x - previousX);
    const thickness = width * (0.42 + t * 0.2) * ribbon.weight;
    const body = Math.pow(1 - t, 0.35);
    const lift = Math.min(1, 0.7 + t * 1.6);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + Math.PI / 2);
    ctx.globalAlpha = Math.max(0, Math.min(0.9, ribbon.alpha * body * lift));
    ctx.drawImage(sprite, -thickness / 2, -thickness * 0.85, thickness, thickness * 1.15);
    ctx.restore();
    previousX = x;
    previousY = y;
  }
}

export function CoffeeSteamEffect({ sources }: { sources: SteamSource[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduce = reduceQuery.matches;
    const clearCanvas = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    const onReduce = () => {
      reduce = reduceQuery.matches;
      if (reduce) {
        stop();
        clearCanvas();
        canvas.style.visibility = 'hidden';
      } else {
        layout();
        start();
      }
    };
    reduceQuery.addEventListener('change', onReduce);

    const vapor = makeVapor();
    let frame = 0;
    let running = false;
    let onScreen = true;
    let pageVisible = document.visibilityState === 'visible';
    let cssWidth = 0;
    let cssHeight = 0;

    const activeSource = () => {
      const viewport = window.innerWidth;
      return sources.find((source) => {
        const img = source.imageRef.current;
        return (
          viewport >= source.minWidth &&
          viewport <= source.maxWidth &&
          !!img &&
          img.clientWidth > 0 &&
          img.naturalWidth > 0
        );
      });
    };

    const layout = () => {
      const source = activeSource();
      const parent = canvas.parentElement;
      if (!source || !parent) {
        canvas.style.visibility = 'hidden';
        return false;
      }
      const img = source.imageRef.current;
      if (!img) return false;
      const parentRect = parent.getBoundingClientRect();
      const imgRect = img.getBoundingClientRect();
      const cw = img.clientWidth;
      const ch = img.clientHeight;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const [posX, posY] = objectPosition(img);
      const scale = Math.max(cw / iw, ch / ih);
      const renderedW = iw * scale;
      const renderedH = ih * scale;
      const offsetX = (cw - renderedW) * posX;
      const offsetY = (ch - renderedH) * posY;
      const originX = imgRect.left - parentRect.left;
      const originY = imgRect.top - parentRect.top;
      const rimX = originX + offsetX + source.anchor.x * renderedW;
      const rimY = originY + offsetY + source.anchor.y * renderedH;
      const cup = source.anchor.width * renderedW;
      const rimViewX = parentRect.left + rimX;
      const rimViewY = parentRect.top + rimY;
      const rimOnScreen = rimViewX > 12 && rimViewX < window.innerWidth - 12 && rimViewY > -40 && rimViewY < window.innerHeight + 40;
      if (!rimOnScreen || rimX < -cup || rimX > cw + cup || rimY < -cup || rimY > ch + cup) {
        canvas.style.visibility = 'hidden';
        return false;
      }

      const dpr = pixelRatio(window.innerWidth);
      const nextW = Math.max(88, cup * 1.15);
      const nextH = Math.max(170, cup * 2.35);
      cssWidth = nextW;
      cssHeight = nextH;
      canvas.style.visibility = reduce ? 'hidden' : 'visible';
      canvas.style.left = `${rimX - nextW / 2}px`;
      canvas.style.top = `${rimY - nextH * 0.9}px`;
      canvas.style.width = `${nextW}px`;
      canvas.style.height = `${nextH}px`;
      const pxW = Math.round(nextW * dpr);
      const pxH = Math.round(nextH * dpr);
      const resized = canvas.width !== pxW || canvas.height !== pxH;
      if (resized) {
        canvas.width = pxW;
        canvas.height = pxH;
      }
      return true;
    };

    const draw = (time: number) => {
      const ctx = canvas.getContext('2d');
      if (!ctx || cssWidth === 0) return;
      const dpr = pixelRatio(window.innerWidth);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssWidth, cssHeight);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      const gust = noise2(time * 0.2, 2.2) - 0.5;
      ctx.translate(gust * cssWidth * 0.03, 0);
      RIBBONS.forEach((ribbon) => drawRibbon(ctx, vapor, ribbon, cssWidth, cssHeight, time));
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'destination-in';
      const mask = ctx.createLinearGradient(0, 0, 0, cssHeight);
      mask.addColorStop(0, 'rgba(0, 0, 0, 0)');
      mask.addColorStop(0.16, 'rgba(0, 0, 0, 0.45)');
      mask.addColorStop(0.4, 'rgba(0, 0, 0, 1)');
      mask.addColorStop(0.86, 'rgba(0, 0, 0, 1)');
      mask.addColorStop(0.94, 'rgba(0, 0, 0, 0)');
      mask.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = mask;
      ctx.fillRect(-cssWidth, 0, cssWidth * 3, cssHeight);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const tick = (now: number) => {
      frame = 0;
      if (reduce || !onScreen || !pageVisible) {
        running = false;
        return;
      }
      draw(now / 1000);
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running || reduce || !onScreen || !pageVisible) return;
      running = true;
      frame = requestAnimationFrame(tick);
    };

    const stop = () => {
      running = false;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };

    const onVisibility = () => {
      pageVisible = document.visibilityState === 'visible';
      if (pageVisible) start();
      else stop();
    };

    const section = canvas.closest('section');
    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry?.isIntersecting ?? true;
        if (onScreen) start();
        else stop();
      },
      { threshold: 0 },
    );
    if (section) observer.observe(section);

    const watched = sources.map((source) => source.imageRef.current).filter((img): img is HTMLImageElement => !!img);
    const resize = new ResizeObserver(() => {
      layout();
    });
    resize.observe(canvas.parentElement ?? canvas);
    watched.forEach((img) => resize.observe(img));
    const onLoad = () => layout();
    watched.forEach((img) => img.addEventListener('load', onLoad));
    window.addEventListener('resize', layout);
    document.addEventListener('visibilitychange', onVisibility);

    layout();
    if (reduce) {
      clearCanvas();
      canvas.style.visibility = 'hidden';
    } else {
      start();
    }

    return () => {
      stop();
      observer.disconnect();
      resize.disconnect();
      watched.forEach((img) => img.removeEventListener('load', onLoad));
      window.removeEventListener('resize', layout);
      document.removeEventListener('visibilitychange', onVisibility);
      reduceQuery.removeEventListener('change', onReduce);
    };
  }, [sources]);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute" />;
}
