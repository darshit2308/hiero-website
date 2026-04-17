"use client";

import Link from "next/link";
import Container from "@/components/Container";
import Menu from "@/components/Menu";
import { useEffect, useState } from "react";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 16);
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docH > 0 ? Math.min(y / docH, 1) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div
        className="h-[80px] flex items-center fixed inset-x-0 top-0 z-50 header-root"
        data-scrolled={scrolled ? "true" : "false"}>
        {/* Glassmorphism panel */}
        <div
          className="absolute inset-0 header-glass"
          aria-hidden
          data-scrolled={scrolled ? "true" : "false"}
        />

        {/* Top border shimmer (only when scrolled) */}
        {scrolled && (
          <div
            aria-hidden
            className="absolute bottom-0 inset-x-0 h-px"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(163,19,75,0.3) 30%, rgba(197,25,90,0.5) 50%, rgba(163,19,75,0.3) 70%, transparent 100%)",
            }}
          />
        )}

        <Container>
          <div className="relative z-10 flex flex-row justify-between items-center">
            {/* Logo */}
            <Link
              href="/"
              aria-label="Go to homepage"
              className="header-logo-link group flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/Hiero-Favicon.svg"
                alt="Hiero logo icon"
                className="header-logo"
                style={{ height: "34px", width: "auto" }}
              />
              <span className="text-3xl font-medium tracking-tight text-charcoal">
                Hiero
              </span>
            </Link>

            <Menu scrolled={scrolled} />
          </div>
        </Container>
      </div>

      {/* ── Read progress bar ── */}
      <div
        aria-hidden
        className="fixed top-[80px] left-0 z-50 h-[2px] progress-bar"
        style={{
          width: `${scrollProgress * 100}%`,
          opacity: scrollProgress > 0.02 ? 1 : 0,
        }}
      />

      <style>{`
        .header-root {
          transition: height 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .header-glass {
          transition: background 0.4s ease, backdrop-filter 0.4s ease, box-shadow 0.4s ease;
        }
        .header-glass[data-scrolled="false"] {
          background: transparent;
          backdrop-filter: none;
          -webkit-backdrop-filter: none;
          box-shadow: none;
        }
        .header-glass[data-scrolled="true"] {
          background: rgba(255, 255, 255, 0.88);
          backdrop-filter: blur(20px) saturate(180%);
          -webkit-backdrop-filter: blur(20px) saturate(180%);
          box-shadow:
            0 1px 0 rgba(0,0,0,0.06),
            0 4px 32px rgba(0,0,0,0.08);
        }

        .header-logo-link {
          transition: opacity 0.2s ease, transform 0.2s ease;
        }
        .header-logo-link:hover {
          opacity: 0.8;
          transform: translateY(-1px);
        }

        .header-logo {
          transition: filter 0.3s ease;
        }

        .progress-bar {
          background: linear-gradient(90deg, #8C1040, #C7195A, #E8547A);
          border-radius: 0 2px 2px 0;
          transition: width 0.1s linear, opacity 0.3s ease;
          box-shadow: 0 0 8px rgba(197,25,90,0.5);
        }
      `}</style>
    </>
  );
}
