export function AuthBackground() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="from-accent/40 to-background absolute inset-0 bg-gradient-to-br" />
      <div className="bg-secondary/40 absolute -top-40 -left-40 size-96 rounded-full opacity-60 blur-[100px]" />
      <div className="bg-primary/30 absolute top-1/2 right-1/4 size-64 rounded-full opacity-40 blur-[80px]" />
    </div>
  );
}
