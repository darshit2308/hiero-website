"use client";

interface DifficultyLink {
  label: string;
  description: string;
  href: string;
}

interface IssueJumpData {
  heading: string;
  text: string;
  difficulties: DifficultyLink[];
}

interface IssueJumpSectionProps {
  data: IssueJumpData;
}

export default function IssueJumpSection({ data }: IssueJumpSectionProps) {
  return (
    <div id="contribute" className="bg-white">
      <div className="container pt-[40px] pb-[40px] sm:pt-[60px] sm:pb-[120px]">

        <div className="mb-12 sm:mb-16">
          <h2 className="text-4xl sm:text-5xl lg:text-[56px] font-medium mb-6 text-[#1A1F2E] tracking-tight">
            {data.heading}
          </h2>
          <div className="text-base sm:text-lg text-gray-600 leading-relaxed max-w-3xl flex items-start gap-3">
            <span className="text-xl mt-1 text-[#B81A56]">↗</span>
            <p>{data.text}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 items-stretch">
          {data.difficulties.map((item, i) => (
            <IssueCard key={i} item={item} index={i} />
          ))}
        </div>

      </div>
    </div>
  );
}

function IssueCard({ item, index }: { item: DifficultyLink; index: number }) {
  const num = String(index + 1).padStart(2, "0");

  return (
    <a
      href={item.href}
      target="_blank"
      rel="noopener noreferrer"
      // Added a strong baseline shadow
      className="group relative flex flex-col bg-white border border-gray-200 shadow-[0_6px_24px_-12px_rgba(0,0,0,0.1)] rounded-3xl p-8 hover:shadow-[0_20px_40px_-15px_rgba(184,26,86,0.15)] hover:-translate-y-1 transition-all duration-300 no-underline text-[#1A1F2E] h-full overflow-hidden"
    >
      {/* ── GRID BACKGROUND: Faintly visible by default (opacity-30) ── */}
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

      {/* Static Top Left Thin Line */}
      <div className="absolute left-0 top-0 w-[5px] h-28 bg-[#B81A56] rounded-tl-3xl z-10" />
      
      {/* Animated Line that shoots from bottom to up on hover */}
      <div className="absolute left-0 bottom-0 w-[5px] h-full bg-[#B81A56] rounded-l-3xl origin-bottom scale-y-0 group-hover:scale-y-100 transition-transform duration-500 ease-out z-10" />

      {/* ── TOP ROW: Number Badge & Corner Decor ── */}
      <div className="relative z-10 flex justify-between items-start mb-8">
        
        {/* Number Badge with permanent shadow */}
        <div className="bg-[#B81A56] text-white rounded-[14px] w-12 h-12 flex items-center justify-center font-bold text-lg shadow-[0_4px_12px_rgba(184,26,86,0.3)] transition-transform duration-300 group-hover:scale-110">
          {num}
        </div>
        
        {/* Top Right Decorative SVG Nodes - Now visible by default as a watermark */}
        <div className="text-[#B81A56] opacity-30 mt-1 mr-1 transition-all duration-500 group-hover:opacity-100 group-hover:-translate-x-1 group-hover:translate-y-1">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor">
              <path d="M12 12H28V28" strokeWidth="1.5" />
              <rect x="9" y="9" width="6" height="6" fill="currentColor" stroke="none" />
              <rect x="25" y="9" width="6" height="6" fill="currentColor" stroke="none" />
              <rect x="25" y="25" width="6" height="6" fill="currentColor" stroke="none" />
            </svg>
        </div>
      </div>

      <h3 className="relative z-10 text-2xl font-bold mb-4 tracking-tight group-hover:text-[#B81A56] transition-colors duration-300">
        {item.label}
      </h3>

      <p className="relative z-10 text-gray-600 text-[15px] sm:text-base leading-relaxed mb-10 flex-grow">
        {item.description}
      </p>

      <div className="relative z-10 mt-auto flex flex-col gap-6">
        
        {/* Browse Issues Text */}
        <div className="text-[#B81A56] text-[13px] font-bold tracking-widest uppercase flex items-center gap-1 group-hover:gap-2 transition-all duration-300">
          BROWSE ISSUES <span className="text-lg leading-none">→</span>
        </div>

        {/* PROGRESS BARS */}
        <div className="flex gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className={`h-2 w-full rounded-full transition-colors duration-300 ${
                i <= index ? "bg-[#B81A56]" : "bg-gray-100 group-hover:bg-gray-200"
              }`}
            />
          ))}
        </div>
      </div>
    </a>
  );
}