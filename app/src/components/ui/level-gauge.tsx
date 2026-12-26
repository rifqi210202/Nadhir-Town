import { useLang } from "@/game/i18n";

const at = (turn: number, r: number) => { const a = ((turn * 240 + 150) * Math.PI) / 180; return [50 + r * Math.cos(a), 46 + r * Math.sin(a)].map((n) => n.toFixed(2)).join(" "); };
/** A speedometer for the level: the needle climbs to the next one, and the counter below adds up all XP. */
export function LevelGauge({ level, share, xp, className }: { level: number; share: number; xp: number; className?: string }) {
  const { t } = useLang(), go = Math.min(1, Math.max(0, share)), digits = String(xp).padStart(7, "0").split("");
  return (
    <div className={className}>
      <p className="sr-only">{t(`Level ${level}, ${Math.round(go * 100)}% menuju level berikutnya, ${xp} XP`, `Level ${level}, ${Math.round(go * 100)}% of the way to the next, ${xp} XP`)}</p>
      <svg aria-hidden viewBox="0 0 100 98" className="block w-full overflow-visible">
        <circle cx="50" cy="46" r="46" fill="var(--c-surface)" /><circle cx="50" cy="46" r="42.500" fill="var(--c-hud)" /><circle cx="50" cy="46" r="35" fill="none" stroke="var(--c-hud-raised)" strokeWidth="13" />
        {go > 0.01 && <path d={`M${at(0, 35)}A35 35 0 ${go * 240 > 180 ? 1 : 0} 1 ${at(go, 35)}`} fill="none" stroke="var(--c-xp)" strokeWidth="13" />}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${at(i / 6, 41)}L${at(i / 6, 33)}`} stroke="var(--c-surface)" strokeWidth="2.500" />)}
        <path d={`M50 46L${at(go, 37)}`} stroke="var(--c-coins)" strokeWidth="4.500" strokeLinecap="round" /><circle cx="50" cy="46" r="6.500" fill="var(--c-cta)" stroke="var(--c-surface)" strokeWidth="2" />
        <text x="50" y="71" textAnchor="middle" className="wide" fill="var(--c-on-hud)" fontSize="17" fontStyle="italic"><tspan fontSize="8.500">LEVEL </tspan>{level}</text>
        <rect x="4" y="78" width="92" height="19" rx="4" fill="var(--c-surface)" />
        {digits.map((d, i) => <g key={i}><rect x={6.500 + i * 12.500} y="80" width="11.500" height="15" rx="1.500" fill={i === 6 ? "var(--c-cta-top)" : "var(--c-hud)"} /><text x={12.250 + i * 12.500} y="92" textAnchor="middle" fontSize="12.500" fontWeight="700" fill={i === 6 ? "var(--c-on-cta)" : "var(--c-on-hud)"}>{d}</text></g>)}
      </svg>
    </div>
  );
}
