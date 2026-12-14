export function UniverseBackground({ children, className = "" }) {
  return (
    <div
      className={`relative min-h-screen overflow-x-clip bg-background text-foreground ${className}`}
    >
      {/* ---------------- CONTINUOUS MULTI-ORBIT UNIVERSE BACKDROP ---------------- */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {/* Subtle brand-tinted ambient wash at top-center */}
        <div
          className="absolute top-0 left-1/2 h-[480px] w-[860px] -translate-x-1/2 rounded-full blur-3xl"
          style={{
            backgroundColor:
              "color-mix(in srgb, var(--brand-accent, #f59e0b) 8%, transparent)",
          }}
        />

        {/* Upper-Center Multi-Orbit System */}
        <div className="absolute top-[220px] left-1/2 -translate-x-1/2 -translate-y-1/2">
          {/* Orbit 1: Inner tight dashed ring with glowing Brand & Rose nodes */}
          <div className="relative h-[420px] w-[420px] animate-[spin_65s_linear_infinite] rounded-full border border-dashed border-foreground/10 md:h-[540px] md:w-[540px]">
            <span
              className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full"
              style={{
                backgroundColor: "var(--brand-accent, #f59e0b)",
                boxShadow: "0 0 14px var(--brand-accent, #f59e0b)",
              }}
            />
            <span className="absolute right-12 bottom-10 h-2 w-2 rounded-full bg-rose-400 shadow-[0_0_10px_rgba(251,113,133,0.85)]" />
          </div>

          {/* Orbit 2: Mid solid hairline ring with glowing Sky & Brand nodes */}
          <div className="absolute top-1/2 left-1/2 h-[680px] w-[680px] -translate-x-1/2 -translate-y-1/2 animate-[spin_105s_linear_infinite_reverse] rounded-full border border-foreground/[0.07] md:h-[860px] md:w-[860px]">
            <span className="absolute top-1/2 -right-1.5 h-3 w-3 -translate-y-1/2 rounded-full bg-sky-400 shadow-[0_0_14px_rgba(56,189,248,0.9)]" />
            <span
              className="absolute top-16 left-24 h-2 w-2 rounded-full"
              style={{
                backgroundColor: "var(--brand-accent, #f59e0b)",
                boxShadow: "0 0 10px var(--brand-accent, #f59e0b)",
              }}
            />
          </div>

          {/* Orbit 3: Wide dotted ring with glowing Emerald & Sky nodes */}
          <div className="absolute top-1/2 left-1/2 h-[980px] w-[980px] -translate-x-1/2 -translate-y-1/2 animate-[spin_145s_linear_infinite] rounded-full border border-dotted border-foreground/10 md:h-[1240px] md:w-[1240px]">
            <span className="absolute bottom-24 left-24 h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.85)]" />
            <span className="absolute top-28 right-28 h-2 w-2 rounded-full bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.8)]" />
          </div>

          {/* Orbit 4: Outer horizon ring */}
          <div className="absolute top-1/2 left-1/2 h-[1320px] w-[1320px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-foreground/[0.045] md:h-[1680px] md:w-[1680px]" />
        </div>

        {/* Lower-Offset Secondary Planetary System */}
        <div className="absolute top-[68%] -right-48 -translate-y-1/2 opacity-90">
          <div className="relative h-[520px] w-[520px] animate-[spin_90s_linear_infinite] rounded-full border border-dashed border-foreground/[0.08] md:h-[720px] md:w-[720px]">
            <span
              className="absolute top-1/2 -left-1.5 h-2.5 w-2.5 -translate-y-1/2 rounded-full"
              style={{
                backgroundColor: "var(--brand-accent, #f59e0b)",
                boxShadow: "0 0 12px var(--brand-accent, #f59e0b)",
              }}
            />
          </div>
          <div className="absolute top-1/2 left-1/2 h-[820px] w-[820px] -translate-x-1/2 -translate-y-1/2 animate-[spin_130s_linear_infinite_reverse] rounded-full border border-dotted border-foreground/[0.08] md:h-[1080px] md:w-[1080px]">
            <span className="absolute bottom-20 left-32 h-2.5 w-2.5 rounded-full bg-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.85)]" />
          </div>
        </div>

        {/* Subtle Glowing Starlight Nodes */}
        <span
          className="absolute top-[16%] left-[14%] h-1.5 w-1.5 rounded-full"
          style={{
            backgroundColor:
              "color-mix(in srgb, var(--brand-accent, #f59e0b) 70%, transparent)",
            boxShadow: "0 0 8px var(--brand-accent, #f59e0b)",
          }}
        />
        <span className="absolute top-[24%] right-[16%] h-1.5 w-1.5 rounded-full bg-sky-400/70 shadow-[0_0_8px_rgba(56,189,248,0.7)]" />
        <span className="absolute top-[62%] left-[20%] h-1.5 w-1.5 rounded-full bg-emerald-400/60 shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
        <span
          className="absolute top-[78%] right-[24%] h-1.5 w-1.5 rounded-full"
          style={{
            backgroundColor:
              "color-mix(in srgb, var(--brand-accent, #f59e0b) 60%, transparent)",
            boxShadow: "0 0 8px var(--brand-accent, #f59e0b)",
          }}
        />
      </div>

      {/* All sections render cleanly above the shared Universe */}
      <div className="relative z-10 flex min-h-screen flex-col">{children}</div>
    </div>
  );
}

export default UniverseBackground;
