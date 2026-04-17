"use client";

import repoStats from "@/data/repository_stats.json";

interface RepoItem {
  name: string;
  description: string;
  link: string;
}

interface ReposData {
  heading: string;
  text: string;
  repos: RepoItem[];
}

interface ReposGridProps {
  data: ReposData;
}

type RepoStats = Partial<Record<string, { stars: number }>>;

const VISIBLE_COUNT = 3;

export default function ReposGrid({ data }: ReposGridProps) {
  const statsMap = new Map(
    Object.entries(repoStats as RepoStats)
      .filter((entry): entry is [string, { stars: number }] => entry[1] != null)
      .map(([key, val]) => [key, val.stars]),
  );

  const getStars = (name: string): number => statsMap.get(name) ?? 0;

  const sortedRepos = [...data.repos]
    .sort((a, b) => getStars(b.name) - getStars(a.name))
    .slice(0, VISIBLE_COUNT);

  return (
    <div id="repos" className="bg-white">
      <div className="container pt-[40px] pb-[40px] sm:pt-[60px] sm:pb-[120px]">
        
        {/* ── HEADER ── */}
        <div className="mb-12 sm:mb-16">
          <h2 className="text-4xl sm:text-5xl lg:text-[56px] font-medium mb-6 text-[#1A1F2E] tracking-tight">
            {data.heading}
          </h2>
          <div className="text-base sm:text-lg text-gray-600 leading-relaxed max-w-3xl flex items-start gap-3">
            <span className="text-xl mt-1 text-[#B81A56]">↗</span>
            <p className="whitespace-pre-line">{data.text}</p>
          </div>
        </div>

        {/* ── REPO ROWS ── */}
        <div className="flex flex-col gap-5">
          {sortedRepos.map((repo, index) => (
            <RepoRow
              key={repo.name}
              repo={repo}
              stars={getStars(repo.name)}
              index={index}
            />
          ))}
        </div>

        {/* ── VIEW MORE ── */}
        <div className="mt-12 text-center">
          <a
            href="https://github.com/orgs/hiero-ledger/repositories"
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-2 text-[#B81A56] hover:text-[#8C1040] text-[15px] font-bold tracking-widest uppercase underline-offset-4 transition-colors group"
          >
            VIEW ALL REPOSITORIES 
            <span className="text-lg transition-transform group-hover:translate-x-1">→</span>
          </a>
        </div>

      </div>
    </div>
  );
}

function RepoRow({ repo, stars, index }: { repo: RepoItem; stars: number; index: number }) {
  return (
    <a
      href={repo.link}
      target="_blank"
      rel="noreferrer noopener"
      className="group relative flex flex-col md:flex-row md:items-center justify-between bg-white border border-[#B81A56]/10 shadow-[0_4px_20px_-10px_rgba(184,26,86,0.08)] rounded-[20px] p-6 sm:p-8 hover:shadow-[0_20px_40px_-15px_rgba(184,26,86,0.15)] hover:-translate-y-1 transition-all duration-500 no-underline text-[#1A1F2E] gap-6 overflow-hidden"
    >
      {/* ── DEFAULT AMBIENT WASH ── */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#B81A56]/[0.02] to-transparent pointer-events-none" />

      {/* ── GRID BACKGROUND ── */}
      <div
        className="absolute inset-0 pointer-events-none opacity-30 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          backgroundImage: `
            linear-gradient(rgba(184,26,86,0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(184,26,86,0.06) 1px, transparent 1px)
          `,
          backgroundSize: "24px 24px",
        }}
        aria-hidden="true"
      />

      {/* ── STATIC LEFT BORDER TAB ── */}
      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[4px] h-12 bg-[#B81A56] opacity-40 rounded-r-md group-hover:opacity-0 transition-opacity duration-300" />
      
      {/* ── ANIMATED LEFT BORDER ── */}
      <div className="absolute left-0 bottom-0 w-[4px] h-full bg-[#B81A56] origin-bottom scale-y-0 group-hover:scale-y-100 transition-transform duration-500 ease-out z-10" />

      {/* ── LEFT: Name & Micro-interaction ── */}
      <div className="relative z-10 md:w-[35%] flex flex-col justify-center">
        <div className="flex items-center gap-2 text-[10px] font-bold tracking-widest uppercase text-[#B81A56]/80 group-hover:text-[#B81A56] transition-colors duration-300 mb-2">
          <span className={`w-1.5 h-1.5 rounded-full ${index === 0 ? "bg-[#B81A56] animate-pulse" : "bg-[#B81A56] opacity-40 group-hover:opacity-100"}`} />
          {index === 0 ? "RECOMMENDED START" : "CORE REPOSITORY"}
        </div>
        
        <div className="font-semibold text-xl tracking-tight text-[#1A1F2E] transition-colors duration-300 group-hover:text-[#B81A56]">
          {repo.name}
        </div>
      </div>

      {/* ── CENTER: Description ── */}
      <div className="relative z-10 md:w-[45%] text-gray-600 text-[15px] sm:text-base leading-relaxed transition-colors duration-300 group-hover:text-gray-900">
        {repo.description}
      </div>

      {/* ── RIGHT: Stars + Outlined Button ── */}
      <div className="relative z-10 md:w-[20%] flex items-center justify-between md:justify-end gap-6">
        
        <div className="flex items-center gap-1.5 text-gray-500 text-sm font-medium transition-colors duration-300 group-hover:text-[#B81A56]">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
          <span>{stars}</span>
        </div>

        {/* OPEN BUTTON - Now uses isolated hover logic (`hover:` and `group/btn`) */}
        <div className="group/btn flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#B81A56]/40 bg-[#B81A56]/5 text-[#B81A56] font-semibold text-[13px] tracking-wide transition-all duration-300 hover:bg-[#B81A56] hover:text-white hover:border-[#B81A56]">
          OPEN
          <span className="text-lg leading-none transform transition-transform group-hover/btn:translate-x-1">→</span>
        </div>

      </div>
    </a>
  );
}