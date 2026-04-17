"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

interface MenuItem {
  name: string;
  href: string;
  external?: boolean;
}

const menuItems: MenuItem[] = [
  { name: "Contribute", href: "/#contribute" },
  { name: "Connect", href: "/#explore" },
  { name: "Blog", href: "/blog/" },
  { name: "TSC", href: "/tsc/" },
  {
    name: "Calendar",
    href: "https://zoom-lfx.platform.linuxfoundation.org/meetings/hiero?view=week",
    external: true,
  },
];

interface MenuProps {
  scrolled?: boolean;
}

export default function Menu({ scrolled = true }: MenuProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => {
    const handleResize = () => {
      const desktop = window.innerWidth >= 640;
      setIsDesktop(desktop);
      if (desktop) setIsOpen(false);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    document.body.style.overflow = !isDesktop && isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isDesktop, isOpen]);

  const isActive = (href: string): boolean => {
    const normalize = (v: string) =>
      v !== "/" && v.endsWith("/") ? v.slice(0, -1) : v;
    if (href.startsWith("http") || href.startsWith("/#")) return false;
    const current = normalize(pathname);
    const target = normalize(href);
    if (target === "/blog")
      return current === "/blog" || current.startsWith("/blog/");
    return current === target;
  };

  const linkColor = "#1A1F2E"; // Locked to dark color
  const activeLinkColor = "#A3134B";

  return (
    <>
      {/* ── Hamburger ── */}
      <button
        type="button"
        className="sm:hidden flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-200"
        style={{
          background: scrolled ? "rgba(0,0,0,0.04)" : "transparent",
          border: scrolled
            ? "1px solid rgba(0,0,0,0.06)"
            : "1px solid transparent",
        }}
        onClick={() => setIsOpen(true)}
        aria-label="Open menu"
        aria-expanded={isOpen}>
        <svg width="18" height="12" viewBox="0 0 18 12" fill="none" aria-hidden>
          <rect width="18" height="1.8" rx="0.9" fill="#1A1F2E" />
          <rect y="5.1" width="12" height="1.8" rx="0.9" fill="#1A1F2E" />
          <rect y="10.2" width="18" height="1.8" rx="0.9" fill="#1A1F2E" />
        </svg>
      </button>

      {/* ── Desktop nav ── */}
      <nav
        id="navigation"
        className="hidden sm:flex items-center gap-1"
        aria-label="Main navigation">
        <ul className="flex items-center">
          {menuItems.map(item => {
            const active = isActive(item.href);
            const isHovered = hovered === item.name;
            return (
              <li
                key={item.name}
                className={item.name === "Connect" ? "hidden" : ""}>
                <a
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  aria-current={active ? "page" : undefined}
                  onMouseEnter={() => setHovered(item.name)}
                  onMouseLeave={() => setHovered(null)}
                  className="nav-link relative flex items-center px-4 py-2 text-sm font-medium rounded-xl"
                  style={{
                    color: active ? activeLinkColor : linkColor,
                    textDecoration: "none",
                    background: isHovered ? "rgba(0,0,0,0.04)" : "transparent",
                    transition: "background 0.18s ease, color 0.18s ease",
                  }}>
                  {item.name}
                  {item.external && (
                    <svg
                      width="10"
                      height="10"
                      viewBox="0 0 10 10"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      className="ml-1 opacity-50"
                      aria-hidden>
                      <path
                        d="M1 9L9 1M9 1H4M9 1V6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                  {active && (
                    <span
                      className="absolute bottom-1 left-3 right-3 h-[2px] rounded-full"
                      style={{
                        background: `linear-gradient(90deg, ${activeLinkColor}, #E8547A)`,
                      }}
                    />
                  )}
                </a>
              </li>
            );
          })}
        </ul>

        {/* Divider */}
        <div
          className="mx-3 h-5 w-px"
          style={{ background: "rgba(0,0,0,0.1)" }}
        />

        {/* GitHub */}
        <a
          href="https://github.com/hiero-ledger/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub"
          className="group flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200"
          style={{
            color: linkColor,
            background: "transparent",
            border: "1px solid rgba(0,0,0,0.1)",
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = activeLinkColor;
            e.currentTarget.style.borderColor = activeLinkColor;
            e.currentTarget.style.color = "white";
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.borderColor = "rgba(0,0,0,0.1)";
            e.currentTarget.style.color = linkColor;
          }}>
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden>
            <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
          </svg>
          GitHub
        </a>
      </nav>

      {/* ── Mobile overlay ── */}
      <div
        className="fixed inset-0 z-[100] flex flex-col mobile-overlay"
        style={{
          background: "#0D0305",
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? "auto" : "none",
          transition: "opacity 0.3s cubic-bezier(0.4,0,0.2,1)",
        }}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        aria-hidden={!isOpen}>
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 pt-6 pb-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/Hiero-Icon-wLogo-white-text.svg"
            alt="Hiero logo"
            className="h-[32px] w-auto"
          />
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close menu"
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors"
            style={{
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}>
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              stroke="rgba(255,255,255,0.7)"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden>
              <path d="M1 1l12 12M13 1L1 13" />
            </svg>
          </button>
        </div>

        {/* Hairline */}
        <div
          className="h-px mx-6"
          style={{ background: "rgba(255,255,255,0.07)" }}
        />

        {/* Nav links */}
        <nav
          className="flex-1 flex flex-col justify-center px-4"
          aria-label="Mobile navigation">
          <ul className="flex flex-col gap-1">
            {menuItems.map((item, i) => (
              <li
                key={item.name}
                style={{
                  transform: isOpen ? "translateX(0)" : "translateX(-20px)",
                  opacity: isOpen ? 1 : 0,
                  transition: `transform 0.35s cubic-bezier(0.22,1,0.36,1) ${80 + i * 55}ms, opacity 0.35s ease ${80 + i * 55}ms`,
                }}>
                <a
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  onClick={() => setIsOpen(false)}
                  className="group flex items-center justify-between py-4 px-4 rounded-2xl transition-all duration-200"
                  style={{
                    color: isActive(item.href)
                      ? "#FF7BAE"
                      : "rgba(255,255,255,0.78)",
                    background: isActive(item.href)
                      ? "rgba(163,19,75,0.15)"
                      : "transparent",
                    border: isActive(item.href)
                      ? "1px solid rgba(163,19,75,0.25)"
                      : "1px solid transparent",
                    textDecoration: "none",
                  }}>
                  <span className="text-xl font-bold tracking-tight">
                    {item.name}
                  </span>
                  <div className="flex items-center gap-2">
                    {item.external && (
                      <span
                        className="text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full"
                        style={{
                          background: "rgba(255,255,255,0.07)",
                          color: "rgba(255,255,255,0.3)",
                        }}>
                        ext
                      </span>
                    )}
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      className="opacity-30 group-hover:opacity-70 group-hover:translate-x-1 transition-all duration-200"
                      aria-hidden>
                      <path
                        d="M3 8h10M9 4l4 4-4 4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Footer */}
        <div
          className="px-6 py-8 flex items-center justify-between"
          style={{
            borderTop: "1px solid rgba(255,255,255,0.07)",
            transform: isOpen ? "translateY(0)" : "translateY(10px)",
            opacity: isOpen ? 1 : 0,
            transition: "transform 0.4s ease 400ms, opacity 0.4s ease 400ms",
          }}>
          <a
            href="https://github.com/hiero-ledger/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 text-xs font-semibold transition-opacity hover:opacity-70"
            style={{ color: "rgba(255,255,255,0.4)" }}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden>
              <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
            github.com/hiero-ledger
          </a>
          <span
            className="text-[10px] font-bold tracking-[0.2em] uppercase px-2.5 py-1 rounded-full"
            style={{
              background: "rgba(163,19,75,0.2)",
              color: "rgba(255,130,170,0.7)",
              border: "1px solid rgba(163,19,75,0.3)",
            }}>
            LF Project
          </span>
        </div>
      </div>
    </>
  );
}
