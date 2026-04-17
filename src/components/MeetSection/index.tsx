"use client";

import RichText from "@/components/RichText";

interface MeetCall {
  name: string;
  description: string;
  registerLink: string;
  schedule?: string;
}

interface MeetData {
  heading: string;
  text: string;
  calls: MeetCall[];
}

interface MeetSectionProps {
  data: MeetData;
}

const VISIBLE_COUNT = 9;

export default function MeetSection({ data }: MeetSectionProps) {
  const visibleCalls = data.calls.slice(0, VISIBLE_COUNT);

  return (
    <div id="meet" className="anchor">
      <div className="bg-white">
        <div className="container pt-[40px] pb-[40px] sm:pt-[60px] sm:pb-[120px]">
          
          {/* ── Heading ── */}
          <div className="mb-12 sm:mb-16">
            <h2 className="text-4xl sm:text-5xl lg:text-[56px] font-medium mb-6 text-[#1A1F2E] tracking-tight">
              {data.heading}
            </h2>
            <div className="text-base sm:text-lg text-gray-600 leading-relaxed max-w-3xl space-y-4">
              <RichText markdown={data.text} />
            </div>
          </div>

          {/* ── CALL CARDS ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch">
            {visibleCalls.map((call, i) => (
              <a
                key={i}
                href={call.registerLink}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={`Register for ${call.name} (opens in new tab)`}
                // Premium default styling: warm shadow and tinted border
                className="group relative flex flex-col bg-white border border-[#B81A56]/10 shadow-[0_4px_20px_-10px_rgba(184,26,86,0.08)] rounded-[24px] p-8 hover:shadow-[0_20px_40px_-15px_rgba(184,26,86,0.15)] hover:-translate-y-1 transition-all duration-500 no-underline text-[#1A1F2E] h-full overflow-hidden"
              >
                {/* ── DEFAULT AMBIENT WASH ── */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#B81A56]/[0.02] to-transparent pointer-events-none" />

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
                <div className="absolute left-0 top-12 w-[4px] h-12 bg-[#B81A56] opacity-40 rounded-r-md group-hover:opacity-0 transition-opacity duration-300" />
                
                {/* ── ANIMATED LEFT BORDER (shoots up on hover) ── */}
                <div className="absolute left-0 bottom-0 w-[4px] h-full bg-[#B81A56] origin-bottom scale-y-0 group-hover:scale-y-100 transition-transform duration-500 ease-out z-10" />

                {/* Title */}
                <h3 className="relative z-10 text-2xl font-semibold mb-4 tracking-tight transition-colors duration-300 group-hover:text-[#B81A56]">
                  {call.name}
                </h3>
                
                {/* Description */}
                <p className="relative z-10 text-gray-600 text-[15px] sm:text-base leading-relaxed mb-6 transition-colors duration-300 group-hover:text-gray-900">
                  {call.description}
                </p>

                {/* Schedule Row */}
                {call.schedule && (
                  <div className="relative z-10 flex items-center gap-2 text-sm text-gray-600 mb-8 transition-colors duration-300 group-hover:text-gray-800">
                    <svg 
                      width="16" height="16" viewBox="0 0 24 24" 
                      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" 
                      // Calendar icon lights up pink on hover!
                      className="text-[#B81A56]/50 group-hover:text-[#B81A56] transition-colors duration-300"
                    >
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                      <line x1="16" y1="2" x2="16" y2="6"></line>
                      <line x1="8" y1="2" x2="8" y2="6"></line>
                      <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                    <span>
                      <strong className="font-semibold text-[#1A1F2E]">Schedule:</strong> {call.schedule}
                    </span>
                  </div>
                )}

                {/* Spacer to push the button to the bottom of the card */}
                <div className="relative z-10 mt-auto"></div>

                {/* Register Button - Highly styled by default, isolates hover using `group/btn` */}
                <div className="relative z-10 w-full flex items-center justify-center gap-2 py-3.5 rounded-xl border border-[#B81A56]/30 bg-[#B81A56]/5 text-[#B81A56] font-semibold transition-all duration-300 hover:bg-[#B81A56] hover:text-white hover:border-[#B81A56] group/btn">
                  Register
                  <svg 
                    width="14" height="14" viewBox="0 0 24 24" 
                    fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" 
                    className="transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                  >
                    <line x1="7" y1="17" x2="17" y2="7"></line>
                    <polyline points="7 7 17 7 17 17"></polyline>
                  </svg>
                </div>
              </a>
            ))}
          </div>

          {/* ── Footer Link ── */}
          <div className="mt-12 text-center">
            <a
              href="https://zoom-lfx.platform.linuxfoundation.org/meetings/hiero?view=month"
              target="_blank"
              rel="noreferrer noopener"
              aria-label="View all community calls on LFX Calendar (opens in new tab)"
              className="text-[#B81A56] hover:text-[#8C1040] text-lg font-medium underline transition-colors"
            >
              View all community calls →
            </a>
          </div>
          
        </div>
      </div>
    </div>
  );
}