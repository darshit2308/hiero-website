"use client";

import { useEffect, useRef } from "react";

type HeroData = {
  heading: string;
  text: string;
};

export default function HeroSection({ data }: { data: HeroData }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <section
      id="hero"
      className="relative flex items-center justify-center overflow-hidden"
      style={{
        minHeight: "calc(100vh - 90px)",
        background:
          "linear-gradient(145deg, #5C0825 0%, #8C1040 40%, #B5144F 75%, #C7195A 100%)",
      }}>

      {/* ── Fine grid overlay ── */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)
          `,
          backgroundSize: "48px 48px",
        }}
      />

      {/* ── Radial glow — top right ── */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -right-40 w-[700px] h-[700px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(255,255,255,0.07) 0%, transparent 65%)",
        }}
      />

      {/* ── Radial glow — bottom left ── */}
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -left-32 w-[500px] h-[500px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(255,255,255,0.05) 0%, transparent 65%)",
        }}
      />

      {/* ── Main content ── */}
      <div className="container relative z-10 text-white py-24 sm:py-32">
        <div className="max-w-5xl">
          {/* Eyebrow badge */}
          <div className="inline-flex items-center gap-2 mb-8 sm:mb-10">
            <span
              className="h-px w-8"
              style={{ background: "rgba(255,255,255,0.4)" }}
            />
            <span
              className="text-[11px] font-semibold tracking-[0.22em] uppercase"
              style={{ color: "rgba(255,255,255,0.65)" }}>
              Linux Foundation Decentralized Trust
            </span>
          </div>

          {/* Display heading */}
          <h1
            className="font-bold leading-[0.9] mb-6 sm:mb-8"
            style={{
              fontSize: "clamp(5.5rem, 16vw, 13rem)",
              letterSpacing: "-0.04em",
            }}>
            {data.heading}
          </h1>

          {/* Subtitle */}
          <p
            className="mb-10 sm:mb-14 leading-relaxed"
            style={{
              fontSize: "clamp(1.1rem, 2.5vw, 1.35rem)",
              color: "rgba(255,255,255,0.72)",
              maxWidth: "540px",
              letterSpacing: "-0.01em",
            }}>
            {data.text}
          </p>

          {/* CTA row */}
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://github.com/hiero-ledger"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-full font-semibold text-sm sm:text-base transition-all duration-200 hover:scale-[1.03] hover:shadow-2xl active:scale-[0.98]"
              style={{
                background: "white",
                color: "#8C1040",
                padding: "14px 28px",
              }}>
              {/* GitHub icon */}
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden>
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
              View on GitHub
            </a>

            <a
              href="#explore"
              className="inline-flex items-center gap-2 rounded-full font-semibold text-sm sm:text-base transition-all duration-200 hover:bg-white/15 active:scale-[0.98]"
              style={{
                border: "1.5px solid rgba(255,255,255,0.35)",
                color: "rgba(255,255,255,0.9)",
                padding: "14px 28px",
              }}>
              Explore Ecosystem
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden>
                <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      {/* ── Scroll nudge ── */}
      <div
        ref={scrollRef}
        aria-hidden
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        style={{ color: "rgba(255,255,255,0.4)" }}>
        <span className="text-[10px] font-semibold tracking-[0.2em] uppercase">
          Scroll
        </span>
        <div
          className="w-px h-10"
          style={{
            background:
              "linear-gradient(to bottom, rgba(255,255,255,0.5), transparent)",
            animation: "scrollPulse 2.2s ease-in-out infinite",
          }}
        />
        <style>{`
          @keyframes scrollPulse {
            0%, 100% { opacity: 0.3; transform: scaleY(0.6); }
            50% { opacity: 1; transform: scaleY(1); }
          }
        `}</style>
      </div>
    </section>
  );
}