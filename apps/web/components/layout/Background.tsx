/**
 * Fixed decorative background: animated aurora blobs + a fading grid.
 * Pure CSS animation (no JS), so it stays a server component.
 */
export function Background() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Aurora blobs */}
      <div className="aurora-a absolute -top-40 left-[15%] h-[42rem] w-[42rem] rounded-full bg-emerald-500/20 blur-[130px]" />
      <div className="aurora-b absolute top-1/3 -right-40 h-[38rem] w-[38rem] rounded-full bg-cyan-500/15 blur-[130px]" />
      <div className="aurora-c absolute -bottom-40 left-0 h-[34rem] w-[34rem] rounded-full bg-violet-500/12 blur-[130px]" />

      {/* Fading grid */}
      <div
        className="absolute inset-0 [background-image:linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] [background-size:46px_46px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]"
      />
    </div>
  );
}
