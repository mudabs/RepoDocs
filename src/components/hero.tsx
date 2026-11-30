const Hero = () => {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center text-center">
      <p className="mb-6 flex items-center gap-3 text-[0.7rem] font-semibold tracking-[0.22em] text-[hsl(var(--muted-foreground))] uppercase">
        <span className="h-px w-8 bg-[hsl(var(--border))]" aria-hidden />
        Field notes for any GitHub repository
        <span className="h-px w-8 bg-[hsl(var(--border))]" aria-hidden />
      </p>
      <h1 className="text-[clamp(2.4rem,8vw,4.25rem)] leading-[1.04] font-medium tracking-tight text-[hsl(var(--foreground))]">
        See how any codebase{" "}
        <em className="text-[hsl(var(--neo-link))]">fits together</em>
      </h1>
    </div>
  );
};

export default Hero;
