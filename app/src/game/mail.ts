// The mailbox. Letters are kept as a kind with a few numbers, and written out in both languages only when somebody reads them.
// Which letters come on a day follows from the calendar and from who you know, so nothing has to be sent.
import type { Look } from "./catalog.ts";
import type { State } from "./engine.ts";
import { expoNow, expoOf } from "./expo.ts";
import { barista, captain, CAFE_NAME, contacts, dayNumber, KOPDAR, meetOn, member, ranks, rankOf, weekday, members } from "./kopdar.ts";
import { random } from "./race.ts";
import { ARISAN, arisanCall } from "./arisan.ts";
import { chapters } from "./story.ts";
import { touringCall } from "./touring.ts";
import { thanks, thanksDue } from "./gifts.ts";
import { brand, brands, slotsAt, SPONSOR, type Deal } from "./sponsor.ts";
type Text = readonly [string, string];
const DAY = 86_400_000;

const kinds = ["welcome", "meet", "expo", "friend", "sponsor", "rank", "circle", "offer", "pay", "deal", "thanks", "arisan", "touring"] as const;
export type MailKind = (typeof kinds)[number];
export type MailGift = { coins?: number; credits?: number; /** For the jerrycan. */ fuel?: number };
/** `n` says which: the day of a meet, the number of an exhibition, a rank, or how many people you know. `who` is a member, a brand for a letter about a contract, or a neighbor who got a gift. */
export type Letter = { id: string; kind: MailKind; at: number; n: number; who?: string; gift?: MailGift; read?: true; taken?: true };
/** `day` is the last day the postman came, counted from 1970. 0 before the first time. */
export type Mail = { day: number; list: Letter[] };
export const NO_MAIL: Mail = { day: 0, list: [] };
export const MAIL = { /** How many letters fit. */ size: 30, welcome: 200, /** Knowing this many people brings a letter from the shop. */ circles: [5, 10, 15, 20], sponsorDay: 1 } as const;
const circleGift: Record<number, MailGift> = { 5: { coins: 500 }, 10: { coins: 1200, credits: 1 }, 15: { coins: 2000, credits: 2 }, 20: { coins: 4000, credits: 4 } };

/** The more people you know, the more often one of them writes: from two days in five to every day. */
export const writeChance = (known: number) => (known ? Math.min(1, 0.35 + 0.05 * known) : 0);
/** What a friend puts in: more for a closer friend, and a little more with your level. */
export function friendGift(bond: number, level: number, n: number): MailGift {
  if (bond >= 4 && n % 7 === 0) return { credits: 1 };
  if (n % 5 === 0) return { fuel: 5 + 5 * Math.min(3, bond) };
  return { coins: Math.round(([80, 140, 220, 320][Math.max(0, bond - 1)] * (1 + 0.04 * (level - 1))) / 10) * 10 };
}
export const rankLetter = (k: number, at: number): Letter => ({ id: `rank-${k}`, kind: "rank", at, n: k, gift: { ...ranks[k].gift } });
export const circleLetter = (k: number, at: number): Letter => ({ id: `circle-${k}`, kind: "circle", at, n: k, gift: { ...circleGift[k] } });

/** The pay of a contract that was not collected in time. With `credits`, also when they are 0, the contract is over. */
export const dealLetter = (d: Deal, at: number, coins: number, credits?: number): Letter => ({ id: `${credits === undefined ? `pay-${d.week}` : "deal"}-${d.id}`, kind: credits === undefined ? "pay" : "deal", at, n: credits ? 1 : 0, who: d.brand, ...((coins || credits) && { gift: { ...(coins && { coins }), ...(credits && { credits }) } }) });
/** What the postman brings now, oldest first. Whoever stayed away finds the letters of the day they come back, not a pile. */
export function due(s: Pick<State, "mail" | "kopdar" | "level" | "expo" | "sponsor" | "gifts" | "arisan" | "touring">, now: number): Letter[] {
  const day = dayNumber(now), last = s.mail.day, at = day * DAY, out: Letter[] = thanksDue(s, day); if (day <= last) return out;   // the thanks wait in the save until they are in the box, so they do not go by the last day
  if (!last) out.push({ id: "welcome", kind: "welcome", at: now, n: 0, gift: { coins: MAIL.welcome } });
  const rank = rankOf(s.kopdar.fame); let monday = day; while (weekday(monday) !== MAIL.sponsorDay) monday--;
  if (rank && monday > last) out.push({ id: `sponsor-${monday}`, kind: "sponsor", at, n: rank, gift: { coins: ranks[rank].week } });
  if (last && monday > last && s.level >= SPONSOR.level && s.sponsor.deals.length < slotsAt(s.level)) out.push({ id: `offer-${monday}`, kind: "offer", at, n: monday });
  const known = contacts(s), r = random(day * 173 + 5);
  if (known.length && r() < writeChance(known.length)) { const { m, bond } = known[Math.floor(r() * known.length)]; out.push({ id: `friend-${day}`, kind: "friend", at, n: day, who: m.id, gift: friendGift(bond, s.level, day) }); }
  const e = expoNow(now); if (e && s.level >= 3 && dayNumber(e.start) > last && !s.expo.entry) out.push({ id: `expo-${e.n}`, kind: "expo", at, n: e.n });
  if (meetOn(day) && s.level >= KOPDAR.level) out.push({ id: `meet-${day}`, kind: "meet", at, n: day });
  const jar = arisanCall(s, now); if (jar) out.push({ id: `arisan-${jar.n}`, kind: "arisan", at, n: jar.n, who: jar.host });
  const away = touringCall(s, now); if (away && !s.mail.list.some((l) => l.id === `touring-${away.key}`)) out.push({ id: `touring-${away.key}`, kind: "touring", at, n: chapters.indexOf(away.town), who: away.host });
  return out;
}
/** Puts letters on top. When the box is full, what was read and holds nothing goes first, then the oldest. */
export function post(m: Mail, letters: Letter[]) {
  for (const l of letters) if (!m.list.some((x) => x.id === l.id)) m.list.unshift(l);
  while (m.list.length > MAIL.size) { const old = m.list.findLastIndex((l) => l.read && !holds(l)); m.list.splice(old < 0 ? m.list.length - 1 : old, 1); }
}
/** Is there still something in it? */
export const holds = (l: Letter) => !!l.gift && !l.taken;
/** The box as it is at this moment, newest first. */
export function mailbox(s: State, now: number): Letter[] { const m: Mail = { day: 0, list: [...s.mail.list] }; post(m, due(s, now)); return m.list; }
export const waiting = (list: Letter[]) => list.filter((l) => !l.read || holds(l)).length;

/** Could the game have written this? Used on saves. */
export function isLetter(l: Letter): boolean {
  const whole = (x: unknown, max = 1e9) => x === undefined || (Number.isSafeInteger(x) && (x as number) >= 0 && (x as number) <= max), g = l?.gift;
  if (typeof l?.id !== "string" || !kinds.includes(l.kind) || !Number.isFinite(l.at) || !Number.isSafeInteger(l.n) || l.n < 0 || (g !== undefined && !(whole(g.coins, 50_000) && whole(g.credits, 10) && whole(g.fuel, 100)))) return false;
  try { return !!written(l).title; } catch { return false; }
}
const notes: [Text, Text][] = [
  [["Titip salam", "Just saying hello"], ["Tadi aku lewat depan garasimu dan teringat obrolan kita. Ini sedikit titipan, jangan ditolak, ya!", "I drove past your garage and thought of our talk. Here is a little something, and don't say no!"]],
  [["Rezeki dibagi", "Sharing my luck"], ["Mobilku baru dapat pelanggan baik hati. Rezekinya kubagi denganmu.", "Somebody was very kind to me and my car this week. I want to share it with you."]],
  [["Terima kasih sarannya", "Thanks for the tip"], ["Saranmu waktu kopdar kemarin manjur! Sekarang mobilku jadi pusat perhatian di jalan.", "The tip you gave me at the meet worked! Now everybody on the road looks at my car."]],
  [["Buat bekal di jalan", "For the road"], ["Kalau mampir ke daerahku, kabari. Sementara itu, terima dulu yang ini.", "Let me know when you are around here. Until then, take this."]],
  [["Sampai ketemu lagi", "See you soon"], ["Kopdar tanpa kamu rasanya kurang ramai. Datang lagi, ya!", "The meet is not the same without you. Come again!"]],
];
export type Written = { from: string; look?: Look; /** For the logo of a sponsor. */ brand?: string; title: Text; body: Text };
/** A letter in words. */
export function written(l: Letter): Written {
  if (l.kind === "friend") { const m = member(l.who!), [title, body] = notes[(l.n + members.indexOf(m)) % notes.length]; return { from: m.name, look: m.look, title, body }; }
  if (l.kind === "thanks") return thanks(l);
  if (l.kind === "arisan") { const m = member(l.who!); return { from: m.name, look: m.look, title: ["Ikut arisan, yuk!", "Join our arisan!"], body: [`Aku mau kumpulkan ${ARISAN.people} orang. Semua bayar iuran yang sama, sehari sekali nama dikocok, dan yang keluar membawa pulang seluruh isi toples. Semua pasti kebagian satu kali. Kamu ikut?`, `I am bringing ${ARISAN.people} people together. Everybody puts in the same, a name is drawn once a day, and whoever it is takes the whole jar home. Everybody gets a turn. Are you in?`] }; }
  if (l.kind === "touring") { const m = member(l.who!), c = chapters[l.n]; return { from: m.name, look: m.look, title: [`Touring ke ${c.town[0]}`, `Road trip to ${c.town[1]}`], body: [`Libur panjang begini sayang kalau di rumah saja. Kami mau konvoi ke ${c.town[0]}. Bawa satu mobil, pilih gaya jalannya, dan kita berangkat bareng!`, `It would be a shame to stay home on a long holiday. We are driving to ${c.town[1]} together. Bring a car, pick how you like to travel, and come along!`] }; }
  if (l.kind === "sponsor") { const b = brands[Math.floor(Number(l.id.split("-")[1]) / 7) % 4], r = ranks[l.n]; return { from: b.name, brand: b.id, title: ["Uang sponsor mingguan", "This week's sponsor money"], body: [`Orang seterkenal kamu cocok dengan merek kami. Selama gelarmu ${r.name[0]}, setiap minggu kami kirim uang sponsor. Makin terkenal, makin besar.`, `Somebody as well known as you suits our brand. As long as people call you ${r.name[1]}, we send you money every week. The better known you are, the more it is.`] }; }
  if (l.kind === "pay" || l.kind === "deal") {
    const b = brand(l.who!), say = (title: Text, body: Text): Written => ({ from: b.name, brand: b.id, title, body });
    if (l.kind === "pay") return say(["Bayaran minggu ini", "Your pay for the week"], ["Target minggu lalu tercapai! Bayarannya belum sempat kamu ambil, jadi kami kirim lewat surat.", "You reached the goal last week! You had not collected your pay yet, so here it is."]);
    return l.n ? say(["Kontrak selesai, terima kasih!", "The contract is done, thank you!"], [`Tidak ada satu minggu pun yang terlewat. Ini bayaran penutup dan bonusnya. Sekarang ${b.name} makin percaya padamu.`, `You did not miss a single week. Here is the last pay with the bonus. ${b.name} trusts you more now.`])
      : say(["Kontrak sudah habis", "The contract is over"], ["Waktunya sudah habis, dan ada minggu yang targetnya belum tercapai. Tidak apa-apa. Stikernya kami lepas, dan kita bisa kerja sama lagi lain kali.", "Time is up, and one of the goals was not reached. Never mind. We took the sticker off, and we can work together again."]);
  }
  if (l.kind === "offer") return { from: "Garasi Gembul", title: ["Ada tawaran sponsor baru", "New offers from sponsors"], body: ["Tiga merek mencari mobil balap untuk stikernya minggu ini. Buka Balapan, lalu Sponsor, dan pilih yang cocok.", "Three brands want their sticker on a race car this week. Open Races, then Sponsors, and pick the one you like."] };
  if (l.kind === "rank") { const r = ranks[l.n]; return { from: CAFE_NAME, look: barista.look, title: [`Kamu sekarang ${r.name[0]}!`, `You are ${r.name[1]} now!`], body: [`Namamu makin sering disebut di kedai. Mulai sekarang semua memanggilmu ${r.name[0]}. Hadiah ini dari kami, dan setiap minggu ada sponsor yang mengirim ${r.week} koin.`, `People in the shop talk about you more and more. From now on everybody calls you ${r.name[1]}. This is a gift from us, and every week a sponsor will send you ${r.week} coins.`] }; }
  if (l.kind === "circle") return { from: CAFE_NAME, look: barista.look, title: [`${l.n} koneksi!`, `${l.n} connections!`], body: [`Kamu sudah kenal ${l.n} orang dari kopdar. Makin banyak yang kamu kenal, makin sering ada surat berisi hadiah.`, `You know ${l.n} people from the meets now. The more people you know, the more often a letter with a gift arrives.`] };
  if (l.kind === "expo") { const e = expoOf(l.n); return { from: e.host.name, look: e.host.look, title: [`Undangan pameran: ${e.theme.name[0]}`, `Exhibition: ${e.theme.name[1]}`], body: [`Aula Pameran buka selama ${e.days} hari. Temanya: ${e.theme.ask[0].toLowerCase()}. Hadiahnya gems. Bawa mobil terbaikmu!`, `The Exhibition Hall is open for ${e.days} days. The theme: ${e.theme.ask[1].toLowerCase()}. The prizes are gems. Bring your best car!`] }; }
  if (l.kind === "meet") {
    const x = meetOn(l.n), ride = x?.kind === "sunmori", who = ride ? captain : barista;
    return { from: who.name, look: who.look, title: ride ? ["Undangan Sunmori", "Come to the Sunmori"] : [`Undangan kopdar: ${x?.theme?.name[0] ?? "Kopdar"}`, `Come to the meet: ${x?.theme?.name[1] ?? "Kopdar"}`],
      body: ride ? [`Minggu pagi kita jalan bareng lewat ${x!.route!.name[0]}, lalu ngopi di ${CAFE_NAME}. Bawa mobil apa saja!`, `On Sunday morning we ride past ${x!.route!.name[1]} together, and then we have coffee at ${CAFE_NAME}. Any car will do!`]
        : [`Hari ini anak-anak kumpul di ${CAFE_NAME}. Kalau membawa ${x?.theme?.ask[0] ?? "mobil"}, kamu makin dilirik. Mobil lain juga boleh.`, `Everybody meets at ${CAFE_NAME} today. Bring ${x?.theme?.ask[1] ?? "a car"} and people will notice you more. Any other car is fine too.`] };
  }
  return { from: "Garasi Gembul", title: ["Kotak suratmu sudah terpasang", "Your mailbox is ready"], body: [`Undangan, surat dari teman, dan hadiahnya datang ke sini. Mulai level ${KOPDAR.level} kamu bisa ikut kopdar dan Sunmori di ${CAFE_NAME}, kedai kopi baru di peta. Di sana kamu mendapat koneksi dan jadi terkenal.`, `Invitations, letters from friends and their gifts arrive here. From level ${KOPDAR.level} you can join the meets and the Sunmori at ${CAFE_NAME}, the new coffee shop on the map. That is where you make connections and become known.`] };
}
