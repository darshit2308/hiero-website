"use client";

import Container from "@/components/Container";
import RichText from "@/components/RichText";
import { useState } from "react";
import { useIssues } from "@/hooks/useIssues";
import { GitHubIssue } from "@/issues/types";
import RoyalBackground from "@/components/RoyalBackground";

/* ─────────────────────────────────────────────────
   Difficulty config — labels → visual treatment
───────────────────────────────────────────────── */
type DifficultyKey = "good first issue" | "beginner" | "intermediate" | "advanced";

const DIFFICULTY: Record<DifficultyKey, { label: string; bg: string; color: string; dot: string; border: string }> = {
  "good first issue": {
    label: "Good First Issue",
    bg: "#ECFDF5",
    color: "#065F46",
    dot: "#10B981",
    border: "#A7F3D0",
  },
  beginner: {
    label: "Beginner",
    bg: "#EFF6FF",
    color: "#1E40AF",
    dot: "#3B82F6",
    border: "#BFDBFE",
  },
  intermediate: {
    label: "Intermediate",
    bg: "#FFFBEB",
    color: "#92400E",
    dot: "#F59E0B",
    border: "#FDE68A",
  },
  advanced: {
    label: "Advanced",
    bg: "#FEF2F2",
    color: "#991B1B",
    dot: "#EF4444",
    border: "#FECACA",
  },
};

/* Regex-based matching — mirrors src/issues/filter.ts */
function getDifficulty(issue: GitHubIssue): DifficultyKey | null {
  const labels: Array<string | { name?: string }> = (issue as any).labels ?? [];
  for (const label of labels) {
    const name = (typeof label === "string" ? label : label.name ?? "").toLowerCase();
    if (/good[- ]first[- ]issue/i.test(name)) return "good first issue";
    if (/beginner|starter|easy/i.test(name)) return "beginner";
    if (/intermediate/i.test(name)) return "intermediate";
    if (/advanced/i.test(name)) return "advanced";
  }
  return null;
}

/* ─────────────────────────────────────────────────
   Difficulty badge
───────────────────────────────────────────────── */
function DifficultyBadge({ diffKey }: { diffKey: DifficultyKey }) {
  const d = DIFFICULTY[diffKey];
  return (
    <span
      className="gi-badge"
      style={{
        background: d.bg,
        color: d.color,
        border: `1px solid ${d.border}`,
      }}
    >
      <span className="gi-badge-dot" style={{ background: d.dot }} />
      {d.label}
    </span>
  );
}

/* ─────────────────────────────────────────────────
   Issue card
───────────────────────────────────────────────── */
function IssueCard({ issue, index }: { issue: GitHubIssue; index: number }) {
  const diff = getDifficulty(issue);
  const repoName = issue.repository_url.split("/").pop() ?? "unknown";

  return (
    <a
      href={issue.html_url}
      target="_blank"
      rel="noopener noreferrer"
      className="gi-card"
      style={{ animationDelay: `${Math.min(index * 40, 600)}ms` }}
    >
      {/* Repo chip */}
      <span className="gi-card-repo">{repoName}</span>

      {/* Title */}
      <h3 className="gi-card-title">
        <RichText markdown={issue.title ?? ""} className="line-clamp-2" />
      </h3>

      {/* Footer */}
      <div className="gi-card-footer">
        {diff && <DifficultyBadge diffKey={diff} />}
        <span className="gi-card-arrow">→</span>
      </div>
    </a>
  );
}

/* ─────────────────────────────────────────────────
   Skeleton loader
───────────────────────────────────────────────── */
function SkeletonGrid() {
  return (
    <div className="gi-grid">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="gi-skeleton" style={{ animationDelay: `${i * 80}ms` }}>
          <div className="gi-skel-repo" />
          <div className="gi-skel-title" />
          <div className="gi-skel-title gi-skel-short" />
          <div className="gi-skel-badge" />
        </div>
      ))}
    </div>
  );
}

/* ═════════════════════════════════════════════════
   MAIN PAGE
═════════════════════════════════════════════════ */
export default function GoodFirstIssues() {
  const [difficulty, setDifficulty] = useState<string>("");
  const [sdk, setSdk] = useState<string>("");

  const {
    issues,
    loading,
    error,
  }: {
    issues: GitHubIssue[];
    loading: boolean;
    error: string | null;
  } = useIssues(difficulty, sdk);

  const clearFilters = () => {
    setDifficulty("");
    setSdk("");
  };

  const hasFilters = difficulty !== "" || sdk !== "";

  return (
    <>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;700&family=DM+Sans:wght@300;400;500;600;700&display=swap"
      />

      {/* ══════════════════════════════════════════════
          HERO BANNER
      ══════════════════════════════════════════════ */}
      <div className="gi-hero" role="banner">
        <RoyalBackground />

        <Container className="gi-hero-content">
          {/* Eyebrow */}
          <div className="gi-hero-eyebrow gi-anim" style={{ "--delay": "0ms" } as React.CSSProperties}>
            <span className="gi-eyebrow-dot" />
            <span>Open Source · Hiero SDKs</span>
          </div>

          {/* Title */}
          <h1 className="gi-hero-title gi-anim" style={{ "--delay": "120ms" } as React.CSSProperties}>
            Issue<br />Explorer
          </h1>

          {/* Underline accent */}
          <div className="gi-hero-accent gi-anim" style={{ "--delay": "200ms" } as React.CSSProperties} />

          {/* Description */}
          <p className="gi-hero-desc gi-anim" style={{ "--delay": "280ms" } as React.CSSProperties}>
            Find open issues across Hiero SDKs and start contributing
          </p>

          {/* Stat pills */}
          <div className="gi-hero-pills gi-anim" style={{ "--delay": "400ms" } as React.CSSProperties}>
            <span className="gi-pill gi-pill-highlight">
              {loading ? "…" : issues.length} open issues
            </span>
            <span className="gi-pill-sep" />
            <span className="gi-pill">Ready to contribute</span>
          </div>
        </Container>
      </div>

      {/* ══════════════════════════════════════════════
          FILTER BAR
      ══════════════════════════════════════════════ */}
      <div className="gi-filter-bar">
        <Container className="gi-filter-inner">
          <div className="gi-filter-left">
            <div className="gi-select-wrap">
              <select
                value={difficulty}
                onChange={e => setDifficulty(e.target.value)}
                className="gi-select"
              >
                <option value="">All Difficulties</option>
                <option value="good first issue">Good First Issue</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
              <span className="gi-select-caret">▾</span>
            </div>

            <div className="gi-select-wrap">
              <select
                value={sdk}
                onChange={e => setSdk(e.target.value)}
                className="gi-select"
              >
                <option value="">All Repos</option>
                <option value="python">Python</option>
                <option value="javascript">JavaScript</option>
                <option value="go">Go</option>
                <option value="rust">Rust</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
                <option value="swift">Swift</option>
              </select>
              <span className="gi-select-caret">▾</span>
            </div>

            {hasFilters && (
              <button onClick={clearFilters} className="gi-clear-btn">
                ✕ Clear
              </button>
            )}
          </div>

          <div className="gi-filter-right">
            <span className="gi-issue-count">
              {loading ? "…" : `${issues.length} issues`}
            </span>
          </div>
        </Container>
      </div>

      {/* ══════════════════════════════════════════════
          ISSUE GRID
      ══════════════════════════════════════════════ */}
      <div className="gi-body">
        <Container>
          {loading && <SkeletonGrid />}

          {typeof error === "string" && (
            <div className="gi-empty">
              <div className="gi-empty-icon">⚠</div>
              <p className="gi-empty-text">{error}</p>
            </div>
          )}

          {!loading && !error && issues.length === 0 && (
            <div className="gi-empty">
              <div className="gi-empty-icon">🔍</div>
              <p className="gi-empty-text">No issues found matching the selected filters.</p>
              {hasFilters && (
                <button onClick={clearFilters} className="gi-empty-btn">
                  Clear filters
                </button>
              )}
            </div>
          )}

          {!loading && !error && issues.length > 0 && (
            <div className="gi-grid">
              {issues.map((issue, i) => (
                <IssueCard key={issue.id} issue={issue} index={i} />
              ))}
            </div>
          )}
        </Container>
      </div>

      {/* ══════════════════════════════════════════════
          SCOPED STYLES
      ══════════════════════════════════════════════ */}
      <style>{`
        /* ── Global font for this page ── */
        .gi-hero, .gi-hero *,
        .gi-filter-bar, .gi-filter-bar *,
        .gi-body, .gi-body * {
          font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        }

        /* ── HERO ─────────────────────────────── */
        .gi-hero {
          position: relative;
          overflow: hidden;
          padding: 5.5rem 0 6.5rem;
        }

        .gi-hero-content {
          position: relative;
          z-index: 10;
          color: #fff;
        }

        .gi-hero-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.7);
          margin-bottom: 1.5rem;
        }
        .gi-eyebrow-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: #FF6EA0;
          box-shadow: 0 0 8px #FF6EA0;
          animation: eyeDotPulse 2.4s ease-in-out infinite;
        }
        @keyframes eyeDotPulse {
          0%,100% { opacity: 1; transform: scale(1); }
          50%     { opacity: 0.6; transform: scale(0.7); }
        }

        /* Two-line heading */
        .gi-hero-title {
          font-family: 'Cormorant Garamond', serif !important;
          font-size: clamp(4.5rem, 11vw, 8rem);
          line-height: 0.88;
          letter-spacing: -0.05em;
          font-weight: 700;
          color: #ffffff;
          margin: 0 0 1.5rem;
          filter: drop-shadow(0 0 40px rgba(210,30,100,0.3));
        }

        /* Gradient underline accent bar */
        .gi-hero-accent {
          width: 100px;
          height: 4px;
          border-radius: 2px;
          background: linear-gradient(90deg, #fff, rgba(255,110,160,0.6));
          margin-bottom: 1.5rem;
        }

        .gi-hero-desc {
          font-size: clamp(1rem, 2vw, 1.2rem);
          font-weight: 300;
          color: rgba(255,255,255,0.65);
          max-width: 400px;
          line-height: 1.6;
          margin: 0 0 2.2rem;
        }

        /* Stat pills row */
        .gi-hero-pills {
          display: flex;
          align-items: center;
          gap: 0;
        }
        .gi-pill {
          padding: 7px 18px;
          border-radius: 100px;
          font-size: 0.82rem;
          font-weight: 500;
          color: rgba(255,255,255,0.7);
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.12);
          backdrop-filter: blur(8px);
        }
        .gi-pill-highlight {
          padding: 7px 18px;
          border-radius: 100px;
          font-size: 0.82rem;
          font-weight: 600;
          color: #fff;
          background: rgba(255,255,255,0.12);
          border: 1px solid rgba(255,255,255,0.2);
          backdrop-filter: blur(8px);
        }
        .gi-pill-sep {
          width: 1px;
          height: 20px;
          background: rgba(255,255,255,0.15);
          margin: 0 10px;
        }

        /* ── Entrance animation ── */
        .gi-anim {
          opacity: 0;
          transform: translateY(20px);
          animation: giReveal 0.8s cubic-bezier(0.22,1,0.36,1) forwards;
          animation-delay: var(--delay, 0ms);
        }
        @keyframes giReveal {
          to { opacity: 1; transform: translateY(0); }
        }

        /* ── FILTER BAR ──────────────────────── */
        .gi-filter-bar {
          position: sticky;
          top: 0;
          z-index: 50;
          background: rgba(255,255,255,0.92);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-bottom: 1px solid rgba(0,0,0,0.06);
          padding: 14px 0;
        }
        .gi-filter-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
        }
        .gi-filter-left {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }
        .gi-filter-right {
          display: flex;
          align-items: center;
        }

        .gi-select-wrap {
          position: relative;
          display: inline-flex;
        }
        .gi-select {
          appearance: none;
          -webkit-appearance: none;
          background: #fff;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 8px 36px 8px 14px;
          font-size: 0.85rem;
          font-weight: 500;
          color: #1a1a1a;
          cursor: pointer;
          transition: border-color 0.2s, box-shadow 0.2s;
          font-family: inherit;
        }
        .gi-select:hover {
          border-color: #c0c0c0;
        }
        .gi-select:focus {
          outline: none;
          border-color: #B01858;
          box-shadow: 0 0 0 3px rgba(176,24,88,0.08);
        }
        .gi-select-caret {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 10px;
          color: #999;
          pointer-events: none;
        }

        .gi-clear-btn {
          background: none;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 8px 14px;
          font-size: 0.82rem;
          font-weight: 500;
          color: #777;
          cursor: pointer;
          transition: all 0.2s;
          font-family: inherit;
        }
        .gi-clear-btn:hover {
          color: #B01858;
          border-color: #B01858;
          background: rgba(176,24,88,0.04);
        }

        .gi-issue-count {
          font-size: 0.85rem;
          font-weight: 600;
          color: #333;
          padding: 7px 16px;
          border-radius: 8px;
          background: #f5f5f5;
          border: 1px solid #eee;
        }

        /* ── ISSUE GRID ──────────────────────── */
        .gi-body {
          padding: 2.5rem 0 5rem;
          background: #fafafa;
          min-height: 50vh;
        }

        .gi-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 18px;
        }

        /* ── Card ── */
        .gi-card {
          display: flex;
          flex-direction: column;
          padding: 22px 24px;
          background: #fff;
          border: 1px solid #eee;
          border-radius: 14px;
          text-decoration: none;
          color: inherit;
          transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
          animation: cardIn 0.5s cubic-bezier(0.22,1,0.36,1) both;
        }
        @keyframes cardIn {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .gi-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 32px rgba(0,0,0,0.08);
          border-color: #ddd;
        }

        .gi-card-repo {
          display: inline-block;
          font-size: 0.72rem;
          font-weight: 600;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: #B01858;
          background: rgba(176,24,88,0.06);
          padding: 3px 10px;
          border-radius: 6px;
          margin-bottom: 12px;
          align-self: flex-start;
        }

        .gi-card-title {
          font-size: 0.95rem;
          font-weight: 600;
          line-height: 1.45;
          color: #1a1a1a;
          margin: 0 0 auto;
          padding-bottom: 14px;
        }
        .gi-card-title p { margin: 0; }

        .gi-card-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 14px;
          border-top: 1px solid #f0f0f0;
        }

        .gi-card-arrow {
          font-size: 1.1rem;
          color: #ccc;
          transition: color 0.2s, transform 0.2s;
        }
        .gi-card:hover .gi-card-arrow {
          color: #B01858;
          transform: translateX(3px);
        }

        /* ── Difficulty badge ── */
        .gi-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 3px 10px;
          border-radius: 100px;
          font-size: 0.72rem;
          font-weight: 600;
          letter-spacing: 0.02em;
          white-space: nowrap;
        }
        .gi-badge-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        /* ── Skeleton ── */
        .gi-skeleton {
          padding: 22px 24px;
          background: #fff;
          border: 1px solid #eee;
          border-radius: 14px;
          animation: skelFade 1.2s ease-in-out infinite alternate;
        }
        @keyframes skelFade {
          from { opacity: 0.6; }
          to   { opacity: 1; }
        }
        .gi-skel-repo {
          width: 100px; height: 18px;
          border-radius: 6px; background: #f0f0f0;
          margin-bottom: 14px;
        }
        .gi-skel-title {
          width: 100%; height: 14px;
          border-radius: 4px; background: #f0f0f0;
          margin-bottom: 8px;
        }
        .gi-skel-short { width: 60%; }
        .gi-skel-badge {
          width: 80px; height: 20px;
          border-radius: 10px; background: #f0f0f0;
          margin-top: 14px;
        }

        /* ── Empty / Error state ── */
        .gi-empty {
          text-align: center;
          padding: 5rem 1rem;
        }
        .gi-empty-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
          opacity: 0.5;
        }
        .gi-empty-text {
          font-size: 1rem;
          color: #666;
          margin: 0 0 1.5rem;
        }
        .gi-empty-btn {
          padding: 10px 24px;
          border-radius: 8px;
          border: 1px solid #B01858;
          background: transparent;
          color: #B01858;
          font-size: 0.88rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          font-family: inherit;
        }
        .gi-empty-btn:hover {
          background: #B01858;
          color: #fff;
        }

        /* ── Mobile ── */
        @media (max-width: 640px) {
          .gi-hero { padding: 3.5rem 0 4rem; }
          .gi-hero-title { font-size: clamp(3rem, 14vw, 5rem); }
          .gi-filter-inner { flex-direction: column; align-items: flex-start; }
          .gi-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </>
  );
}
