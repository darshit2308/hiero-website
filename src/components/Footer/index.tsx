import Container from "@/components/Container";

export default function Footer() {
  return (
    <footer className="relative bg-[#0B0C10] pt-14 pb-12 sm:pt-20 sm:pb-16 overflow-hidden">

      {/* ── Top Border Glow ── */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#B81A56]/50 to-transparent" />

      {/* ── Ambient Glow Layers ── */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[200px] bg-[#B81A56]/[0.06] blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[160px] bg-purple-500/[0.05] blur-[120px] pointer-events-none" />

      {/* ── Subtle Grid Texture ── */}
      <div className="absolute inset-0 opacity-[0.04] bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:40px_40px]" />

      <Container>
        <div className="flex flex-col items-center justify-center text-center relative z-10">

          {/* ── Logo + Brand ── */}
          <div className="group flex items-center gap-3 mb-10 cursor-default">

            <img
              src="/images/Hiero-Favicon.svg"
              alt="Hiero Logo"
              className="w-7 h-7 grayscale group-hover:grayscale-0 transition-all duration-500 group-hover:scale-110"
            />

            <span className="text-white text-xl font-semibold tracking-tight relative">
              Hiero

              {/* underline animation */}
              <span className="absolute left-0 -bottom-1 w-0 h-[1px] bg-gradient-to-r from-[#B81A56] to-purple-400 group-hover:w-full transition-all duration-500" />
            </span>
          </div>

          {/* ── Divider ── */}
          <div className="w-full max-w-[500px] h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent mb-8" />

          {/* ── Legal Text ── */}
          <p className="text-[13px] sm:text-[14px] text-white/50 leading-relaxed max-w-2xl font-light tracking-wide">
            © {new Date().getFullYear()} <span className="text-white/80 font-medium">Hiero</span>, 
            a Series of LF Projects, LLC.
          </p>

          <p className="mt-2 text-[13px] sm:text-[14px] text-white/40 leading-relaxed max-w-2xl font-light tracking-wide">
            For terms of use, trademark policy, and project guidelines, visit{" "}
            <a
              href="https://lfprojects.org"
              target="_blank"
              rel="noreferrer noopener"
              className="relative inline-block text-white/70 hover:text-white transition-all duration-300 group"
            >
              LF Projects
              <span className="absolute left-0 -bottom-0.5 w-0 h-[1px] bg-white group-hover:w-full transition-all duration-300" />
            </a>
            .
          </p>

          {/* ── Bottom Tagline ── */}
          <p className="mt-6 text-xs text-white/30 tracking-widest uppercase">
            Built for the future of open systems
          </p>

        </div>
      </Container>
    </footer>
  );
}