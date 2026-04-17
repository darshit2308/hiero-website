"use client";

import Image from "next/image";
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
      className="relative py-24 sm:py-32 overflow-hidden"
      style={{
        background: "linear-gradient(to bottom, #FAFAF9, #F6F4F2)",
      }}>
      {/* Ambient glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1000px] h-[300px] bg-[#B81A56]/5 blur-[120px] rounded-[100%] pointer-events-none"
        aria-hidden="true"
      />

      <div className="container mx-auto relative z-10">
        {/* Header */}
        <div className="text-center max-w-4xl mx-auto mb-16 sm:mb-24">
          <h2 className="text-4xl sm:text-5xl lg:text-[56px] font-medium mb-6 text-[#1A1F2E] tracking-tight">
            {data.heading}
          </h2>

          <div className="text-base sm:text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
            <RichText markdown={data.text} />
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-10 w-full">
          {data.points.map((point, index) => {
            const parts = point.heading.split("**");

            const firstPeriodIndex = point.text.indexOf(".");
            const summary =
              firstPeriodIndex !== -1
                ? point.text.substring(0, firstPeriodIndex + 1)
                : point.text;
            const details =
              firstPeriodIndex !== -1
                ? point.text.substring(firstPeriodIndex + 1).trim()
                : "";

            return (
              <div
                key={index}
                className="group relative rounded-[24px] p-8 sm:p-10 
                border border-gray-100 
                bg-white/80 backdrop-blur-[6px]
                shadow-sm transition-all duration-500 
                hover:shadow-[0_25px_60px_-20px_rgba(184,26,86,0.18)] 
                transform group-hover:-translate-y-2 group-hover:scale-[1.015] 
                flex flex-col cursor-default overflow-hidden">
                {/* Light overlay */}
                <div
                  className="absolute inset-0 rounded-[24px] pointer-events-none 
                  bg-gradient-to-br from-white/60 via-transparent to-transparent opacity-40"
                />

                {/* Border glow */}
                <div
                  className="absolute inset-0 rounded-[24px] 
                  border border-transparent group-hover:border-[#B81A56]/20 
                  transition-colors duration-500 pointer-events-none"
                />

                {/* Left guide line */}
                <div
                  className="absolute left-0 top-0 bottom-0 w-[2px] 
                  bg-gradient-to-b from-transparent via-[#B81A56]/10 to-transparent 
                  opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                />

                {/* Top accent */}
                <div
                  className="absolute top-0 left-0 w-full h-[4px] 
                  bg-gradient-to-r from-[#D92D6A] to-[#B81A56] 
                  opacity-0 transform origin-left scale-x-0 
                  group-hover:scale-x-100 group-hover:opacity-100 
                  transition-all duration-500 ease-out"
                />

                {/* Corner glow */}
                <div
                  className="absolute -top-24 -right-24 w-48 h-48 
                  bg-[#B81A56]/5 rounded-full blur-3xl 
                  opacity-0 group-hover:opacity-100 
                  transition-opacity duration-700 pointer-events-none"
                />

                {/* Header */}
                <div className="relative z-10 flex items-center gap-4 mb-5">
                  <div
                    className="relative flex-shrink-0 w-12 h-12 flex items-center justify-center rounded-2xl 
                    bg-gradient-to-br from-[#B81A56]/10 to-[#B81A56]/5 
                    border border-[#B81A56]/10 
                    transition-all duration-500 
                    group-hover:scale-110 group-hover:rotate-3 
                    group-hover:shadow-[0_10px_25px_rgba(184,26,86,0.2)]">
                    <Image
                      src={point.icon}
                      alt=""
                      width={24}
                      height={24}
                      className="w-5 h-5 sm:w-6 sm:h-6 object-contain"
                      aria-hidden="true"
                    />
                  </div>

                  <h3 className="text-xl sm:text-2xl font-medium text-[#1A1F2E]">
                    {parts.map((part, i) =>
                      i % 2 === 1 ? (
                        <strong
                          key={i}
                          className="text-[#B81A56] font-semibold">
                          {part}
                        </strong>
                      ) : (
                        <span key={i}>{part}</span>
                      ),
                    )}
                  </h3>
                </div>

                {/* Body */}
                <div className="relative z-10 flex-grow">
                  <p
                    className="text-gray-600 text-[15px] sm:text-base leading-relaxed 
                    transition-all duration-300 
                    group-hover:text-[#1A1F2E] group-hover:tracking-[0.01em]">
                    {summary}
                  </p>

                  {details && (
                    <div className="grid grid-rows-[0fr] group-hover:grid-rows-[1fr] transition-[grid-template-rows] duration-500 ease-in-out">
                      <div className="overflow-hidden opacity-0 group-hover:opacity-100 transition-opacity duration-500 ease-in-out delay-100">
                        <p className="text-gray-500 text-[15px] sm:text-base leading-relaxed pt-3">
                          {details}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
