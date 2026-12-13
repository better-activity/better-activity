import { useInView } from "motion/react";
import { useEffect, useRef } from "react";

// Each side is a twisted sheet of particles converging on the event viewer.
export function Stream({ paused }: { paused: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const visible = useInView(ref);
  const time = useRef(0);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let frame = 0;
    let last = 0;
    const resize = () => {
      const scale = Math.min(window.devicePixelRatio, 2);
      canvas.width = canvas.clientWidth * scale;
      canvas.height = canvas.clientHeight * scale;
      ctx.scale(scale, scale);
      draw(ctx, canvas.clientWidth, canvas.clientHeight, time.current);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const tick = (now: number) => {
      if (now - last >= 1000 / 30) {
        time.current += Math.min(now - last, 60) / 1000;
        last = now;
        draw(ctx, canvas.clientWidth, canvas.clientHeight, time.current);
      }
      frame = requestAnimationFrame(tick);
    };
    if (visible && !paused) frame = requestAnimationFrame(tick);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [visible, paused]);

  return <canvas className="stream" ref={ref} />;
}

function draw(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
) {
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.scale(1, height / 560);
  ctx.globalCompositeOperation = "lighter";
  const { sin, cos, PI } = Math;
  const span = Math.min(width * 0.5, 930);
  const count = Math.ceil(span / 4);
  for (const side of [-1, 1]) {
    const phase = side === 1 ? 1.2 : 0;
    const edge = width / 2 - side * span;
    for (let i = 0; i <= count; i++) {
      const u = (i + ((time * 2) % 1)) / count;
      const x = edge + side * u * span;
      const center = 155 + 365 * u + 42 * sin(u * 11 - time * 0.32 + phase);
      const twist = u * 9 + phase + 0.35 * sin(time * 0.42);
      const amplitude = 125 * (1 - u) + 24;
      const fade = Math.min(
        1,
        (1 - u) * 2,
        (u + 0.01) * 15 + (span >= width * 0.5 ? 1 : 0),
      );
      for (let j = 0; j < 76; j++) {
        const v = j / 75;
        const curve = sin(twist + v * PI * 1.32) * 0.64 + (v - 0.5) * 0.86;
        const y = center + amplitude * curve;
        const intensity = 0.5 + 0.5 * cos(23 * u - time * 1.3 + v * 6);
        ctx.fillStyle = j % 9 === 0 ? "#ff8642" : "#ff550d";
        ctx.globalAlpha = Math.max(0, fade * (0.22 + intensity * 0.52));
        const size = 0.85 + 0.85 * (1 - v) + 0.36 * intensity;
        ctx.fillRect(x, y, size, size);
        if (j % 14 === 0) {
          const spread = sin(j * 117 + i * 323 + side) * sin(i * 31 + j) * 135;
          ctx.globalAlpha *= 0.7;
          ctx.fillRect(
            edge + ((side * i) / count) * span,
            y + spread + 7 * sin(time + i),
            1.35,
            1.35,
          );
        }
      }
    }
  }
  ctx.restore();
}
