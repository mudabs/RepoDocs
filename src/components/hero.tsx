const Hero = () => {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center text-center">
      <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--neo-panel))] px-3 py-1 text-xs font-medium text-[hsl(var(--neo-soft-text))] shadow-sm">
        <span
          className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--neo-button))]"
          aria-hidden
        />
        Architecture diagrams for GitHub repositories
      </span>
      <h1 className="text-[clamp(2.25rem,8vw,4rem)] leading-[1.05] font-semibold tracking-tight text-[hsl(var(--foreground))]">
        See how any codebase{" "}
        <span className="text-[hsl(var(--neo-button))]">fits together</span>
      </h1>
    </div>
  );
};

export default Hero;
