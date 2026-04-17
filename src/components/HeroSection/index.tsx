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
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;

    const resize = () => {
      // 1. Get the actual CSS layout size
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      
      // 2. Prevent running if CSS hasn't loaded the layout yet
      if (width === 0 || height === 0) return;

      // 3. Scale for Retina/High-DPI displays to prevent stretching and blurriness
      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);

      // 4. Re-calculate node positions for the new accurate size
      initNodes();
    };

    /* ── Node / Network types ── */
    type Node = {
      x: number; y: number;
      vx: number; vy: number;
      r: number;
      isUser: boolean;
      pulsePhase: number;
      opacity: number;
    };

    let nodes: Node[] = [];
    const NODE_COUNT = 55;
    const USER_NODE_INDICES = [2, 7, 12, 19, 27, 33, 40, 48];
    const CONNECTION_DIST = 130;

    function initNodes() {
      nodes = Array.from({ length: NODE_COUNT }, (_, i) => {
        const yBias = Math.random() < 0.55
          ? height * 0.45 + Math.random() * height * 0.55
          : Math.random() * height;
        return {
          x: Math.random() * width,
          y: yBias,
          vx: (Math.random() - 0.5) * 0.22,
          vy: (Math.random() - 0.5) * 0.22,
          r: Math.random() * 2 + 1,
          isUser: USER_NODE_INDICES.includes(i),
          pulsePhase: Math.random() * Math.PI * 2,
          opacity: 0.3 + Math.random() * 0.5,
        };
      });
    }

    // Use ResizeObserver instead of window resize events.
    // This perfectly tracks the canvas element even when CSS loads late!
    const observer = new ResizeObserver(() => resize());
    observer.observe(canvas);

    /* ── Draw user-node avatar ── */
    function drawUserNode(x: number, y: number, r: number, t: number, phase: number) {
      const pulse = 1 + Math.sin(t * 0.002 + phase) * 0.12;
      const nodeR = r * 18 * pulse;

      // Outer glow ring
      ctx.beginPath();
      ctx.arc(x, y, nodeR + 6, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Mid ring
      ctx.beginPath();
      ctx.arc(x, y, nodeR + 2, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,255,255,0.18)";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Circle fill
      const grad = ctx.createRadialGradient(x, y - nodeR * 0.2, nodeR * 0.1, x, y, nodeR);
      grad.addColorStop(0, "rgba(255,255,255,0.22)");
      grad.addColorStop(1, "rgba(255,255,255,0.07)");
      ctx.beginPath();
      ctx.arc(x, y, nodeR, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.30)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Person silhouette (head + shoulders)
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      const headR = nodeR * 0.32;
      ctx.beginPath();
      ctx.arc(x, y - nodeR * 0.18, headR, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y + nodeR * 0.55, nodeR * 0.55, Math.PI, 0);
      ctx.fill();
    }

    /* ── Draw dot node ── */
    function drawDot(x: number, y: number, r: number, op: number) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${op * 0.6})`;
      ctx.fill();
    }

    /* ── Animation loop ── */
    let frame: number;
    let t = 0;

    const draw = () => {
      frame = requestAnimationFrame(draw);

      // Skip drawing if size is invalid
      if (width === 0 || height === 0) return;

      t++;
      // Use logical width/height to clear the properly scaled canvas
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

      // Draw connections
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < CONNECTION_DIST) {
            const alpha = (1 - dist / CONNECTION_DIST);

            // Draw line
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.strokeStyle = `rgba(255,255,255,${alpha * 0.25})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      for (const n of nodes) {
        if (n.isUser) {
          drawUserNode(n.x, n.y, n.r, t, n.pulsePhase);
        } else {
          drawDot(n.x, n.y, n.r, n.opacity);
        }
      }
    };
    
    // Kick off loop
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;700&family=DM+Sans:wght@300;400;500;600;700&display=swap"
      />

      <section
        id="hero"
        className="hiero-hero"
      >
        <div aria-hidden className="hiero-bg-gradient" />
        <div aria-hidden className="hiero-bloom hiero-bloom-1" />
        <div aria-hidden className="hiero-bloom hiero-bloom-2" />
        <div aria-hidden className="hiero-bloom hiero-bloom-3" />
        <div aria-hidden className="hiero-grid" />
        <div aria-hidden className="hiero-vignette" />
        
        {/* Network canvas */}
        <canvas ref={canvasRef} aria-hidden className="hiero-canvas" />
        
        <div aria-hidden className="hiero-bottom-fade" />

        <div className="hiero-content">
          <div className="hiero-anim" style={{ "--delay": "0ms" } as React.CSSProperties}>
            <div className="hiero-badge">
              <span className="hiero-badge-dot" />
              <span>Linux Foundation Decentralized Trust</span>
            </div>
          </div>

          <div className="hiero-anim" style={{ "--delay": "140ms" } as React.CSSProperties}>
            <h1 className="hiero-heading">
              <span className="hiero-heading-inner">{data.heading}</span>
            </h1>
          </div>

          <div className="hiero-anim" style={{ "--delay": "220ms" } as React.CSSProperties}>
            <div className="hiero-divider">
              <span className="hiero-divider-line" />
              <span className="hiero-divider-diamond" />
              <span className="hiero-divider-line" />
            </div>
          </div>

          <div className="hiero-anim" style={{ "--delay": "300ms" } as React.CSSProperties}>
            <p className="hiero-subtitle">{data.text}</p>
          </div>

          <div className="hiero-anim hiero-ctas" style={{ "--delay": "420ms" } as React.CSSProperties}>
            <a
              href="https://github.com/hiero-ledger"
              target="_blank"
              rel="noopener noreferrer"
              className="hiero-btn-primary"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
              View on GitHub
              <svg className="hiero-arrow" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>

            <a href="#explore" className="hiero-btn-secondary">
              Explore Ecosystem
              <svg className="hiero-arrow-sec" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>

          <div className="hiero-anim hiero-stats" style={{ "--delay": "540ms" } as React.CSSProperties}>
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

        <div aria-hidden className="hiero-scroll">
          <span className="hiero-scroll-text">Scroll</span>
          <div className="hiero-scroll-track">
            <div className="hiero-scroll-thumb" />
          </div>
        </div>

        <style>{`
          .hiero-hero * {
            font-family: 'DM Sans', sans-serif;
          }
          .hiero-heading {
            font-family: 'Cormorant Garamond', serif !important;
          }

          .hiero-hero {
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: calc(100vh - 90px);
            overflow: hidden;
          }

          .hiero-bg-gradient {
            position: absolute;
            inset: 0;
            background: linear-gradient(145deg,
              #12000A 0%,
              #3A0618 18%,
              #7A0D38 42%,
              #B01650 65%,
              #C91D58 82%,
              #D42563 100%
            );
          }

          .hiero-bloom {
            position: absolute;
            border-radius: 50%;
            pointer-events: none;
          }
          .hiero-bloom-1 {
            width: 900px; height: 700px;
            top: -300px; right: -200px;
            background: radial-gradient(ellipse, rgba(220,40,100,0.28) 0%, transparent 68%);
            animation: bloomDrift1 16s ease-in-out infinite;
          }
          .hiero-bloom-2 {
            width: 700px; height: 600px;
            bottom: -250px; left: -150px;
            background: radial-gradient(ellipse, rgba(80,5,25,0.55) 0%, transparent 65%);
            animation: bloomDrift2 20s ease-in-out infinite;
          }
          .hiero-bloom-3 {
            width: 500px; height: 500px;
            top: 55%; left: 38%;
            transform: translate(-50%, -50%);
            background: radial-gradient(circle, rgba(150,15,65,0.18) 0%, transparent 65%);
            animation: bloomDrift3 25s ease-in-out infinite;
          }
          @keyframes bloomDrift1 {
            0%,100% { transform: translate(0,0) scale(1); }
            40%      { transform: translate(-50px,80px) scale(1.1); }
            75%      { transform: translate(30px,-50px) scale(0.92); }
          }
          @keyframes bloomDrift2 {
            0%,100% { transform: translate(0,0) scale(1); }
            35%      { transform: translate(70px,-60px) scale(1.12); }
            70%      { transform: translate(-30px,40px) scale(0.9); }
          }
          @keyframes bloomDrift3 {
            0%,100% { transform: translate(-50%,-50%) scale(1); }
            50%      { transform: translate(-50%,-50%) scale(1.25); }
          }

          .hiero-grid {
            position: absolute;
            inset: 0;
            pointer-events: none;
            background-image:
              linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px);
            background-size: 64px 64px;
          }

          .hiero-vignette {
            position: absolute;
            inset: 0;
            pointer-events: none;
            background: radial-gradient(ellipse 80% 70% at 50% 40%, transparent 40%, rgba(10,0,5,0.5) 100%);
          }

          .hiero-canvas {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            opacity: 0.3; /* Fix: Reduced opacity so text stays readable */
          }

          .hiero-bottom-fade {
            position: absolute;
            bottom: 0; left: 0; right: 0;
            height: 200px;
            pointer-events: none;
            background: linear-gradient(to bottom, transparent, rgba(15,0,8,0.35));
          }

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

          .hiero-badge {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 6px 18px;
            border-radius: 100px;
            font-size: 10px;
            font-weight: 600;
            letter-spacing: 0.26em;
            text-transform: uppercase;
            color: rgba(255,255,255,0.65);
            background: rgba(255,255,255,0.06);
            border: 1px solid rgba(255,255,255,0.14);
            backdrop-filter: blur(10px);
            margin-bottom: 2.5rem;
          }
          .hiero-badge-dot {
            display: inline-block;
            width: 6px; height: 6px;
            border-radius: 50%;
            background: #FF6EA0;
            box-shadow: 0 0 8px #FF6EA0;
            animation: dotPulse 2.4s ease-in-out infinite;
          }
          @keyframes dotPulse {
            0%,100% { opacity:1; transform:scale(1); }
            50%      { opacity:0.6; transform:scale(0.75); }
          }

          .hiero-heading {
            font-size: clamp(4rem, 10vw, 8.5rem); /* Fix: Scaled down the massive title */
            font-weight: 700;
            line-height: 0.88;
            letter-spacing: -0.04em;
            margin: 0 0 0.15em;
          }
          .hiero-heading-inner {
            display: block;
            background: linear-gradient(
              150deg,
              #FFFFFF 0%,
              rgba(255,255,255,0.92) 35%,
              rgba(255,175,200,0.95) 65%,
              rgba(220,80,140,0.85) 100%
            );
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            filter: drop-shadow(0 0 60px rgba(210,30,100,0.35));
          }

          .hiero-divider {
            display: flex;
            align-items: center;
            gap: 12px;
            margin: 1.2rem 0 1.6rem;
            width: 240px;
          }
          .hiero-divider-line {
            flex: 1;
            height: 1px;
            background: linear-gradient(to right, transparent, rgba(255,255,255,0.3), transparent);
          }
          .hiero-divider-diamond {
            width: 6px; height: 6px;
            background: rgba(255,255,255,0.5);
            transform: rotate(45deg);
            flex-shrink: 0;
          }

          .hiero-subtitle {
            font-size: clamp(1.05rem, 2vw, 1.3rem);
            font-weight: 300;
            color: rgba(255,255,255,0.6);
            max-width: 500px;
            line-height: 1.7;
            letter-spacing: 0.02em;
            margin: 0 0 2.8rem;
          }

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
            color: #8C0838;
            font-size: 0.875rem;
            font-weight: 600;
            letter-spacing: 0.01em;
            text-decoration: none;
            box-shadow:
              0 2px 20px rgba(0,0,0,0.25),
              0 0 0 0 rgba(255,255,255,0);
            transition: transform 0.22s ease, box-shadow 0.22s ease;
          }
          .hiero-btn-primary .hiero-arrow {
            opacity: 0;
            transform: translateX(-4px);
            transition: opacity 0.2s, transform 0.2s;
          }
          .hiero-btn-primary:hover .hiero-arrow {
            opacity: 1;
            transform: translateX(0);
          }
          .hiero-btn-primary:hover {
            transform: translateY(-2px) scale(1.025);
            box-shadow:
              0 10px 40px rgba(0,0,0,0.3),
              0 0 0 3px rgba(255,255,255,0.12);
          }
          .hiero-btn-primary:active { transform: scale(0.97); }

          .hiero-btn-secondary {
            display: inline-flex;
            align-items: center;
            gap: 9px;
            padding: 13px 30px;
            border-radius: 100px;
            border: 1.5px solid rgba(255,255,255,0.22);
            color: rgba(255,255,255,0.85);
            font-size: 0.875rem;
            font-weight: 500;
            text-decoration: none;
            background: rgba(255,255,255,0.05);
            backdrop-filter: blur(10px);
            transition: background 0.2s, border-color 0.2s, transform 0.2s;
          }
          .hiero-btn-secondary .hiero-arrow-sec {
            transition: transform 0.2s;
          }
          .hiero-btn-secondary:hover {
            background: rgba(255,255,255,0.1);
            border-color: rgba(255,255,255,0.38);
            transform: translateY(-2px);
          }
          .hiero-btn-secondary:hover .hiero-arrow-sec {
            transform: translateX(3px);
          }

          .hiero-stats {
            display: flex;
            align-items: stretch;
            gap: 0;
            padding: 1.6rem 3rem;
            border-radius: 20px;
            background: rgba(255,255,255,0.045);
            border: 1px solid rgba(255,255,255,0.1);
            backdrop-filter: blur(16px);
            box-shadow:
              0 8px 40px rgba(0,0,0,0.18),
              inset 0 1px 0 rgba(255,255,255,0.07);
          }
          .hiero-stat {
            display: flex;
            align-items: center;
          }
          .hiero-stat-sep {
            width: 1px;
            height: 40px;
            background: rgba(255,255,255,0.1);
            margin: 0 2.2rem;
          }
          .hiero-stat-inner {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 4px;
          }
          .hiero-stat-value {
            font-size: clamp(1.9rem, 4.5vw, 2.9rem);
            font-weight: 700;
            letter-spacing: -0.04em;
            line-height: 1;
            background: linear-gradient(140deg, #fff 0%, rgba(255,170,200,0.9) 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
          }
          .hiero-stat-label {
            font-size: 9px;
            font-weight: 600;
            letter-spacing: 0.22em;
            text-transform: uppercase;
            color: rgba(255,255,255,0.38);
          }

          .hiero-scroll {
            position: absolute;
            bottom: 32px;
            left: 50%;
            transform: translateX(-50%);
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 8px;
            z-index: 10;
          }
          .hiero-scroll-text {
            font-size: 8.5px;
            font-weight: 700;
            letter-spacing: 0.3em;
            text-transform: uppercase;
            color: rgba(255,255,255,0.28);
          }
          .hiero-scroll-track {
            width: 1.5px;
            height: 52px;
            background: rgba(255,255,255,0.1);
            border-radius: 2px;
            overflow: hidden;
          }
          .hiero-scroll-thumb {
            width: 100%;
            height: 40%;
            background: rgba(255,255,255,0.55);
            border-radius: 2px;
            animation: scrollSlide 2.6s cubic-bezier(0.4,0,0.6,1) infinite;
          }
          @keyframes scrollSlide {
            0%   { transform: translateY(-100%); opacity: 0; }
            20%  { opacity: 1; }
            80%  { opacity: 1; }
            100% { transform: translateY(250%); opacity: 0; }
          }

          .hiero-anim {
            opacity: 0;
            transform: translateY(22px);
            animation: heroReveal 0.85s cubic-bezier(0.22,1,0.36,1) forwards;
            animation-delay: var(--delay, 0ms);
          }
          @keyframes heroReveal {
            to { opacity: 1; transform: translateY(0); }
          }

          @media (max-width: 640px) {
            .hiero-stats {
              padding: 1.2rem 1.6rem;
              gap: 0;
            }
            .hiero-stat-sep { margin: 0 1.4rem; }
            .hiero-content { padding: 4.5rem 1.25rem 4rem; }
          }
        `}</style>
      </section>
    </>
  );
}