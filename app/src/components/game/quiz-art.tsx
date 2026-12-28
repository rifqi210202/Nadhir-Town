// The studio of the quiz: red curtains, a big screen in a frame of bulbs, and spotlights. Everything is drawn here, no picture files.
import clsx from "clsx";
import type { ReactNode } from "react";
import type { Look } from "@/game/catalog";

/** The host is made up. */
export const HOST: { name: string; look: Look } = { name: "Bang Kuis", look: { skin: "#c98a55", hairColor: "#24292b", face: "grin", hair: "spiky", beard: "none", hat: "nohat", glasses: "round", top: "flannel", bottom: "black", shoes: "sneakers" } };

const bulbs = (n: number) => Array.from({ length: n }, (_, i) => (i + 0.5) / n);
/** The screen. What is asked goes inside. `mood` colors the lights after an answer. */
export function Studio({ mood = "play", className, children }: { mood?: "play" | "right" | "wrong"; className?: string; children?: ReactNode }) {
  const glow = mood === "right" ? "#7dff8a" : mood === "wrong" ? "#ff7a6a" : "#7fb6ff", dot = "absolute size-2 -translate-1/2 rounded-pill sm:size-2.5";
  return (
    <div className={clsx("relative overflow-hidden rounded-md border-3 border-hud bg-[#2a0f4d] px-[7%] pt-[4%] pb-[5%]", className)}>
      <svg aria-hidden viewBox="0 0 320 180" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <defs><linearGradient id="quiz-wall" x2="0" y2="1"><stop stopColor="#1a2f86" /><stop offset=".72" stopColor="#6a2a9c" /><stop offset="1" stopColor="#a83a94" /></linearGradient><linearGradient id="quiz-cloth" x2="0" y2="1"><stop stopColor="#ff5a4a" /><stop offset=".5" stopColor="#d4261c" /><stop offset="1" stopColor="#7d0f12" /></linearGradient></defs>
        <path d="M0 0H320V180H0Z" fill="url(#quiz-wall)" /><path d="M0 150H320V180H0Z" fill="#3b1666" /><path d="M0 150H320" stroke="#ffd23f" strokeWidth="2" opacity=".7" />
        {[40, 110, 210, 280].map((x, i) => <path key={x} d={`M${x - 5} 0h10L${x + (i < 2 ? 70 : -30)} 180h-40Z`} fill={glow} opacity=".16" />)}
        {[0, 1].map((k) => <g key={k} transform={k ? "matrix(-1 0 0 1 320 0)" : undefined}><path d="M0 0H30C28 60 24 100 14 180H0Z" fill="url(#quiz-cloth)" />{[8, 16, 23].map((x) => <path key={x} d={`M${x} 0C${x - 1} 70 ${x - 4} 120 ${x * 0.5} 180`} stroke="#6d0b10" strokeWidth="1.5" opacity=".6" fill="none" />)}</g>)}
      </svg>
      <div className="relative rounded-md bg-linear-to-b from-[#ffe27a] via-[#ffb21e] to-[#b86a00] p-[2.6%] shadow-[0_4px_0_rgb(8_10_40/.6)]"><span aria-hidden className={clsx("quiz-bulbs", mood === "right" && "quiz-party")}>
        {bulbs(12).flatMap((k) => [<i key={`t${k}`} className={dot} style={{ left: `${k * 100}%`, top: "2.400%" }} />, <i key={`b${k}`} className={dot} style={{ left: `${k * 100}%`, top: "97.600%" }} />])}{bulbs(5).flatMap((k) => [<i key={`l${k}`} className={dot} style={{ left: "1.300%", top: `${k * 100}%` }} />, <i key={`r${k}`} className={dot} style={{ left: "98.700%", top: `${k * 100}%` }} />])}</span>
        <div className="relative grid aspect-[16/8.6] place-items-center overflow-hidden rounded-sm border-2 border-hud bg-[radial-gradient(circle_at_50%_42%,#fdfeff,#a9dcff_45%,#3f86d8)]">{children}<span aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/.34),transparent_34%)]" /></div></div>
    </div>
  );
}
/** Paper that falls after ten out of ten. */
export const Confetti = () => <span aria-hidden className="quiz-confetti pointer-events-none absolute inset-0 overflow-hidden">{Array.from({ length: 26 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, background: ["#ffd23f", "#ff6f91", "#5db8ff", "#7ce06a", "#ffffff"][i % 5], animationDelay: `${(i % 9) * -0.31}s`, animationDuration: `${2.2 + (i % 5) * 0.35}s` }} />)}</span>;
/** The speaker of the sound question. It throbs while the engine runs. */
export const Speaker = ({ on, className }: { on: boolean; className?: string }) => (
  <svg aria-hidden viewBox="0 0 220 120" className={className}>
    {[0, 1].map((k) => <g key={k} transform={k ? "matrix(-1 0 0 1 220 0)" : undefined} fill="none" stroke="#0c3c74" strokeWidth="5" strokeLinecap="round" className={on ? "quiz-wave" : undefined} opacity={on ? 1 : 0.25}><path d="M58 42q-10 18 0 36" /><path d="M42 32q-17 28 0 56" /><path d="M26 22q-24 38 0 76" /></g>)}
    <rect x="72" y="6" width="76" height="108" rx="12" fill="#33415f" stroke="#08264a" strokeWidth="5" /><path d="M80 14h60v10H80Z" fill="#fff" opacity=".16" /><circle cx="110" cy="34" r="12" fill="#0d1730" stroke="#9fb2d6" strokeWidth="4" />
    <g className={on ? "quiz-throb" : undefined} style={{ transformOrigin: "110px 78px" }}><circle cx="110" cy="78" r="26" fill="#0d1730" stroke="#ffc823" strokeWidth="5" /><circle cx="110" cy="78" r="10" fill="#ffc823" /><path d="M94 68q6-9 16-9" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity=".5" /></g>
  </svg>
);
