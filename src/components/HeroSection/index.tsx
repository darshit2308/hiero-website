"use client";

import { useRef, useEffect } from "react";

type HeroData = {
  heading: string;
  text: string;
};

export default function HeroSection({ data }: { data: HeroData }) {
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

    // More nodes for a denser mesh, heavily bottom-biased
    const NODE_COUNT = 90;
    const USER_NODE_INDICES = [3, 8, 15, 24, 35, 44, 55, 67, 78];
    // Closer connection distance for more triangles
    const CONNECTION_DIST = 160;
    // Triangle fill only when all 3 corners are within this
    const TRI_DIST = 140;

    function initNodes() {
      nodes = Array.from({ length: NODE_COUNT }, (_, i) => {
        // Strong bottom bias: ~75% of nodes in lower 45% of screen
        const rand = Math.random();
        let y: number;
        if (rand < 0.75) {
          // Bottom dense zone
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

    /* ── Draw user-node avatar ── */
    function drawUserNode(
      x: number,
      y: number,
      r: number,
      t: number,
      phase: number,
      heightFactor: number,
    ) {
      const pulse = 1 + Math.sin(t * 0.002 + phase) * 0.12;
      const nodeR = r * 16 * pulse;
      const alpha = heightFactor;

      // Outer glow ring
      ctx.beginPath();
      ctx.arc(x, y, nodeR + 7, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,255,255,${0.06 * alpha})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Mid ring
      ctx.beginPath();
      ctx.arc(x, y, nodeR + 2.5, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,255,255,${0.2 * alpha})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Circle fill
      const grad = ctx.createRadialGradient(
        x,
        y - nodeR * 0.2,
        nodeR * 0.1,
        x,
        y,
        nodeR,
      );
      grad.addColorStop(0, `rgba(255,255,255,${0.24 * alpha})`);
      grad.addColorStop(1, `rgba(255,255,255,${0.06 * alpha})`);
      ctx.beginPath();
      ctx.arc(x, y, nodeR, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = `rgba(255,255,255,${0.32 * alpha})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Person silhouette
      ctx.fillStyle = `rgba(255,255,255,${0.58 * alpha})`;
      const headR = nodeR * 0.32;
      ctx.beginPath();
      ctx.arc(x, y - nodeR * 0.18, headR, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y + nodeR * 0.55, nodeR * 0.55, Math.PI, 0);
      ctx.fill();
    }

    /* ── Draw dot node ── */
    function drawDot(
      x: number,
      y: number,
      r: number,
      op: number,
      heightFactor: number,
    ) {
      // Brighter dot with glow at bottom
      const finalOp = op * heightFactor;
      ctx.beginPath();
      ctx.arc(x, y, r * 1.1, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${finalOp * 0.85})`;
      ctx.fill();

      // Small glow halo on denser region nodes
      if (heightFactor > 0.5) {
        ctx.beginPath();
        ctx.arc(x, y, r * 2.8, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,180,210,${finalOp * 0.12})`;
        ctx.fill();
      }
    }

    /* ── Animation loop ── */
    let frame: number;
    let t = 0;

    const draw = () => {
      frame = requestAnimationFrame(draw);
      if (width === 0 || height === 0) return;

      t++;
      ctx.clearRect(0, 0, width, height);

      // Move nodes
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < -20) n.x = width + 20;
        if (n.x > width + 20) n.x = -20;
        if (n.y < -20) n.y = height + 20;
        if (n.y > height + 20) n.y = -20;
      }

      // ── PHASE 1: Draw filled triangles (Delaunay-style) ──
      // Find triplets of nodes that are all within TRI_DIST of each other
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

            // All three edges qualify — fill a triangle
            const avgY = (nodes[i].y + nodes[j].y + nodes[k].y) / 3;
            // heightFactor: 0 at top, 1 at very bottom
            const hf = Math.max(0, (avgY / height - 0.3) / 0.7);

            // Alpha for triangle fill — subtle pink/white tint
            const triAlpha =
              hf *
              0.055 *
              (1 - distIJ / TRI_DIST) *
              (1 - distIK / TRI_DIST) *
              (1 - distJK / TRI_DIST) *
              20;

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

      // ── PHASE 2: Draw connection lines ──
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

          // Gradient line: brighter at bottom
          const grad = ctx.createLinearGradient(
            nodes[i].x,
            nodes[i].y,
            nodes[j].x,
            nodes[j].y,
          );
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

      // ── PHASE 3: Draw nodes on top ──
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
      <section id="hero" className="hiero-hero">
        {/* ── Layered background ── */}
        <div aria-hidden className="hiero-bg-gradient" />

        {/* Noise texture overlay */}
        <div aria-hidden className="hiero-noise" />

        {/* Ambient bloom lights */}
        <div aria-hidden className="hiero-bloom hiero-bloom-1" />
        <div aria-hidden className="hiero-bloom hiero-bloom-2" />
        <div aria-hidden className="hiero-bloom hiero-bloom-3" />
        <div aria-hidden className="hiero-bloom hiero-bloom-4" />

        {/* Subtle grid */}
        <div aria-hidden className="hiero-grid" />

        {/* Edge vignette */}
        <div aria-hidden className="hiero-vignette" />

        {/* Triangulated mesh network canvas */}
        <canvas ref={canvasRef} aria-hidden className="hiero-canvas" />

        {/* Bottom atmospheric fade */}
        <div aria-hidden className="hiero-bottom-fade" />

        {/* ── Main Content ── */}
        <div className="hiero-content">
          {/* Badge */}
          <div
            className="hiero-anim"
            style={{ "--delay": "0ms" } as React.CSSProperties}>
            <div className="hiero-badge">
              <span className="hiero-badge-dot" />
              <span>Linux Foundation Decentralized Trust</span>
            </div>
          </div>

          {/* Heading */}
          <div
            className="hiero-anim"
            style={{ "--delay": "120ms" } as React.CSSProperties}>
            <h1 className="hiero-heading">
              <span className="hiero-heading-inner">{data.heading}</span>
            </h1>
          </div>

          {/* Ornamental divider */}
          <div
            className="hiero-anim"
            style={{ "--delay": "210ms" } as React.CSSProperties}>
            <div className="hiero-divider">
              <span className="hiero-divider-line" />
              <span className="hiero-divider-gem">
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                  <rect
                    x="5"
                    y="0"
                    width="7.07"
                    height="7.07"
                    rx="0.6"
                    transform="rotate(45 5 0)"
                    fill="rgba(255,255,255,0.55)"
                  />
                </svg>
              </span>
              <span className="hiero-divider-line" />
            </div>
          </div>

          {/* Subtitle */}
          <div
            className="hiero-anim"
            style={{ "--delay": "290ms" } as React.CSSProperties}>
            <p className="hiero-subtitle">{data.text}</p>
          </div>

          {/* CTAs */}
          <div
            className="hiero-anim hiero-ctas"
            style={{ "--delay": "400ms" } as React.CSSProperties}>
            <a
              href="https://github.com/hiero-ledger"
              target="_blank"
              rel="noopener noreferrer"
              className="hiero-btn-primary">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden>
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
              View on GitHub
              <svg
                className="hiero-arrow"
                width="13"
                height="13"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden>
                <path
                  d="M3 8h10M9 4l4 4-4 4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>

            <a href="#explore" className="hiero-btn-secondary">
              Explore Ecosystem
              <svg
                className="hiero-arrow-sec"
                width="13"
                height="13"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden>
                <path
                  d="M3 8h10M9 4l4 4-4 4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>

          {/* Stats */}
          <div
            className="hiero-anim hiero-stats"
            style={{ "--delay": "520ms" } as React.CSSProperties}>
            {[
              { value: "20+", label: "Repositories" },
              { value: "Open", label: "Governance" },
              { value: "LF", label: "Backed" },
            ].map((stat, i) => (
              <div key={stat.label} className="hiero-stat">
                {i > 0 && <div className="hiero-stat-sep" />}
                <div className="hiero-stat-inner">
                  <span className="hiero-stat-value">{stat.value}</span>
                  <span className="hiero-stat-label">{stat.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div aria-hidden className="hiero-scroll">
          <span className="hiero-scroll-text">Scroll</span>
          <div className="hiero-scroll-track">
            <div className="hiero-scroll-thumb" />
          </div>
        </div>

        <style>{`
          /* ── Fonts ── */
          .hiero-hero * { font-family: var(--font-serif), ui-sans-serif, sans-serif; }
          .hiero-heading { font-family: var(--font-serif), ui-serif, serif !important; }

          /* ── Root container ── */
          .hiero-hero {
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: calc(100vh - 90px);
            overflow: hidden;
          }

          /* ── Background gradient ── */
          .hiero-bg-gradient {
            position: absolute;
            inset: 0;
            background: linear-gradient(155deg,
              #0E0008 0%,
              #2C0415 14%,
              #680C32 34%,
              #A3143F 56%,
              #C41A52 74%,
              #D42260 90%,
              #DC2866 100%
            );
          }

          /* ── SVG noise texture for depth ── */
          .hiero-noise {
            position: absolute;
            inset: 0;
            pointer-events: none;
            opacity: 0.04;
            background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
            background-size: 200px 200px;
          }

          /* ── Bloom lights ── */
          .hiero-bloom {
            position: absolute;
            border-radius: 50%;
            pointer-events: none;
          }
          .hiero-bloom-1 {
            width: 1000px; height: 750px;
            top: -350px; right: -250px;
            background: radial-gradient(ellipse, rgba(230,45,108,0.30) 0%, transparent 65%);
            animation: bloomDrift1 18s ease-in-out infinite;
          }
          .hiero-bloom-2 {
            width: 800px; height: 650px;
            bottom: -300px; left: -200px;
            background: radial-gradient(ellipse, rgba(60,4,20,0.60) 0%, transparent 62%);
            animation: bloomDrift2 22s ease-in-out infinite;
          }
          .hiero-bloom-3 {
            width: 600px; height: 500px;
            top: 50%; left: 35%;
            transform: translate(-50%, -50%);
            background: radial-gradient(circle, rgba(160,18,70,0.20) 0%, transparent 62%);
            animation: bloomDrift3 28s ease-in-out infinite;
          }
          /* Extra warm accent bloom bottom-right */
          .hiero-bloom-4 {
            width: 500px; height: 400px;
            bottom: -80px; right: 5%;
            background: radial-gradient(ellipse, rgba(255,100,160,0.12) 0%, transparent 65%);
            animation: bloomDrift4 14s ease-in-out infinite;
          }

          @keyframes bloomDrift1 {
            0%,100% { transform: translate(0,0) scale(1); }
            40%      { transform: translate(-60px,90px) scale(1.08); }
            75%      { transform: translate(40px,-55px) scale(0.94); }
          }
          @keyframes bloomDrift2 {
            0%,100% { transform: translate(0,0) scale(1); }
            35%      { transform: translate(80px,-70px) scale(1.10); }
            70%      { transform: translate(-40px,50px) scale(0.92); }
          }
          @keyframes bloomDrift3 {
            0%,100% { transform: translate(-50%,-50%) scale(1); }
            50%      { transform: translate(-50%,-50%) scale(1.30); }
          }
          @keyframes bloomDrift4 {
            0%,100% { transform: translate(0,0); }
            50%      { transform: translate(-30px,-20px) scale(1.1); }
          }

          /* ── Subtle grid ── */
          .hiero-grid {
            position: absolute;
            inset: 0;
            pointer-events: none;
            background-image:
              linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
            background-size: 64px 64px;
          }

          /* ── Edge vignette ── */
          .hiero-vignette {
            position: absolute;
            inset: 0;
            pointer-events: none;
            background: radial-gradient(ellipse 85% 75% at 50% 38%, transparent 38%, rgba(8,0,4,0.55) 100%);
          }

          /* ── Mesh canvas ── */
          .hiero-canvas {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            /* Full opacity — the canvas draws its own fading */
            opacity: 1;
          }

          /* ── Bottom atmospheric fade ── */
          .hiero-bottom-fade {
            position: absolute;
            bottom: 0; left: 0; right: 0;
            height: 160px;
            pointer-events: none;
            background: linear-gradient(to bottom, transparent, rgba(12,0,6,0.40));
          }

          /* ── Content ── */
          .hiero-content {
            position: relative;
            z-index: 10;
            display: flex;
            flex-direction: column;
            align-items: center;
            text-align: center;
            color: #fff;
            padding: 6rem 1.5rem 5rem;
            width: 100%;
            max-width: 1100px;
            margin: 0 auto;
          }

          /* ── Badge ── */
          .hiero-badge {
            display: inline-flex;
            align-items: center;
            gap: 9px;
            padding: 6px 20px;
            border-radius: 100px;
            font-size: 9.5px;
            font-weight: 600;
            letter-spacing: 0.28em;
            text-transform: uppercase;
            color: rgba(255,255,255,0.62);
            background: rgba(255,255,255,0.055);
            border: 1px solid rgba(255,255,255,0.13);
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
            margin-bottom: 2.6rem;
            box-shadow: 0 2px 20px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,255,255,0.06);
          }
          .hiero-badge-dot {
            display: inline-block;
            width: 6px; height: 6px;
            border-radius: 50%;
            background: #FF6EA0;
            box-shadow: 0 0 10px #FF6EA0, 0 0 20px rgba(255,110,160,0.4);
            animation: dotPulse 2.2s ease-in-out infinite;
            flex-shrink: 0;
          }
          @keyframes dotPulse {
            0%,100% { opacity:1; transform:scale(1); }
            50%      { opacity:0.5; transform:scale(0.7); }
          }

          /* ── Heading ── */
          .hiero-heading {
            font-size: clamp(4.2rem, 10.5vw, 9rem);
            font-weight: 700;
            line-height: 0.88;
            letter-spacing: -0.045em;
            margin: 0 0 0.12em;
          }
          .hiero-heading-inner {
            display: block;
            background: linear-gradient(
              148deg,
              #FFFFFF 0%,
              rgba(255,255,255,0.94) 30%,
              rgba(255,180,210,0.96) 62%,
              rgba(215,75,135,0.88) 100%
            );
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            filter: drop-shadow(0 0 80px rgba(210,30,100,0.40));
          }

          /* ── Divider ── */
          .hiero-divider {
            display: flex;
            align-items: center;
            gap: 14px;
            margin: 1.3rem 0 1.7rem;
            width: 260px;
          }
          .hiero-divider-line {
            flex: 1;
            height: 1px;
            background: linear-gradient(to right, transparent, rgba(255,255,255,0.28), transparent);
          }
          .hiero-divider-gem { flex-shrink: 0; }

          /* ── Subtitle ── */
          .hiero-subtitle {
            font-size: clamp(1.05rem, 2.1vw, 1.28rem);
            font-weight: 300;
            color: rgba(255,255,255,0.58);
            max-width: 480px;
            line-height: 1.72;
            letter-spacing: 0.02em;
            margin: 0 0 2.8rem;
          }

          /* ── CTAs ── */
          .hiero-ctas {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: center;
            gap: 14px;
            margin-bottom: 3.5rem;
          }

          .hiero-btn-primary {
            display: inline-flex;
            align-items: center;
            gap: 9px;
            padding: 14px 30px;
            border-radius: 100px;
            background: #fff;
            color: #8A0836;
            font-size: 0.875rem;
            font-weight: 600;
            letter-spacing: 0.01em;
            text-decoration: none;
            box-shadow: 0 2px 24px rgba(0,0,0,0.28), 0 0 0 0 rgba(255,255,255,0);
            transition: transform 0.22s ease, box-shadow 0.22s ease;
          }
          .hiero-btn-primary .hiero-arrow {
            opacity: 0;
            transform: translateX(-4px);
            transition: opacity 0.2s, transform 0.2s;
          }
          .hiero-btn-primary:hover .hiero-arrow { opacity:1; transform:translateX(0); }
          .hiero-btn-primary:hover {
            transform: translateY(-2px) scale(1.025);
            box-shadow: 0 12px 44px rgba(0,0,0,0.32), 0 0 0 3px rgba(255,255,255,0.12);
          }
          .hiero-btn-primary:active { transform: scale(0.97); }

          .hiero-btn-secondary {
            display: inline-flex;
            align-items: center;
            gap: 9px;
            padding: 13px 30px;
            border-radius: 100px;
            border: 1.5px solid rgba(255,255,255,0.20);
            color: rgba(255,255,255,0.82);
            font-size: 0.875rem;
            font-weight: 500;
            text-decoration: none;
            background: rgba(255,255,255,0.05);
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
            transition: background 0.2s, border-color 0.2s, transform 0.2s;
          }
          .hiero-btn-secondary .hiero-arrow-sec { transition: transform 0.2s; }
          .hiero-btn-secondary:hover {
            background: rgba(255,255,255,0.09);
            border-color: rgba(255,255,255,0.36);
            transform: translateY(-2px);
          }
          .hiero-btn-secondary:hover .hiero-arrow-sec { transform: translateX(3px); }

          /* ── Stats bar ── */
          .hiero-stats {
            display: flex;
            align-items: stretch;
            padding: 1.6rem 3.2rem;
            border-radius: 22px;
            background: rgba(255,255,255,0.042);
            border: 1px solid rgba(255,255,255,0.09);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            box-shadow:
              0 10px 50px rgba(0,0,0,0.22),
              inset 0 1px 0 rgba(255,255,255,0.07),
              inset 0 -1px 0 rgba(0,0,0,0.1);
          }
          .hiero-stat { display: flex; align-items: center; }
          .hiero-stat-sep {
            width: 1px;
            height: 42px;
            background: rgba(255,255,255,0.09);
            margin: 0 2.4rem;
          }
          .hiero-stat-inner {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 4px;
          }
          .hiero-stat-value {
            font-size: clamp(1.9rem, 4.5vw, 3rem);
            font-weight: 700;
            letter-spacing: -0.04em;
            line-height: 1;
            background: linear-gradient(138deg, #fff 0%, rgba(255,165,200,0.92) 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
          }
          .hiero-stat-label {
            font-size: 8.5px;
            font-weight: 600;
            letter-spacing: 0.24em;
            text-transform: uppercase;
            color: rgba(255,255,255,0.35);
          }

          /* ── Scroll indicator ── */
          .hiero-scroll {
            position: absolute;
            bottom: 30px;
            left: 50%;
            transform: translateX(-50%);
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 8px;
            z-index: 10;
          }
          .hiero-scroll-text {
            font-size: 8px;
            font-weight: 700;
            letter-spacing: 0.32em;
            text-transform: uppercase;
            color: rgba(255,255,255,0.25);
          }
          .hiero-scroll-track {
            width: 1.5px;
            height: 54px;
            background: rgba(255,255,255,0.09);
            border-radius: 2px;
            overflow: hidden;
          }
          .hiero-scroll-thumb {
            width: 100%;
            height: 40%;
            background: rgba(255,255,255,0.52);
            border-radius: 2px;
            animation: scrollSlide 2.8s cubic-bezier(0.4,0,0.6,1) infinite;
          }
          @keyframes scrollSlide {
            0%   { transform: translateY(-100%); opacity: 0; }
            20%  { opacity: 1; }
            80%  { opacity: 1; }
            100% { transform: translateY(260%); opacity: 0; }
          }

          /* ── Entrance animation ── */
          .hiero-anim {
            opacity: 0;
            transform: translateY(24px);
            animation: heroReveal 0.90s cubic-bezier(0.22,1,0.36,1) forwards;
            animation-delay: var(--delay, 0ms);
          }
          @keyframes heroReveal {
            to { opacity: 1; transform: translateY(0); }
          }

          /* ── Mobile ── */
          @media (max-width: 640px) {
            .hiero-stats { padding: 1.2rem 1.6rem; }
            .hiero-stat-sep { margin: 0 1.4rem; }
            .hiero-content { padding: 4.5rem 1.25rem 4rem; }
          }
        `}</style>
      </section>
    </>
  );
}