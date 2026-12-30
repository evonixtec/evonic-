import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';

export interface GravityPasswordCanvasHandle {
  dropDots: (rects: DOMRect[], fallbackRect?: DOMRect | null) => void;
  playTone: (f1: number, f2: number, dur: number, gainVal: number, type?: OscillatorType) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  life: number;
  maxLife: number;
  bounces: number;
  delay: number;
  startedAt: number;
  floorY: number;
  trail: { x: number; y: number }[];
}

interface GravityPasswordCanvasProps {
  soundOn: boolean;
  dotColorRgb?: string;
}

const GRAVITY = 1780;
const RESTITUTION = 0.56;
const DOT_RADIUS = 5.2;

export const GravityPasswordCanvas = forwardRef<
  GravityPasswordCanvasHandle,
  GravityPasswordCanvasProps
>(({ soundOn, dotColorRgb = '255, 106, 0' }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number>(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const soundOnRef = useRef<boolean>(soundOn);

  useEffect(() => {
    soundOnRef.current = soundOn;
  }, [soundOn]);

  const ensureAudio = () => {
    if (!soundOnRef.current) return null;
    if (!audioCtxRef.current) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      audioCtxRef.current = new AC();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  };

  const playTone = (
    f1: number,
    f2: number,
    dur: number,
    gainVal: number,
    type: OscillatorType = 'triangle'
  ) => {
    const ac = ensureAudio();
    if (!ac) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f1, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, f2), t + dur);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(gainVal, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.01);
  };

  const playBounce = (intensity: number) => {
    playTone(190 + intensity * 140, 88, 0.06, 0.032 * intensity, 'sine');
  };

  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  const stepPhysics = (ts: number) => {
    const canvas = canvasRef.current;
    if (!canvas) {
      rafRef.current = null;
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      rafRef.current = null;
      return;
    }

    const dt = Math.min(0.032, Math.max(0.001, (ts - lastTsRef.current) / 1000));
    lastTsRef.current = ts;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    const alive: Particle[] = [];
    const list = particlesRef.current;

    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      const age = (ts - p.startedAt) / 1000;
      if (age < p.delay) {
        alive.push(p);
        continue;
      }

      p.life += dt;
      if (p.life >= p.maxLife) continue;

      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 8) p.trail.shift();

      p.vy += GRAVITY * dt;
      p.vx *= 0.996;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.x - p.r < 6) {
        p.x = 6 + p.r;
        p.vx = Math.abs(p.vx) * 0.65;
      } else if (p.x + p.r > window.innerWidth - 6) {
        p.x = window.innerWidth - 6 - p.r;
        p.vx = -Math.abs(p.vx) * 0.65;
      }

      if (p.y + p.r >= p.floorY) {
        p.y = p.floorY - p.r;
        if (Math.abs(p.vy) > 95) {
          const strength = Math.min(1, Math.abs(p.vy) / 720);
          p.vy = -Math.abs(p.vy) * RESTITUTION;
          p.vx *= 0.84;
          if (p.bounces < 2 && i % 2 === 0) playBounce(strength);
          p.bounces++;
        } else {
          p.vy = 0;
          p.vx *= 0.9;
        }
      }

      if (p.life > p.maxLife - 0.65) {
        p.alpha = Math.max(0, (p.maxLife - p.life) / 0.65);
      }

      if (p.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(p.trail[0].x, p.trail[0].y);
        for (let k = 1; k < p.trail.length; k++) ctx.lineTo(p.trail[k].x, p.trail[k].y);
        ctx.strokeStyle = `rgba(${dotColorRgb}, ${(p.alpha * 0.36).toFixed(3)})`;
        ctx.lineWidth = p.r * 1.4;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${dotColorRgb}, ${p.alpha.toFixed(3)})`;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.28, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 232, 214, ${(p.alpha * 0.8).toFixed(3)})`;
      ctx.fill();

      alive.push(p);
    }

    particlesRef.current = alive;
    if (alive.length > 0) {
      rafRef.current = requestAnimationFrame(stepPhysics);
    } else {
      rafRef.current = null;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  };

  useImperativeHandle(ref, () => ({
    dropDots(rects: DOMRect[], fallbackRect?: DOMRect | null) {
      const now = performance.now();
      const count = rects.length || 8;
      for (let i = 0; i < count; i++) {
        const r = rects[i];
        const startX = r
          ? r.left + r.width / 2
          : (fallbackRect?.left ?? window.innerWidth / 2 - 60) + 20 + i * 14;
        const startY = r
          ? r.top + r.height / 2
          : (fallbackRect?.top ?? window.innerHeight / 2) + (fallbackRect?.height ?? 44) / 2;
        const spread = i - (count - 1) / 2;
        particlesRef.current.push({
          x: startX,
          y: startY,
          vx: spread * (18 + Math.random() * 14) + (Math.random() - 0.5) * 60,
          vy: -120 - Math.random() * 190 - Math.abs(spread) * 8,
          r: DOT_RADIUS,
          alpha: 1,
          life: 0,
          maxLife: 2.8 + Math.random() * 0.7,
          bounces: 0,
          delay: i * 0.022,
          startedAt: now,
          floorY: window.innerHeight - 16,
          trail: [],
        });
      }
      if (!rafRef.current) {
        lastTsRef.current = performance.now();
        rafRef.current = requestAnimationFrame(stepPhysics);
      }
    },
    playTone,
  }));

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-screen h-screen pointer-events-none z-50"
    />
  );
});

GravityPasswordCanvas.displayName = 'GravityPasswordCanvas';
