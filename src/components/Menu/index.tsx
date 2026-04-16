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
  { name: "Connect", href: "/#connect" },
  { name: "Blog", href: "/blog/" },
  { name: "TSC", href: "/tsc/" },
  {
    name: "Calendar",
    href: "https://zoom-lfx.platform.linuxfoundation.org/meetings/hiero?view=week",
    external: true,
  },
];

interface MenuProps {
  /** Passed from Header — true once the page has scrolled past the hero */
  scrolled?: boolean;
}

export default function Menu({ scrolled = true }: MenuProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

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

  // Text color for desktop links: dark when scrolled (white bg), white when over hero
  const linkColor = scrolled ? "#1A1F2E" : "white";
  const activeLinkColor = "#A3134B";

  return (
    <>
      {/* ── Hamburger (mobile only) ── */}
      <button
        type="button"
        className="sm:hidden flex items-center justify-center w-10 h-10 rounded-lg transition-colors duration-150 hover:bg-black/5"
        onClick={() => setIsOpen(true)}
        aria-label="Open menu"
        aria-expanded={isOpen}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/Hiero-Icon-Nav-Menu.svg"
          alt="Open menu"
          className="w-5 h-5"
        />
      </button>

      {/* ── Desktop nav ── */}
      <nav
        id="navigation"
        className="hidden sm:flex items-center gap-1"
        aria-label="Main navigation">
        <ul className="flex items-center gap-1">
          {menuItems.map((item) => (
            <li
              key={item.name}
              className={item.name === "Connect" ? "hidden" : ""}>
              <a
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                aria-current={isActive(item.href) ? "page" : undefined}
                className="relative px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:bg-black/5"
                style={{
                  color: isActive(item.href) ? activeLinkColor : linkColor,
                  textDecoration: "none",
                }}>
                {item.name}
                {isActive(item.href) && (
                  <span
                    className="absolute bottom-0.5 left-4 right-4 h-[2px] rounded-full"
                    style={{ background: activeLinkColor }}
                  />
                )}
              </a>
            </li>
          ))}
        </ul>

        {/* GitHub icon link */}
        <a
          href="https://github.com/hiero-ledger/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub"
          className="ml-2 flex items-center justify-center w-9 h-9 rounded-lg transition-colors duration-150 hover:bg-black/5"
          style={{ color: linkColor }}>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden>
            <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
          </svg>
        </a>
      </nav>

      {/* ── Mobile full-screen overlay ── */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex flex-col"
          style={{ background: "#0D0810" }}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu">

          {/* Top bar */}
          <div className="flex items-center justify-between px-6 pt-6 pb-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/Hiero-Icon-wLogo-white-text.svg"
              alt="Hiero logo"
              className="h-[36px] w-auto"
            />
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close menu"
              className="flex items-center justify-center w-10 h-10 rounded-lg transition-colors hover:bg-white/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/Hiero-Icon-ModalClose.svg"
                alt="Close menu"
                className="w-5 h-5"
              />
            </button>
          </div>

          {/* Divider */}
          <div className="h-px mx-6" style={{ background: "rgba(255,255,255,0.08)" }} />

          {/* Nav links */}
          <nav className="flex-1 flex flex-col justify-center px-6" aria-label="Mobile navigation">
            <ul className="flex flex-col gap-1">
              {menuItems.map((item, i) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noopener noreferrer" : undefined}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-between py-4 px-2 rounded-xl transition-colors hover:bg-white/5"
                    style={{
                      color: isActive(item.href)
                        ? "#E8547A"
                        : "rgba(255,255,255,0.8)",
                      textDecoration: "none",
                      animationDelay: `${i * 60}ms`,
                    }}>
                    <span className="text-xl font-semibold">{item.name}</span>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      aria-hidden>
                      <path
                        d="M3 8h10M9 4l4 4-4 4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Footer row */}
          <div className="px-6 py-8 flex items-center justify-between">
            <a
              href="https://github.com/hiero-ledger/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 text-sm font-medium transition-opacity hover:opacity-70"
              style={{ color: "rgba(255,255,255,0.5)" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
              github.com/hiero-ledger
            </a>
          </div>
        </div>
      )}
    </>
  );
}