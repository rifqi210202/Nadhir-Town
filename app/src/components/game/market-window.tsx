"use client";
import clsx from "clsx";
import { ArrowDown, ArrowLeft, ArrowUp, Flame, Lock, Minus, TrendingDown, TrendingUp } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { CarStage } from "@/components/ui/car-stage";
import { Price, type Currency } from "@/components/ui/currency";
import { formatAmount, formatTime } from "@/components/ui/format";
import { GameWindow } from "@/components/ui/game-window";
import { useToast } from "@/components/ui/toast";
import { RarityBadge } from "@/components/ui/rarity-badge";
import * as cat from "@/game/catalog";
import { carPower, carWorth, inShop, marketPays, sellsFor, tripOf, type OwnedCar } from "@/game/engine";
import { uid, useLang } from "@/game/i18n";
import { asks, collectors, demand, forGems, heat, history, levels, MARKET, newsOf, offers, tickOf } from "@/game/market";
import { rentBack } from "@/game/rent";
import { useGame, useNow } from "@/game/store";
import { RentPick, RentTab } from "./rent-window";
import { listPrice } from "@/game/dealership";
import { evCars, evModel } from "@/game/ev";
import { sportNew } from "@/game/sport";
import { gasBrands, gasCars, gasSeller, isGas } from "@/game/ice";
import { EvBadge, GasBadge } from "./ev-dealer";
import { classNames } from "./windows";

type Pay = { coins: number; credits: number };
/** One or two prices, whichever are not zero. */
function Money({ pay, className }: { pay: Pay; className?: string }) {
  return <span className="inline-flex flex-wrap items-center gap-x-2">{pay.credits > 0 && <Price amount={pay.credits} currency="credits" className={className} />}{(pay.coins > 0 || !pay.credits) && <Price amount={pay.coins} currency="coins" className={className} />}</span>;
}

/** How many people want it, as flames and as a word. */
function Heat({ d }: { d: number }) {
  const { t } = useLang(), h = heat(d);
  return <span className="flex items-center gap-1 text-sm font-semibold"><span aria-hidden className="flex">{levels.map((l, i) => <Flame key={l.name[1]} className={clsx("size-4", i <= h ? "fill-cta text-cta-edge" : "text-line-input")} strokeWidth={2} />)}</span><span className="sr-only">{t("Peminat: ", "Demand: ")}</span>{t(...levels[h].name)}</span>;
}
/** Against the same hour yesterday. */
function Change({ now, before }: { now: number; before: number }) {
  const { t } = useLang(), p = Math.round((now / before - 1) * 100), Icon = p > 0 ? ArrowUp : p < 0 ? ArrowDown : Minus;
  return <span className={clsx("inline-flex items-center text-sm font-bold", p > 0 ? "text-success" : p < 0 ? "text-danger" : "text-muted")}><Icon aria-hidden className="size-4" strokeWidth={3} /><span className="sr-only">{p > 0 ? t("naik", "up") : p < 0 ? t("turun", "down") : ""} </span>{Math.abs(p)}%<span className="sr-only"> {t("sejak kemarin", "since yesterday")}</span></span>;
}

/** The price of the last week. Drag, hover or use the arrow keys to read any point. */
function PriceChart({ points, currency, name, base }: { points: { tick: number; value: number }[]; currency: Currency; name: string; /** What it costs on an average day. */ base: { value: number; label: string } }) {
  const { lang, t } = useLang(), last = points.length - 1, [at, setAt] = useState<number | null>(null);
  const values = points.map((p) => p.value), low = Math.min(...values), high = Math.max(...values), min = Math.min(low, base.value), max = Math.max(high, base.value), pad = (max - min) * 0.12 || 1;
  const y = (v: number) => 100 - ((v - min + pad) / (max - min + pad * 2)) * 100, x = (i: number) => (i / last) * 100;
  const locale = lang === "id" ? "id-ID" : "en-US", time = (tick: number) => new Date(tick * MARKET.tick), full = (i: number) => (i === last ? t("Sekarang", "Now") : new Intl.DateTimeFormat(locale, { weekday: "long", hour: "2-digit", minute: "2-digit" }).format(time(points[i].tick)));
  const words = (v: number) => `${formatAmount(v, lang)} ${currency === "coins" ? t("koin", "coins") : "gems"}`, i = at ?? last;
  return (
    <figure className="rounded-md border-2 border-line bg-surface p-3">
      <figcaption className="flex flex-wrap items-center justify-between gap-x-4 text-sm"><span className="font-bold">{name}</span><span className="flex items-center gap-1.5" aria-hidden><span className="text-muted">{full(i)}</span><Price amount={points[i].value} currency={currency} className="text-sm" /></span></figcaption>
      <div className="relative mt-2 h-32 border-b border-line-input short:h-24">
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible"><path d={`M0 ${y(base.value)}H100`} className="stroke-line-input" strokeWidth="1.5" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" /><path d={`M${points.map((p, n) => `${x(n).toFixed(2)} ${y(p.value).toFixed(2)}`).join("L")}`} fill="none" className="stroke-accent" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" /></svg>
        {at !== null && <span aria-hidden className="absolute inset-y-0 w-px bg-muted" style={{ left: `${x(at)}%` }} />}
        <span aria-hidden className="absolute size-3 -translate-1/2 rounded-pill bg-accent ring-2 ring-surface" style={{ left: `${x(i)}%`, top: `${y(points[i].value)}%` }} />
        <input type="range" min={0} max={last} value={i} aria-label={t(`${name}, tujuh hari terakhir`, `${name}, the last seven days`)} aria-valuetext={`${full(i)}: ${words(points[i].value)}`} className="peer absolute inset-0 size-full cursor-crosshair touch-pan-y opacity-0"
          onChange={(e) => setAt(Number(e.target.value))} onPointerMove={(e) => { const box = e.currentTarget.getBoundingClientRect(); setAt(Math.min(last, Math.max(0, Math.round(((e.clientX - box.left) / box.width) * last)))); }} onPointerLeave={() => setAt(null)} onBlur={() => setAt(null)} />
        <span aria-hidden className="pointer-events-none absolute -inset-1 rounded-sm outline-accent peer-focus-visible:outline-3" />
      </div>
      <p aria-hidden className="mt-1 flex justify-between text-xs text-muted">{points.filter((_, n) => n % MARKET.day === 0).map((p, n, all) => <span key={p.tick} className="w-8 text-center first:-ml-2 last:-mr-2">{n === all.length - 1 ? t("Kini", "Now") : new Intl.DateTimeFormat(locale, { weekday: "short" }).format(time(p.tick))}</span>)}</p>
      <p className="mt-1.5 flex flex-wrap items-center gap-x-4 text-sm"><span className="flex items-center gap-1">{t("Terendah", "Lowest")} <Price amount={low} currency={currency} className="text-sm" /></span><span className="flex items-center gap-1">{t("Tertinggi", "Highest")} <Price amount={high} currency={currency} className="text-sm" /></span><span className="flex items-center gap-1"><span aria-hidden className="w-5 border-t-2 border-dashed border-line-input" />{base.label} <Price amount={base.value} currency={currency} className="text-sm" /></span></p>
    </figure>
  );
}

/** S42. Buy and sell cars at prices that follow the demand. Buying and selling always happen on the page with the price of the week. */
export function MarketWindow({ car, rent, onClose }: { /** Opens on this car of yours. */ car?: string; /** Opens the counter for rentals. With a car, that one is picked. */ rent?: boolean; onClose: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), toast = useToast(), now = useNow(), tick = tickOf(now), news = newsOf(tick);
  const [tab, setTab] = useState(rent ? "rent" : car ? "sell" : "coins"), [ask, setAsk] = useState<string | null>(null), [view, setView] = useState<{ model: string } | { car: string } | null>(car && !rent ? { car } : null);
  const own = view && "car" in view ? state.cars.find((c) => c.id === view.car) : undefined, model = view ? ("model" in view ? view.model : own?.model) : undefined;
  const week = useMemo(() => (model ? history(state.market, model, tick) : []), [state.market, model, tick]);
  const want = (m: string) => demand(state.market, m, tick), before = (m: string) => demand({}, m, tick - MARKET.day), extras = (c: OwnedCar) => carWorth(c) - cat.carModel(c.model).price;
  /** Why this one cannot be sold now. */
  const stuck = (c: OwnedCar) => (state.cars.length <= (state.bet.open ? 2 : 1) ? t("Sisakan satu mobil", "Keep at least one car") : tripOf(state, c.id) ? t("Sedang di jalan", "Out on the road") : state.bet.open?.car === c.id ? t("Sedang dipertaruhkan", "At stake in a bet") : inShop(c, now) ? t("Sedang di bengkel", "In the workshop") : null);

  if (ask) return <RentPick ask={ask} car={rent ? car : undefined} onBack={() => setAsk(null)} onClose={onClose} />;
  if (view && model) {
    const m = cat.carModel(model), d = want(model), gems = own ? !!own.gems : forGems(model), currency: Currency = gems ? "credits" : "coins", price = asks(model, d), pays = own ? marketPays(state, own, now) : null, quick = own ? sellsFor(own) : 0, back = () => setView(null);
    const locked = state.level < m.level, missing = price - state[currency], no = own ? stuck(own) : null, x = own ? extras(own) : 0;
    // The chart shows the car alone, so parts do not lift the line.
    const value = (at: number) => (own ? offers(own, 0, at)[currency] : asks(model, at));
    const buy = async () => { if (await act("marketBuy", { id: uid(), model, price }, "market-buy")) { back(); toast({ tone: "reward", title: t(`${m.name} jadi milikmu`, `${m.name} is yours`), detail: t("Mobil diparkir di tempat kosong. Kalau garasi penuh, mobil masuk gudang.", "It is parked in a free spot. If the garage is full, it goes to storage.") }); } };
    const sell = async () => { if (await act("marketSell", { car: own!.id, ...pays! }, "market-sell")) { back(); setTab("sell"); toast({ tone: "reward", title: t(`${m.name} terjual`, `${m.name} sold`), detail: [pays!.credits && `${pays!.credits} gems`, pays!.coins && `${formatAmount(pays!.coins, lang)} ${t("koin", "coins")}`].filter(Boolean).join(" + ") }); } };
    const row = (name: string, x: ReactNode) => <div className="flex items-center justify-between gap-3 border-b border-line py-1.5 last:border-0"><dt>{name}</dt><dd className="font-bold">{x}</dd></div>;
    return (
      <GameWindow open onOpenChange={(o) => !o && onClose()} title={own ? t(`Jual ${m.name}`, `Sell ${m.name}`) : m.name}
        footer={<><Button variant="secondary" className="mr-auto" onClick={back}><ArrowLeft aria-hidden className="size-5" />{t("Pasar", "Market")}</Button>
          {own ? (no ? <p className="font-semibold text-muted">{no}</p> : <Button loading={pending === "market-sell"} onClick={sell}>{t("Jual", "Sell")} <Money pay={pays!} className="text-on-cta" /></Button>)
            : locked ? <p className="flex items-center gap-1 font-semibold text-muted"><Lock aria-hidden className="size-4" />{t(`Terbuka di level ${m.level}`, `Opens at level ${m.level}`)}</p>
            : <><span className="text-sm text-muted">{missing > 0 && t(`Kurang ${formatAmount(missing, lang)} ${gems ? "gems" : "koin"}`, `${formatAmount(missing, lang)} ${gems ? "gems" : "coins"} short`)}</span><Button disabled={missing > 0} loading={pending === "market-buy"} onClick={buy}>{t("Beli", "Buy")} <Price amount={price} currency={currency} className={missing > 0 ? undefined : "text-on-cta"} /></Button></>}</>}>
        <div className="grid items-start gap-4 md:grid-cols-2 short:grid-cols-2">
          <div><CarStage model={model} paint={own?.paint ?? m.paint} rim={own?.rim} fit={own?.fit} label={m.name} className="rounded-md" carClass="max-w-46 md:max-w-none short:max-w-56" />
            <p className="mt-2 text-center text-sm text-muted">{m.year} · {t(...classNames[m.class])} · {t(`Tenaga ${own ? carPower(own) : m.power} HP`, `${own ? carPower(own) : m.power} HP`)}</p>
            <div className="mt-1 flex justify-center gap-2"><RarityBadge rarity={m.rarity} />{m.isElectric ? <EvBadge /> : isGas(m.id) && <GasBadge />}</div>
            <div className="mt-1 flex items-center justify-center gap-3"><Heat d={d} /><Change now={d} before={before(model)} /></div></div>
          <div className="space-y-3">
            <PriceChart key={model} points={week.map((p) => ({ tick: p.tick, value: value(p.d) }))} currency={currency} name={own ? t("Dibayar pasar untuk mobilnya", "The market pays for the car") : t("Harga di pasar", "Market price")} base={{ value: value(1), label: t("Harga biasa", "Usual price") }} />
            <dl className="rounded-md bg-surface-sunken px-3 py-1 text-sm">{own ? <>
              {row(t("Mobilnya", "The car"), <Money pay={offers(own, 0, d)} className="text-sm" />)}
              {x > 1 && row(t("Part dan mesin, setengah harga", "Parts and engine, at half price"), <Price amount={Math.floor(x / 2)} currency="coins" className="text-sm" />)}
              {x > 1 && row(t("Jumlahnya", "Together"), <Money pay={pays!} className="text-sm" />)}</>
              : row(m.isElectric || isGas(m.id) ? t("Harga di dealer", "Price at the dealer") : t("Harga di toko", "Price in the shop"), <Price amount={m.isElectric ? listPrice(evModel(m.id)!.brand, m.id, now) : isGas(m.id) ? listPrice(gasSeller(m.id)!, m.id, now) : m.price} currency="coins" className="text-sm" />)}</dl>
            {own && !gems && <p className={clsx("text-sm", pays!.coins < quick && "rounded-md bg-accent-soft p-2 font-semibold")}>{t(`Jual cepat dari garasi membayar ${formatAmount(quick, lang)} koin.`, `The quick sale in the garage pays ${formatAmount(quick, lang)} coins.`)}{pays!.coins < quick && t(" Pasar sedang sepi, jadi itu lebih untung, atau tunggu sampai ramai.", " The market is quiet, so that pays more, or wait until it gets busy.")}</p>}
            {own && !gems && forGems(model) && <p className="text-sm text-muted">{t("Mobil ini tidak dibeli dengan gems di pasar, jadi pasar membayar dengan koin.", "You did not buy this car with gems at the market, so the market pays in coins.")}</p>}
            <p className="text-sm text-muted">{own ? t("Setiap mobil yang kamu jual menurunkan peminat model itu untuk sementara. Penjualan tidak bisa dibatalkan.", "Every car you sell lowers the demand for that model for a while. A sale cannot be undone.") : t("Setiap mobil yang kamu beli menaikkan harga model itu untuk sementara.", "Every car you buy raises the price of that model for a while.")}</p>
          </div></div>
      </GameWindow>
    );
  }

  const board = <section aria-label={t("Kabar pasar", "Market news")} className="mb-3 grid gap-2 md:grid-cols-2 short:grid-cols-2">
    {([[TrendingUp, news.up, news.good, "text-success"], [TrendingDown, news.down, news.bad, "text-danger"]] as const).map(([Icon, k, line, tone]) => <p key={k} className="flex items-center gap-2 rounded-md bg-accent-soft p-2 text-sm leading-4.5"><Icon aria-hidden className={clsx("size-7 shrink-0", tone)} strokeWidth={2.5} /><span><b>{t(...classNames[k])}:</b> {t(...line)}</span></p>)}
    <p className="text-sm text-muted md:col-span-2 short:col-span-2">{t(`Harga bergerak lagi dalam ${formatTime(((tick + 1) * MARKET.tick - now) / 1000, lang)}. Panah membandingkan dengan kemarin.`, `Prices move again in ${formatTime(((tick + 1) * MARKET.tick - now) / 1000, lang)}. The arrow compares with yesterday.`)}</p></section>;
  const grid = "grid grid-cols-2 gap-3 md:grid-cols-4 short:grid-cols-4";
  const card = (key: string, m: cat.CarModel, picture: ReactNode, detail: string, d: number, was: number, pay: Pay, foot: ReactNode) => (
    <article key={key} className="flex flex-col overflow-hidden rounded-md border-2 border-line bg-surface shadow-card"><div className="relative">{picture}<RarityBadge rarity={m.rarity} className="absolute top-1.5 left-1.5" />{m.isElectric ? <EvBadge className="absolute top-1.5 right-1.5" /> : isGas(m.id) && <GasBadge className="absolute right-1.5 bottom-1.5" />}</div>
      <div className="flex grow flex-col gap-1.5 p-2.5"><div className="grow"><h3 className="leading-5 font-bold">{m.name}</h3><p className="text-sm text-muted">{detail}</p></div>
        <Heat d={d} /><p className="flex flex-wrap items-center justify-between gap-x-2"><Money pay={pay} /><Change now={d} before={was} /></p>{foot}</div></article>);
  const stall = (list: cat.CarModel[], gems: boolean) => <>{board}{gems && <p className="mb-3 text-sm">{t("Mobil incaran kolektor. Dibeli dengan gems, dan kalau dijual lagi di sini juga dibayar gems.", "Sought after by collectors. They cost gems, and the market pays gems when you sell them here again.")}</p>}
    <div className={grid}>{list.map((m) => { const d = want(m.id), locked = state.level < m.level; return card(m.id, m, <CarStage model={m.id} paint={m.paint} />, `${m.year} · ${t(...classNames[m.class])}`, d, before(m.id), gems ? { credits: asks(m.id, d), coins: 0 } : { credits: 0, coins: asks(m.id, d) },
      <Button size="sm" variant={locked ? "secondary" : undefined} className="w-full" aria-label={locked ? t(`Lihat ${m.name}, terbuka di level ${m.level}`, `See ${m.name}, opens at level ${m.level}`) : `${t("Beli", "Buy")} ${m.name}`} onClick={(e) => e.detail < 2 && setView({ model: m.id })}>{locked ? <><Lock aria-hidden className="size-4" />Level {m.level}</> : t("Beli", "Buy")}</Button>); })}</div></>;
  const mine = <>{board}<div className={grid}>{state.cars.map((c) => { const m = cat.carModel(c.model), no = stuck(c); return card(c.id, m, <CarStage model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} />, no ?? (c.place ? t("Di garasi", "In the garage") : t("Di gudang", "In storage")), want(c.model), before(c.model), marketPays(state, c, now),
    <Button size="sm" variant={no ? "secondary" : undefined} className="w-full" aria-label={no ? t(`Lihat ${m.name}`, `See ${m.name}`) : `${t("Jual", "Sell")} ${m.name}`} onClick={(e) => e.detail < 2 && setView({ car: c.id })} /* not the second half of the double click that sold a car */>{no ? t("Lihat", "See") : t("Jual", "Sell")}</Button>); })}</div></>;
  return <GameWindow key="stalls" open onOpenChange={(o) => !o && onClose()} title={t("Pasar mobil", "Car market")} tabs={[
    { value: "coins", label: t("Pakai koin", "For coins"), content: stall(cat.cars.filter((m) => !collectors.includes(m.id)), false) },
    { value: "gems", label: t("Pakai gems", "For gems"), content: stall(cat.cars.filter((m) => collectors.includes(m.id)), true) },
    { value: "gas", label: t("Mobil Bensin", "Petrol cars"), content: <><p className="mb-3 text-sm">{t(`${gasCars.length} mobil bensin dari ${gasBrands.length} merek, dengan harga pasar. Di Distrik Bensin pada peta tiap dealer hanya memajang 1 sampai 3 mobil sehari.`, `${gasCars.length} petrol cars of ${gasBrands.length} brands, at market prices. In the Petrol District on the map each dealer shows only 1 to 3 cars a day.`)}</p>{stall(gasCars, false)}</> },
    { value: "sport", label: t("Mobil Sport", "Sports cars"), content: <><p className="mb-3 text-sm">{t(`${sportNew.length} mobil sport dari dealer sport, dengan harga pasar. Di Dealer Sport pada peta tiap dealer hanya memajang 1 sampai 3 mobil sehari.`, `${sportNew.length} sports cars of the sports car dealers, at market prices. On the map each of those dealers shows only 1 to 3 cars a day.`)}</p>{stall(sportNew, false)}</> },
    { value: "ev", label: t("Mobil Listrik", "Electric cars"), content: <><p className="mb-3 text-sm">{t(`${evCars.length} mobil listrik dari 36 merek, dengan harga pasar. Di Distrik EV pada peta harganya selalu tetap, tapi tiap dealer hanya memajang 1 sampai 3 mobil sehari.`, `${evCars.length} electric cars of 36 brands, at market prices. In the EV District on the map the price never changes, but each dealer shows only 1 to 3 cars a day.`)}</p>{stall(evCars, false)}</> },
    { value: "sell", label: t(`Jual mobilku (${state.cars.length})`, `Sell mine (${state.cars.length})`), content: mine },
    { value: "rent", label: rentBack(state, now) ? t("Sewakan (ambil)", "Rent out (collect)") : t("Sewakan", "Rent out"), content: <RentTab onPick={setAsk} /> },
  ]} defaultTab={tab} onTab={setTab} />;
}
