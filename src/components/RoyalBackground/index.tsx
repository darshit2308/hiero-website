"use client";

import { useRef, useEffect } from "react";

export default function RoyalBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const ctx: CanvasRenderingContext2D = context;

    let width = 0;
    let height = 0;

    /* ── Node / Network types ── */
    type Node = {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      isUser: boolean;
      pulsePhase: number;
      opacity: number;
      baseY: number;
    };

    let nodes: Node[] = [];

    const NODE_COUNT = 90;
    const USER_NODE_INDICES = [3, 8, 15, 24, 35, 44, 55, 67, 78];
    const CONNECTION_DIST = 160;
    const TRI_DIST = 140;

    function initNodes() {
      nodes = Array.from({ length: NODE_COUNT }, (_, i) => {
        const rand = Math.random();
        let y: number;
        if (rand < 0.75) {
          y = height * 0.55 + Math.random() * height * 0.55;
        } else {
          y = Math.random() * height * 0.65;
        }
        return {
          x: Math.random() * width,
          y,
          vx: (Math.random() - 0.5) * 0.18,
          vy: (Math.random() - 0.5) * 0.18,
          r: Math.random() * 2.5 + 1.2,
          isUser: USER_NODE_INDICES.includes(i),
          pulsePhase: Math.random() * Math.PI * 2,
          opacity: 0.25 + Math.random() * 0.55,
          baseY: y,
        };
      });
    }

    const resize = () => {
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      if (width === 0 || height === 0) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
      initNodes();
    };

    const observer = new ResizeObserver(() => resize());
    observer.observe(canvas);

    function drawUserNode(
      x: number, y: number, r: number, t: number,
      phase: number, heightFactor: number,
    ) {
      const pulse = 1 + Math.sin(t * 0.002 + phase) * 0.12;
      const nodeR = r * 16 * pulse;
      const alpha = heightFactor;

      ctx.beginPath();
      ctx.arc(x, y, nodeR + 7, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,255,255,${0.06 * alpha})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, nodeR + 2.5, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,255,255,${0.2 * alpha})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      const grad = ctx.createRadialGradient(x, y - nodeR * 0.2, nodeR * 0.1, x, y, nodeR);
      grad.addColorStop(0, `rgba(255,255,255,${0.24 * alpha})`);
      grad.addColorStop(1, `rgba(255,255,255,${0.06 * alpha})`);
      ctx.beginPath();
      ctx.arc(x, y, nodeR, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = `rgba(255,255,255,${0.32 * alpha})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = `rgba(255,255,255,${0.58 * alpha})`;
      const headR = nodeR * 0.32;
      ctx.beginPath();
      ctx.arc(x, y - nodeR * 0.18, headR, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y + nodeR * 0.55, nodeR * 0.55, Math.PI, 0);
      ctx.fill();
    }

    function drawDot(
      x: number, y: number, r: number,
      op: number, heightFactor: number,
    ) {
      const finalOp = op * heightFactor;
      ctx.beginPath();
      ctx.arc(x, y, r * 1.1, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${finalOp * 0.85})`;
      ctx.fill();

      if (heightFactor > 0.5) {
        ctx.beginPath();
        ctx.arc(x, y, r * 2.8, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,180,210,${finalOp * 0.12})`;
        ctx.fill();
      }
    }

    let frame: number;
    let t = 0;

    const draw = () => {
      frame = requestAnimationFrame(draw);
      if (width === 0 || height === 0) return;

      t++;
      ctx.clearRect(0, 0, width, height);

      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < -20) n.x = width + 20;
        if (n.x > width + 20) n.x = -20;
        if (n.y < -20) n.y = height + 20;
        if (n.y > height + 20) n.y = -20;
      }

      // Triangles
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dxij = nodes[i].x - nodes[j].x;
          const dyij = nodes[i].y - nodes[j].y;
          const distIJ = Math.sqrt(dxij * dxij + dyij * dyij);
          if (distIJ > TRI_DIST) continue;

          for (let k = j + 1; k < nodes.length; k++) {
            const dxik = nodes[i].x - nodes[k].x;
            const dyik = nodes[i].y - nodes[k].y;
            const distIK = Math.sqrt(dxik * dxik + dyik * dyik);
            if (distIK > TRI_DIST) continue;

            const dxjk = nodes[j].x - nodes[k].x;
            const dyjk = nodes[j].y - nodes[k].y;
            const distJK = Math.sqrt(dxjk * dxjk + dyjk * dyjk);
            if (distJK > TRI_DIST) continue;

            const avgY = (nodes[i].y + nodes[j].y + nodes[k].y) / 3;
            const hf = Math.max(0, (avgY / height - 0.3) / 0.7);
            const triAlpha = hf * 0.055 *
              (1 - distIJ / TRI_DIST) *
              (1 - distIK / TRI_DIST) *
              (1 - distJK / TRI_DIST) * 20;

            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.lineTo(nodes[k].x, nodes[k].y);
            ctx.closePath();
            ctx.fillStyle = `rgba(255,160,200,${Math.min(triAlpha, 0.07)})`;
            ctx.fill();
          }
        }
      }

      // Connection lines
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist >= CONNECTION_DIST) continue;

          const avgY = (nodes[i].y + nodes[j].y) / 2;
          const heightFactor = Math.max(0, (avgY / height - 0.2) / 0.8);
          const proximity = 1 - dist / CONNECTION_DIST;
          const lineAlpha = proximity * (0.15 + heightFactor * 0.55);

          const grad = ctx.createLinearGradient(nodes[i].x, nodes[i].y, nodes[j].x, nodes[j].y);
          grad.addColorStop(0, `rgba(255,200,220,${lineAlpha})`);
          grad.addColorStop(0.5, `rgba(255,255,255,${lineAlpha * 1.2})`);
          grad.addColorStop(1, `rgba(255,200,220,${lineAlpha})`);

          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 0.6 + heightFactor * 0.5;
          ctx.stroke();
        }
      }

      // Nodes
      for (const n of nodes) {
        const hf = Math.max(0.1, (n.y / height - 0.2) / 0.8);
        if (n.isUser) {
          drawUserNode(n.x, n.y, n.r, t, n.pulsePhase, Math.min(1, hf * 1.5));
        } else {
          drawDot(n.x, n.y, n.r, n.opacity, Math.min(1, hf * 1.4));
        }
      }
    };

    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <>
      {/* Background gradient */}
      <div aria-hidden className="royal-bg-gradient" />
      <div aria-hidden className="royal-noise" />
      <div aria-hidden className="royal-bloom royal-bloom-1" />
      <div aria-hidden className="royal-bloom royal-bloom-2" />
      <div aria-hidden className="royal-bloom royal-bloom-3" />
      <div aria-hidden className="royal-bloom royal-bloom-4" />
      <div aria-hidden className="royal-grid" />
      <div aria-hidden className="royal-vignette" />
      <canvas ref={canvasRef} aria-hidden className="royal-canvas" />
      <div aria-hidden className="royal-bottom-fade" />

      <style>{`
        .royal-bg-gradient {
          position: absolute; inset: 0;
          background: linear-gradient(155deg,
            #0E0008 0%, #2C0415 14%, #680C32 34%,
            #A3143F 56%, #C41A52 74%, #D42260 90%, #DC2866 100%
          );
        }
        .royal-noise {
          position: absolute; inset: 0;
          pointer-events: none; opacity: 0.04;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
          background-size: 200px 200px;
        }
        .royal-bloom { position: absolute; border-radius: 50%; pointer-events: none; }
        .royal-bloom-1 {
          width: 1000px; height: 750px; top: -350px; right: -250px;
          background: radial-gradient(ellipse, rgba(230,45,108,0.30) 0%, transparent 65%);
          animation: rBloom1 18s ease-in-out infinite;
        }
        .royal-bloom-2 {
          width: 800px; height: 650px; bottom: -300px; left: -200px;
          background: radial-gradient(ellipse, rgba(60,4,20,0.60) 0%, transparent 62%);
          animation: rBloom2 22s ease-in-out infinite;
        }
        .royal-bloom-3 {
          width: 600px; height: 500px; top: 50%; left: 35%;
          transform: translate(-50%, -50%);
          background: radial-gradient(circle, rgba(160,18,70,0.20) 0%, transparent 62%);
          animation: rBloom3 28s ease-in-out infinite;
        }
        .royal-bloom-4 {
          width: 500px; height: 400px; bottom: -80px; right: 5%;
          background: radial-gradient(ellipse, rgba(255,100,160,0.12) 0%, transparent 65%);
          animation: rBloom4 14s ease-in-out infinite;
        }
        @keyframes rBloom1 {
          0%,100% { transform: translate(0,0) scale(1); }
          40% { transform: translate(-60px,90px) scale(1.08); }
          75% { transform: translate(40px,-55px) scale(0.94); }
        }
        @keyframes rBloom2 {
          0%,100% { transform: translate(0,0) scale(1); }
          35% { transform: translate(80px,-70px) scale(1.10); }
          70% { transform: translate(-40px,50px) scale(0.92); }
        }
        @keyframes rBloom3 {
          0%,100% { transform: translate(-50%,-50%) scale(1); }
          50% { transform: translate(-50%,-50%) scale(1.30); }
        }
        @keyframes rBloom4 {
          0%,100% { transform: translate(0,0); }
          50% { transform: translate(-30px,-20px) scale(1.1); }
        }
        .royal-grid {
          position: absolute; inset: 0; pointer-events: none;
          background-image:
            linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
          background-size: 64px 64px;
        }
        .royal-vignette {
          position: absolute; inset: 0; pointer-events: none;
          background: radial-gradient(ellipse 85% 75% at 50% 38%, transparent 38%, rgba(8,0,4,0.55) 100%);
        }
        .royal-canvas {
          position: absolute; inset: 0;
          width: 100%; height: 100%;
          pointer-events: none; opacity: 1;
        }
        .royal-bottom-fade {
          position: absolute; bottom: 0; left: 0; right: 0;
          height: 160px; pointer-events: none;
          background: linear-gradient(to bottom, transparent, rgba(12,0,6,0.40));
        }
      `}</style>
    </>
  );
}