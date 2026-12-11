"use client";

export function TempleHUD({ prompt }: { prompt: string | null }) {
  if (!prompt) return null;
  return (
    <div className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 rounded-full border border-amber-200/20 bg-[#17130f]/85 px-5 py-3 text-sm text-amber-50 shadow-xl backdrop-blur">
      <span className="mr-2 rounded border border-amber-100/30 px-2 py-1 font-semibold text-amber-200">E</span>
      {prompt}
    </div>
  );
}
