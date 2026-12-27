"use client";
import { memo } from "react";

// The place where the main car stands: a clear morning over the city, and a round platform with lamps. Drawn for this game.
const towers = [[0, 150, 70], [64, 200, 56], [116, 130, 80], [190, 230, 60], [246, 170, 72], [312, 120, 60], [368, 210, 66], [430, 150, 84], [508, 250, 58], [562, 180, 70], [628, 130, 76], [698, 220, 62], [756, 160, 80], [830, 200, 60], [886, 130, 70], [950, 190, 60]] as const;
const Cloud = ({ x, y, k }: { x: number; y: number; k: number }) => <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M10 40C-14 40-12 10 12 12 16-10 50-14 60 6 78-6 100 8 94 24 112 26 110 42 94 42Z" fill="#fff" /><path d="M4 38C14 44 80 44 100 38 98 42 96 42 94 42H10C8 42 6 40 4 38Z" fill="#cfe9fa" /></g>;
export const StageBack = memo(function StageBack() {
  return (
    <svg aria-hidden viewBox="0 0 1000 620" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full">
      <defs><linearGradient id="pf-sky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#2f95de" /><stop offset=".5" stopColor="#8fd3f8" /><stop offset=".74" stopColor="#fff0cf" /></linearGradient><linearGradient id="pf-floor" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#8fb4d4" /><stop offset="1" stopColor="#38699b" /></linearGradient><radialGradient id="pf-sun"><stop stopColor="#fff" /><stop offset=".25" stopColor="#fff3c0" stopOpacity=".9" /><stop offset="1" stopColor="#fff3c0" stopOpacity="0" /></radialGradient></defs>
      <path d="M0 0H1000V470H0Z" fill="url(#pf-sky)" /><g fill="#fff" opacity=".16">{Array.from({ length: 12 }, (_, i) => <path key={i} d="M700 440 670-300H730Z" transform={`rotate(${i * 15 - 82} 700 440)`} />)}</g><circle cx="700" cy="400" r="300" fill="url(#pf-sun)" />
      <Cloud x={640} y={40} k={1.1} /><Cloud x={830} y={120} k={1} /><Cloud x={300} y={60} k={0.9} /><Cloud x={760} y={215} k={0.6} />
      {towers.map(([x, h, w], i) => <path key={x} d={`M${x + 24} ${460 - h * 0.62}H${x + 24 + w * 0.8}V470H${x + 24}Z`} fill={i % 2 ? "#86bfe6" : "#9ccdee"} />)}
      {towers.map(([x, h, w], i) => <g key={x}><path d={`M${x} ${466 - h * 0.5}H${x + w * 0.78}V470H${x}Z`} fill={["#4f8fc4", "#5c9ccf", "#457fb4"][i % 3]} /><path d={`M${x} ${466 - h * 0.5}H${x + w * 0.78}v7H${x}Z`} fill="#fff" opacity=".35" />{Array.from({ length: Math.floor(h * 0.5 / 20) }, (_, r) => [0.14, 0.42].map((c) => <rect key={`${r}${c}`} x={x + w * c} y={466 - h * 0.5 + 14 + r * 19} width={w * 0.17} height="9" rx="1.500" fill={(r + i) % 3 ? "#d7f0ff" : "#ffe28a"} opacity=".85" />))}</g>)}
      <path d="M0 462H1000V620H0Z" fill="url(#pf-floor)" /><path d="M0 462H1000V468H0Z" fill="#e8f4fc" /><g stroke="#fff" strokeWidth="2" opacity=".22">{[-900, -600, -340, -120, 80, 280, 500, 760, 1060].map((x) => <path key={x} d={`M${500 + x * 0.32} 468 ${500 + x * 1.4} 620`} />)}<path d="M0 492H1000M0 530H1000M0 584H1000" /></g>
    </svg>);
});
/** The platform under the car. It gets the width of the car from its parent. */
export const Platform = memo(function Platform({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 600 190" className={className}>
      <defs><radialGradient id="pf-top"><stop stopColor="#fff" /><stop offset=".62" stopColor="#d9ecfa" /><stop offset="1" stopColor="#8dbde2" /></radialGradient><linearGradient id="pf-side"><stop stopColor="#0a2f5c" /><stop offset=".3" stopColor="#1f6fc4" /><stop offset=".5" stopColor="#3d9fe8" /><stop offset=".7" stopColor="#1f6fc4" /><stop offset="1" stopColor="#0a2f5c" /></linearGradient><linearGradient id="pf-gold" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff3b0" /><stop offset=".5" stopColor="#ffc21f" /><stop offset="1" stopColor="#c97a00" /></linearGradient></defs>
      <ellipse cx="300" cy="118" rx="298" ry="66" fill="#08264a" opacity=".35" /><path d="M10 92C10 132 140 166 300 166S590 132 590 92V108C590 150 460 182 300 182S10 150 10 108Z" fill="#0a2f5c" /><ellipse cx="300" cy="92" rx="290" ry="62" fill="url(#pf-gold)" stroke="#7a4300" strokeWidth="2" />
      <path d="M28 82C28 116 150 146 300 146S572 116 572 82V94C572 128 450 158 300 158S28 128 28 94Z" fill="url(#pf-side)" stroke="#08264a" strokeWidth="2" /><ellipse cx="300" cy="80" rx="272" ry="56" fill="url(#pf-top)" stroke="#08264a" strokeWidth="2" /><ellipse cx="300" cy="80" rx="240" ry="47" fill="none" stroke="#2f8fe0" strokeWidth="4" opacity=".7" /><ellipse cx="300" cy="80" rx="250" ry="50" fill="none" stroke="#fff" strokeWidth="2" />
      {Array.from({ length: 15 }, (_, i) => { const a = ((12 + i * 11.150) * Math.PI) / 180, x = 300 - 272 * Math.cos(a), y = 88 + 64 * Math.sin(a); return <g key={i}><ellipse cx={x} cy={y} rx="9" ry="6" fill="#fff3b0" opacity=".5" /><ellipse cx={x} cy={y} rx="5" ry="3.500" fill="#fffbe0" /></g>; })}
    </svg>);
});
