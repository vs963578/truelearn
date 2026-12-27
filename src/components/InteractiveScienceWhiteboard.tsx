import { PointerEvent, useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, Eraser, Pause, Pencil, Play } from 'lucide-react';

interface StrokePoint {
  x: number;
  y: number;
}

interface InteractiveScienceWhiteboardProps {
  onBookDemo: () => void;
}

export function InteractiveScienceWhiteboard({
  onBookDemo,
}: InteractiveScienceWhiteboardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [flipped, setFlipped] = useState(false);
  const [paused, setPaused] = useState(false);
  const [drawEnabled, setDrawEnabled] = useState(false);
  const [strokeCount, setStrokeCount] = useState(0);

  const flippedRef = useRef(flipped);
  const pausedRef = useRef(paused);
  const strokesRef = useRef<StrokePoint[][]>([]);
  const drawingRef = useRef(false);

  useEffect(() => {
    flippedRef.current = flipped;
  }, [flipped]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let phase = 0;
    let lastTime = performance.now();

    const drawArrowhead = (
      x: number,
      y: number,
      angle: number,
      color: string,
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.lineTo(-5, -4);
      ctx.lineTo(-3, 0);
      ctx.lineTo(-5, 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const render = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (!pausedRef.current && !reducedMotion) {
        phase = (phase + dt * 0.42) % 1;
      }

      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const isFlipped = flippedRef.current;

      // Clean dark slate whiteboard grid
      ctx.fillStyle = '#0b1324';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= w; gx += 36) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy <= h; gy += 36) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      // Magnetic field loops outside bar magnet (always North -> South)
      const poleOffset = 104;
      const northX = isFlipped ? cx + poleOffset : cx - poleOffset;
      const southX = isFlipped ? cx - poleOffset : cx + poleOffset;

      const loopHeights = [64, 112, 164];
      const loopSpans = [138, 178, 224];

      loopHeights.forEach((lh, idx) => {
        const span = loopSpans[idx];
        [-1, 1].forEach((dirY) => {
          const cp1x = northX + (isFlipped ? span * 0.55 : -span * 0.55);
          const cp2x = southX + (isFlipped ? -span * 0.55 : span * 0.55);
          const cpY = cy + dirY * lh * 1.45;

          ctx.strokeStyle = idx === 0 ? 'rgba(56, 189, 248, 0.72)' : idx === 1 ? 'rgba(56, 189, 248, 0.48)' : 'rgba(148, 163, 184, 0.34)';
          ctx.lineWidth = idx === 0 ? 2.4 : 1.8;
          ctx.beginPath();
          ctx.moveTo(northX, cy + dirY * 14);
          ctx.bezierCurveTo(cp1x, cpY, cp2x, cpY, southX, cy + dirY * 14);
          ctx.stroke();

          // Animated directional arrows along Bezier curve from N -> S
          [0.22, 0.52, 0.8].forEach((baseT) => {
            const t = (baseT + phase) % 1;
            const u = 1 - t;
            const x0 = northX;
            const y0 = cy + dirY * 14;
            const x3 = southX;
            const y3 = cy + dirY * 14;

            const px =
              u * u * u * x0 +
              3 * u * u * t * cp1x +
              3 * u * t * t * cp2x +
              t * t * t * x3;
            const py =
              u * u * u * y0 +
              3 * u * u * t * cpY +
              3 * u * t * t * cpY +
              t * t * t * y3;

            const dx =
              3 * u * u * (cp1x - x0) +
              6 * u * t * (cp2x - cp1x) +
              3 * t * t * (x3 - cp2x);
            const dy =
              3 * u * u * (cpY - y0) +
              6 * u * t * (cpY - cpY) +
              3 * t * t * (y3 - cpY);

            drawArrowhead(px, py, Math.atan2(dy, dx), '#38bdf8');
          });
        });
      });

      // Axial field lines exiting North & entering South
      [-1, 1].forEach((side) => {
        const y = cy + side * 8;
        ctx.strokeStyle = 'rgba(45, 212, 191, 0.55)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(northX, y);
        ctx.lineTo(isFlipped ? w - 34 : 34, y);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(isFlipped ? 34 : w - 34, y);
        ctx.lineTo(southX, y);
        ctx.stroke();
      });

      // Bar Magnet Body (split Red = North, Blue = South)
      const magW = 216;
      const magH = 56;
      const leftX = cx - magW / 2;
      const topY = cy - magH / 2;

      const leftIsNorth = !isFlipped;

      // Left half
      ctx.fillStyle = leftIsNorth ? '#dc2626' : '#2563eb';
      ctx.fillRect(leftX, topY, magW / 2, magH);

      // Right half
      ctx.fillStyle = leftIsNorth ? '#2563eb' : '#dc2626';
      ctx.fillRect(cx, topY, magW / 2, magH);

      // Bevel highlight & border
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(leftX, topY, magW, magH);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.fillRect(leftX + 2, topY + 2, magW - 4, 12);

      // Pole labels N / S
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(leftIsNorth ? 'N' : 'S', leftX + magW * 0.25, cy + 1);
      ctx.fillText(leftIsNorth ? 'S' : 'N', leftX + magW * 0.75, cy + 1);

      // Teacher/student annotation caption inside board
      ctx.textAlign = 'left';
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.fillText(
        `Field direction: ${leftIsNorth ? 'Left (N) → Right (S)' : 'Right (N) → Left (S)'}`,
        20,
        h - 20,
      );

      // User / mentor whiteboard ink strokes
      if (strokesRef.current.length > 0) {
        ctx.strokeStyle = '#2dd4bf';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (const stroke of strokesRef.current) {
          if (stroke.length < 2) continue;
          ctx.beginPath();
          ctx.moveTo(stroke[0].x, stroke[0].y);
          for (let i = 1; i < stroke.length; i++) {
            ctx.lineTo(stroke[i].x, stroke[i].y);
          }
          ctx.stroke();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  function getCanvasCoords(e: PointerEvent<HTMLCanvasElement>): StrokePoint {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function handlePointerDown(e: PointerEvent<HTMLCanvasElement>) {
    if (!drawEnabled) return;
    drawingRef.current = true;
    const pt = getCanvasCoords(e);
    strokesRef.current.push([pt]);
    setStrokeCount(strokesRef.current.length);
  }

  function handlePointerMove(e: PointerEvent<HTMLCanvasElement>) {
    if (!drawEnabled || !drawingRef.current) return;
    const current = strokesRef.current[strokesRef.current.length - 1];
    if (!current) return;
    current.push(getCanvasCoords(e));
  }

  function handlePointerUp() {
    drawingRef.current = false;
  }

  function clearAnnotations() {
    strokesRef.current = [];
    setStrokeCount(0);
  }

  return (
    <div className="bg-slate-950 text-white rounded-3xl border border-slate-800 shadow-xl overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-mono text-teal-400 font-semibold">
            Class 10 · Physics · Live Whiteboard Preview
          </div>
          <h3 className="text-lg font-bold font-display text-white mt-0.5">
            A bar magnet&apos;s magnetic field
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFlipped((prev) => !prev)}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-teal-400" />
            <span>Flip poles</span>
          </button>
          <button
            type="button"
            onClick={() => setPaused((prev) => !prev)}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            {paused ? (
              <>
                <Play className="w-3.5 h-3.5 text-emerald-400" />
                <span>Resume motion</span>
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5 text-sky-400" />
                <span>Pause motion</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setDrawEnabled((prev) => !prev)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              drawEnabled
                ? 'bg-[#1E7E8B] border-teal-500 text-white'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-100'
            }`}
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>{drawEnabled ? 'Drawing On' : 'Annotate Board'}</span>
          </button>
          {strokeCount > 0 && (
            <button
              type="button"
              onClick={clearAnnotations}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Eraser className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      <div className="relative">
        <canvas
          ref={canvasRef}
          width={760}
          height={340}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className={`w-full h-auto block select-none touch-none ${
            drawEnabled ? 'cursor-crosshair' : 'cursor-default'
          }`}
        />
      </div>

      <div className="px-6 py-4 bg-slate-900/90 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs text-slate-300 leading-relaxed">
          Outside a bar magnet, magnetic field lines emerge from the <strong className="text-white">North (N)</strong> pole and curve into the <strong className="text-white">South (S)</strong> pole. Teacher and student draw, label, and correct the same diagram live.
        </p>
        <button
          type="button"
          onClick={onBookDemo}
          className="px-4 py-2 bg-[#288B96] hover:bg-[#1E7E8B] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Try Live Whiteboard Demo
        </button>
      </div>
    </div>
  );
}
