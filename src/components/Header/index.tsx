"use client";

import Link from "next/link";
import Container from "@/components/Container";
import Menu from "@/components/Menu";
import { useEffect, useState } from "react";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll(); // run once on mount in case page is pre-scrolled
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className="h-[90px] flex items-center fixed inset-x-0 top-0 z-50 transition-all duration-300"
      style={
        scrolled
          ? {
              background: "rgba(255,255,255,0.92)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
              borderBottom: "1px solid rgba(0,0,0,0.06)",
              boxShadow: "0 1px 24px rgba(0,0,0,0.06)",
            }
          : {
              background: "rgba(255,255,255,0.0)",
            }
      }>
      <Container>
        <div className="flex flex-row justify-between items-center">
          <Link
            href="/"
            aria-label="Go to homepage"
            className="transition-opacity duration-200 hover:opacity-80">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/Hiero-Icon-wLogo.svg"
              alt="Hiero logo"
              className="h-[36px] w-auto"
            />
          </Link>
          <Menu scrolled={scrolled} />
        </div>
      </Container>
    </div>
  );
}