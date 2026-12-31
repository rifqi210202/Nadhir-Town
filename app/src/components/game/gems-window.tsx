"use client";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { formatAmount } from "@/components/ui/format";
import { GemIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { ShopCard, type ShopState } from "@/components/ui/shop-card";
import { useToast } from "@/components/ui/toast";
import { EXPO } from "@/game/expo";
import * as cat from "@/game/catalog";
import { dayGift, WEEK } from "@/game/login";
import { WEEK_GOALS } from "@/game/quest";
import { uid, useLang } from "@/game/i18n";
import { modes } from "@/game/story";
import { useGame } from "@/game/store";
import { ItemPicture } from "./art";
import { useItemDetail } from "./till-window";

/** Everything about the rare currency: what you have, what only gems can buy, and where they come from. */
export function GemsWindow({ onClose }: { onClose: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), toast = useToast(), detail = useItemDetail(), have = state.credits;
  const stateOf = (m: cat.Item): ShopState => (state.level < m.level ? { status: "locked", level: m.level } : pending === m.id ? { status: "buying" } : have < m.gems! ? { status: "short", missing: m.gems! - have } : { status: "available" });
  const buy = async (m: cat.Item) => { if (await act("buyItem", { id: uid(), item: m.id }, m.id)) toast({ tone: "reward", title: t(`${m.name[0]} dibeli`, `${m.name[1]} bought`), detail: t("Pindahkan lewat Tata. Kalau garasi penuh, barangnya ada di gudang.", "Move it under Edit. If the garage is full it is in storage.") }); };
  const next = Math.floor(state.level / cat.GEMS.everyLevels + 1) * cat.GEMS.everyLevels, coins = formatAmount(cat.GEMS.coins, lang);
  const ways: [string, string][] = [
    ...(next <= cat.MAX_LEVEL ? [[t(`Capai level ${next}`, `Reach level ${next}`), `+${cat.levelReward(next).credits}`] as [string, string]] : []),
    [t("Bonus harian, hari ke-2, 4, dan 6 tiap minggu", "The daily bonus on days 2, 4 and 6 of the week"), cat.range(Array.from({ length: WEEK }, (_, i) => dayGift(i + 1).credits ?? []).flat())],
    ...cat.DAILY_GOALS.filter((g) => g.pay.credits).map((g) => [t(`Selesaikan ${g.at} misi harian`, `Finish ${g.at} daily missions`), `+${g.pay.credits}`] as [string, string]),
    ...WEEK_GOALS.filter((g) => g.pay.credits).map((g) => [t(`Selesaikan ${g.at} misi mingguan`, `Finish ${g.at} weekly missions`), `+${g.pay.credits}`] as [string, string]),
    [t("Kalahkan bos terakhir petualangan", "Beat the last boss of an adventure"), `+${cat.TRAIL.gems}`],
    [t("Taklukkan satu tempat di peta kota", "Clear a place on the town map"), cat.range(cat.spots.map((s) => s.credits))],
    [t("Pajang mobil di pameran", "Show a car at the exhibition"), cat.range(EXPO.prizes)],
    [t("Menangkan balapan cerita", "Win races in story mode"), cat.range(modes.flatMap((m) => [m.gems, ...m.lastGems]))],
    [t("Tamatkan misi berantai", "Finish a chain of missions"), cat.range(cat.chains.map((c) => c.credits))],
    [t("Misi tetap yang sulit", "The hard long-term missions"), cat.range(cat.missions.flatMap((m) => m.credits ?? []))],
  ];
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title="Gems">
      <div className="flex flex-wrap items-center gap-4 rounded-md border-2 border-line bg-accent-soft p-3"><GemIcon className="size-16 shrink-0" />
        <div className="min-w-0 grow basis-48"><p className="wide text-xl">{t(`${have} gems`, `${have} ${have === 1 ? "gem" : "gems"}`)}</p><p className="text-sm">{t("Langka, dan hanya didapat dari bermain. Gems tidak dijual dengan uang.", "Rare, and only earned by playing. Gems are never sold for money.")}</p></div></div>
      <h3 className="wide mt-4 text-lg">{t("Khusus gems", "Only for gems")}</h3>
      <div className="mt-2 grid grid-cols-2 gap-3 md:grid-cols-4 short:grid-cols-3!">{cat.items.filter((m) => m.gems).map((m) => <ShopCard key={m.id} name={t(...m.name)} detail={detail(m)} image={<ItemPicture item={m.id} />} price={m.gems!} currency="credits" state={stateOf(m)} onBuy={() => buy(m)} />)}</div>
      <div className="mt-4 gap-4 max-md:space-y-4 md:grid md:grid-cols-2">
        <section aria-labelledby="gems-how"><h3 id="gems-how" className="wide text-lg">{t("Cara mendapatkannya", "How to earn them")}</h3>
          <ul>{ways.map(([how, n]) => <li key={how} className="flex items-center justify-between gap-3 border-b border-line py-1.5 last:border-0"><span>{how}</span><span className="inline-flex shrink-0 items-center gap-1 font-bold text-credits-ink">{n}<GemIcon className="size-5" /></span></li>)}</ul></section>
        <section aria-labelledby="gems-swap"><h3 id="gems-swap" className="wide text-lg">{t("Tukar dengan koin", "Swap for coins")}</h3>
          <div className="mt-2 flex flex-wrap items-center gap-2 rounded-md border-2 border-line p-3"><Price amount={1} currency="credits" /><ArrowRight aria-hidden className="size-4 text-muted" /><Price amount={cat.GEMS.coins} currency="coins" />
            <Button size="sm" variant="secondary" className="ml-auto" disabled={have < 1} loading={pending === "swap"} aria-label={t(`Tukar 1 gems dengan ${coins} koin`, `Swap 1 gem for ${coins} coins`)} onClick={() => act("swapGems", { have }, "swap")}>{t("Tukar", "Swap")}</Button></div>
          <p className="mt-2 text-sm text-muted">{t("Koin tidak bisa ditukar menjadi gems.", "Coins cannot be turned into gems.")}</p>
          <p className="mt-2 text-sm text-muted">{t(`Mobil incaran kolektor di pasar mobil juga dibeli dengan gems. Gems juga dipakai untuk Mystery Box emas, kotak kejutan tambahan (${cat.BOX.credits}), membangun usaha, menyelesaikan pekerjaan, isi bensin, cas baterai, atau servis mobil seketika (mulai ${cat.RUSH_CREDITS}), mengecat (${cat.PAINT.credits}), dan pelek eksklusif (mulai ${cat.gemRims[0].gems}).`, `Cars for collectors at the car market cost gems as well. Gems also pay for the gold Mystery Box, extra surprise boxes (${cat.BOX.credits}), finishing a building or a job, a fill-up or a car service at once (from ${cat.RUSH_CREDITS}), paint (${cat.PAINT.credits}) and exclusive rims (from ${cat.gemRims[0].gems}).`)}</p></section>
      </div>
    </GameWindow>
  );
}
