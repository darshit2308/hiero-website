"use client";

import RichText from "@/components/RichText";

interface Point {
  heading: string;
  text: string;
  icon: string;
}

interface WhatIsHieroData {
  heading: string;
  text: string;
  points: Point[];
}

interface WhatIsHieroSectionProps {
  data: WhatIsHieroData;
}

export default function WhatIsHieroSection({ data }: WhatIsHieroSectionProps) {
  return (
    <section 
      id="what-is-hiero" 
      className="relative py-16 sm:py-24 overflow-hidden"
      style={{ background: "#FAFAF9" }} 
    >
      {/* Decorative soft top gradient bleed to match the design */}
      <div 
        className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-40 bg-red/5 blur-[100px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header Section (Centered) */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <h2 className="text-4xl sm:text-5xl lg:text-[56px] font-medium mb-6 text-[#1A1F2E] tracking-tight">
            {data.heading}
          </h2>
          <div className="text-base sm:text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
            <RichText markdown={data.text} />
          </div>
        </div>

        {/* 3-Column Grid for Cards (The key fix!) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-[1200px] mx-auto">
          {data.points.map((point, index) => {
            const parts = point.heading.split('**');

            return (
              <div
                key={index}
                className="bg-white rounded-[20px] p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col transition-shadow duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]"
              >
                {/* Card Header (Icon + Title) */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center">
                    <img
                      src={point.icon}
                      alt=""
                      className="w-full h-full object-contain"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-medium text-[#1A1F2E]">
                    {parts.map((part, i) =>
                      i % 2 === 1 ? (
                        <strong key={i} className="text-red font-semibold">
                          {part}
                        </strong>
                      ) : (
                        <span key={i}>{part}</span>
                      )
                    )}
                  </h3>
                </div>
                
                {/* Card Body */}
                <p className="text-gray-600 text-[15px] sm:text-base leading-relaxed">
                  {point.text}
                </p>
              </div>
            );
          })}
        </div>
        
      </div>
    </section>
  );
}