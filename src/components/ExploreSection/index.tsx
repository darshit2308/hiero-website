"use client";

import { useState, useRef, useEffect } from "react";
import IssueJumpSection from "../IssueJumpSection";
import ReposGrid from "../ReposGrid";
import MeetSection from "../MeetSection";

type Props = {
  issueJumpData: {
    heading: string;
    text: string;
    difficulties: Array<{
      label: string;
      description: string;
      href: string;
    }>;
  };
  reposData: {
    heading: string;
    text: string;
    repos: Array<{
      name: string;
      description: string;
      link: string;
    }>;
  };
  meetData: {
    heading: string;
    text: string;
    calls: Array<{
      name: string;
      description: string;
      registerLink: string;
      schedule?: string;
    }>;
  };
};

type Tab = "issues" | "repos" | "meet";

const TABS: { id: Tab; label: string; eyebrow: string; icon: string }[] = [
  {
    id: "issues",
    label: "Open Issues",
    eyebrow: "Contribute",
    icon: "◎",
  },
  {
    id: "repos",
    label: "Repositories",
    eyebrow: "Explore",
    icon: "⌥",
  },
  {
    id: "meet",
    label: "Community Calls",
    eyebrow: "Connect",
    icon: "◈",
  },
];

export default function ExploreSection({
  issueJumpData,
  reposData,
  meetData,
}: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("issues");
  const [inkStyle, setInkStyle] = useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const navRef = useRef<HTMLDivElement>(null);

  // Animate the sliding ink underline
  useEffect(() => {
    const idx = TABS.findIndex(t => t.id === activeTab);
    const btn = tabRefs.current[idx];
    const nav = navRef.current;
    if (!btn || !nav) return;
    const btnRect = btn.getBoundingClientRect();
    const navRect = nav.getBoundingClientRect();
    setInkStyle({
      left: btnRect.left - navRect.left,
      width: btnRect.width,
    });
  }, [activeTab]);

  return (
    <section
      id="explore"
      className="relative overflow-hidden"
      style={{ background: "var(--bg-explore, #FAFAF9)" }}>
      {/* ── Subtle dot-grid texture ── */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "radial-gradient(circle, #455166 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* ── Section header ── */}
      <div className="container pt-16 pb-0 sm:pt-24">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10 lg:mb-12">
          <div>
            <p
              className="text-xs font-semibold tracking-[0.2em] uppercase mb-3"
              style={{ color: "var(--color-red, #A3134B)" }}>
              Get Involved
            </p>
            <h2 className="text-4xl sm:text-5xl lg:text-[56px] font-medium leading-[1.1] tracking-tight text-[#1A1F2E]">
              Explore the
              <br />
              Hiero Ecosystem
            </h2>
          </div>
          {/* Removed 'font-sans font-normal antialiased' so it inherits Space Grotesk properly! */}
          <p className="text-base sm:text-lg text-gray-600 max-w-md leading-relaxed lg:pb-3">
            Choose a path to dive in — contribute code, browse repos, or join a
            live community call.
          </p>
        </div>
      </div>

      {/* ── Tab navigation ── */}
      <div className="container">
        <div
          ref={navRef}
          role="tablist"
          aria-label="Explore sections"
          className="relative flex gap-0 border-b"
          style={{ borderColor: "#E5E2DC" }}>
          {TABS.map((tab, i) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                ref={el => {
                  tabRefs.current[i] = el;
                }}
                role="tab"
                aria-selected={isActive}
                aria-controls={`panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className="group flex flex-col items-start px-6 pb-5 pt-4 sm:px-10 sm:pb-6 sm:pt-5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset"
                style={{
                  color: isActive ? "#1A1F2E" : "#8891A0",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                }}>
                <span
                  className="text-[10px] font-bold tracking-[0.18em] uppercase mb-1 transition-colors duration-200"
                  style={{
                    color: isActive
                      ? "var(--color-red, #A3134B)"
                      : "transparent",
                  }}>
                  {tab.eyebrow}
                </span>
                <span className="flex items-center gap-2 text-sm sm:text-base font-semibold whitespace-nowrap">
                  <span
                    className="text-lg leading-none transition-transform duration-200 group-hover:scale-110"
                    aria-hidden>
                    {tab.icon}
                  </span>
                  {tab.label}
                </span>
              </button>
            );
          })}

          {/* Sliding ink underline */}
          <span
            aria-hidden
            className="absolute bottom-0 h-[2.5px] rounded-full transition-all duration-300 ease-out"
            style={{
              left: inkStyle.left,
              width: inkStyle.width,
              background: "var(--color-red, #A3134B)",
            }}
          />
        </div>
      </div>

      {/* ── Content panels ── */}
      <div>
        <div
          id="panel-issues"
          role="tabpanel"
          aria-labelledby="tab-issues"
          hidden={activeTab !== "issues"}
          style={{ display: activeTab === "issues" ? "block" : "none" }}>
          <IssueJumpSection data={issueJumpData} />
        </div>

        <div
          id="panel-repos"
          role="tabpanel"
          aria-labelledby="tab-repos"
          hidden={activeTab !== "repos"}
          style={{ display: activeTab === "repos" ? "block" : "none" }}>
          <ReposGrid data={reposData} />
        </div>

        <div
          id="panel-meet"
          role="tabpanel"
          aria-labelledby="tab-meet"
          hidden={activeTab !== "meet"}
          style={{ display: activeTab === "meet" ? "block" : "none" }}>
          <MeetSection data={meetData} />
        </div>
      </div>
    </section>
  );
}
