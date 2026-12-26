/** The home town as a flat street seen from the side: sky, sun, houses and road, for the first page and the start. The road starts at `road` percent from the top. */
export function TownView({ road }: { road: number }) {
  const roofs = ["#e8402c", "#1557a3", "#3c8a34", "#8f2f56", "#4a3796", "#c96a12"], walls = ["#ffb45e", "#8fd3ef", "#ff9d8a", "#f6e0a8", "#c5b4f5", "#9fe0c0"];
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden" style={{ background: `linear-gradient(#56b4ee, #cfeafb ${road}%)` }}>
      <svg viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 top-0 w-full" style={{ height: `${road + 0.5}%`, transform: "scale(1.1)" }}>
        <circle cx={1290} cy={70} r={120} fill="#ffe15a" opacity={0.28} /><circle cx={1290} cy={70} r={62} fill="#ffe15a" />
        {[[180, 60, 1], [620, 40, 1.3], [980, 90, 0.8], [1480, 120, 1]].map(([x, y, k]) => <g key={x} transform={`translate(${x} ${y}) scale(${k})`} fill="#fff" opacity={0.92}><circle r={24} /><circle cx={30} cy={-10} r={30} /><circle cx={64} r={22} /><rect x={-4} y={2} width={72} height={20} rx={10} /></g>)}
        <path d="M0 230Q200 130 420 215T860 200T1240 210T1600 190V300H0Z" fill="#7cc653" /><path d="M0 260Q260 190 560 250T1100 240T1600 250V300H0Z" fill="#5fae3b" />
        {Array.from({ length: 13 }, (_, i) => { const x = i * 126 - 10, h = 76 + ((i * 37) % 60), w = 92; return (
          <g key={i} transform={`translate(${x} ${300 - h})`}><rect width={w} height={h} fill={walls[i % 6]} /><rect x={-5} y={-10} width={w + 10} height={14} rx={3} fill={roofs[(i * 5) % 6]} />
            {[14, 40, 66].map((u) => <rect key={u} x={u} y={16} width={14} height={18} fill="#e6f6fe" stroke="#fff" strokeWidth={2} />)}<path d={`M8 ${h - 40}h76l6 14H2Z`} fill={roofs[(i * 5) % 6]} /><rect x={12} y={h - 26} width={40} height={20} fill="#cfeaf8" /><rect x={62} y={h - 26} width={18} height={26} fill="#7a4a28" />
            <circle cx={w + 16} cy={h - 34} r={18} fill="#3f9a35" /><circle cx={w + 12} cy={h - 40} r={8} fill="#6cc34f" /><rect x={w + 13} y={h - 18} width={6} height={18} fill="#7a4a28" /></g>); })}
      </svg>
      <div className="absolute inset-x-0 bottom-0 border-t-8 border-line bg-road" style={{ top: `${road}%` }} />
    </div>
  );
}
