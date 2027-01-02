"use client";
import { company, hitOf } from "./insure";
import { POT } from "./pot.ts";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useToast } from "@/components/ui/toast";
import { api, type Loaded } from "./api";
import { carModel, levelReward } from "./catalog";
import { GameError, type Actions, type ErrorCode, type Input, type Outcome, type Reward, type State } from "./engine";
import { useLang, type Text } from "./i18n";
import { enterGame, play } from "./sound";
import type { Effect } from "./synth";
import { formatAmount } from "@/components/ui/format";

const messages: Record<ErrorCode, Text> = {
  f1_first: ["Beli mobil F1 dulu. Yang termurah Haas VF-26", "Buy an F1 car first. The cheapest is the Haas VF-26"], f1_open: ["Selesaikan dulu balapan F1 yang sudah dibayar", "Finish the F1 race you already paid for first"],
  nascar_first: ["Beli Chevrolet Camaro ZL1 NASCAR dulu", "Buy the NASCAR Chevrolet Camaro ZL1 first"], nascar_open: ["Selesaikan dulu balapan NASCAR yang sudah dibayar", "Finish the NASCAR race you already paid for first"],
  block: ["Cara ini tidak bisa dipakai di sini", "That does not work here"],
  coins: ["Koinmu belum cukup", "Not enough coins"], credits: ["Gems-mu belum cukup", "Not enough gems"], level: ["Levelmu belum cukup", "Your level is too low"],
  bet: ["Mobil ini sedang dipertaruhkan", "This car is at stake"], worth: ["Mobilmu kurang berharga untuk taruhan ini", "Your car is not worth enough for this bet"],
  tokens: ["Belum cukup untuk ditukar", "You do not have enough to trade yet"],
  pals: ["Tempat untuk teman sudah penuh", "There is no room for more friends"],
  seats: ["Kursinya tidak cukup", "There are not enough seats"],
  crew: ["Karyawan ini masih sibuk", "This employee is still busy"],
  workers: ["Semua pekerja sedang sibuk", "All your workers are busy"], bay_busy: ["Lapak ini sedang dipakai", "This bay is in use"], no_bay: ["Lapak ini tidak ada di garasi", "This bay is not in the garage"],
  not_ready: ["Belum selesai", "Not finished yet"], gone: ["Ini sudah tidak ada", "This is no longer there"], busy: ["Sedang dipakai, tunggu dulu", "It is in use right now"], last_car: ["Sisakan satu mobil", "Keep at least one car"], price: ["Harga pasar baru saja berubah. Cek harga barunya.", "The market price just changed. Check the new one."], prints: ["Tempat livery buatanmu penuh. Hapus satu dulu.", "There is no room for more of your own liveries. Remove one first."], spin: ["Ambil dulu mobil dari Mystery Box", "Take the car from the Mystery Box first"],
  yard: ["Mobil rongsokan ini sudah tidak ada. Lihat yang baru.", "This wreck is gone. Have a look at the new ones."], parts: ["Suku cadangnya belum cukup", "You do not have enough parts yet"], projects: ["Bengkel rongsokan penuh. Selesaikan satu mobil dulu.", "The workshop corner is full. Finish a car first."],
  outbid: ["Keduluan! Harganya sudah naik.", "Somebody was quicker. The price went up."], sale: ["Selesaikan dulu lelang yang sedang berjalan", "Finish the sale that is going on first"], sales: ["Jatah lelang mobilmu hari ini sudah habis", "You cannot bring more cars to the auction today"],
  pot_day: [`Balapan taruhan koin paling banyak ${POT.perDay} kali sehari`, `At most ${POT.perDay} coin races a day`], pot_open: ["Selesaikan dulu taruhan koinmu yang masih berjalan", "Finish the coin race you are in first"],
  kind: ["Mobil listrik dan mobil bensin balapannya terpisah", "Electric cars and gasoline cars race apart from each other"],
  power: ["Tenaga mobil ini melebihi batas kelasnya", "This car is over the power limit of the class"],
  team: ["Jumlah mobil di tim belum pas", "The team does not have the right number of cars"],
  cinema_day: ["Bioskop tutup sampai besok", "The cinema is closed until tomorrow"],
  quiz_open: ["Selesaikan dulu kuis yang sedang jalan", "Finish the quiz that is on first"],
  cinema_open: ["Selesaikan dulu film yang sedang jalan", "Finish the show that is on first"],
  sponsors: ["Semua tempat kontrak sudah terisi", "All your contract places are taken"],
  sponsor_car: ["Mobil ini sudah memakai stiker sponsor lain", "This car already carries another sponsor"],
  sticker_others: ["Kumpulkan dulu tiga stiker lain dari toko ini", "Get the other three stickers of this shop first"],
  dream_day: ["Hari ini sudah cukup. Tetangga datang lagi besok", "That is enough for today. The neighbors come back tomorrow"],
  dream_open: ["Selesaikan dulu mobil yang masih kamu kerjakan", "Finish the car you are working on first"],
  wish: ["Mobil ini belum sesuai permintaan tamunya", "This car is not what the guest asked for"],
  meet: ["Ikut kopdarnya dulu, baru mengobrol", "Join the meet first, then talk to people"],
  ev_fuel: ["Mobil listrik dicas, mobil lain diisi bensin.", "Electric cars charge, other cars take fuel."], no_charger: ["Belum ada alat cas di garasimu", "There is no charger in your garage"], token: ["Token listrik garasimu habis", "The electricity of your garage has run out"], plugs: ["Semua alat cas sedang dipakai", "Every charger is in use"],
  ev_tires: ["Ban ini khusus mobil listrik. Mobil bensin memakai ban bensin.", "These tires are for electric cars only. Petrol cars wear petrol tires."],
  gas_tires: ["Ban ini khusus mobil bensin. Mobil listrik memakai ban EV.", "These tires are for petrol cars only. Electric cars wear EV tires."],
  ev_livery: ["Mobil dari dealer merek belum bisa memakai livery atau stiker sponsor.", "Cars from the brand dealers cannot wear a livery or a sponsor's sticker yet."],
  trials: ["Jatah test drive di dealer ini sudah habis. Besok lagi, ya.", "No more test drives at this dealer today. Come back tomorrow."], quiz_done: ["Jatah kuis hari ini sudah habis. Besok lagi, ya.", "No more quizzes today. Come back tomorrow."], hrd_budget: ["Di atas anggaran gaji dealer ini", "Above the wage budget of this dealer"], hrd_talked: ["Gajinya sudah dibahas bulan ini", "This pay was already discussed this month"], fair_ticket: ["Beli tiket masuk hari ini dulu", "Buy a ticket for today first"], fair_closed: ["Pamerannya sedang tutup", "The motor show is closed"], fair_booth: ["Susunan mobil di booth ini baru berganti. Lihat yang baru.", "The cars on this booth just changed. Have a look at the new ones."],
  not_here: ["Dealer ini tidak menyervis mobil itu", "This dealer does not service that car"], trade_up: ["Nilai mobilmu sudah setara atau lebih. Pilih mobil yang lebih mahal.", "Your car is worth as much or more. Choose a dearer one."],
  dealer: ["Mobil di dealer baru saja berganti. Lihat susunan barunya.", "The dealer just changed the cars. Have a look at the new ones."],
  layout: ["Ada barang yang bertumpuk", "Some things overlap"], no_room: ["Garasi penuh", "The garage is full"], max: ["Garasi sudah paling besar", "The garage is at its largest"], color: ["Kode warna tidak dikenal", "That color code is not valid"],
  land: ["Beli dulu lahannya di Toko", "Buy the land in the shop first"], building: ["Gedungnya masih dibangun", "The building is not finished yet"],
  damaged: ["Mobil ini rusak. Perbaiki dulu", "This car is damaged. Have it fixed first"], insured: ["Mobil ini masih diasuransikan", "This car is still insured"], not_covered: ["Asuransinya tidak menanggung ini", "The insurance does not cover this"],
  bus_line: ["Trayek ini belum terbuka", "This line is not open yet"], bus_empty: ["Bensin atau baterainya tidak cukup. Isi dulu.", "Not enough fuel or battery. Fill it up first."], bus_place: ["Bus itu tidak berada di trayek ini", "That coach does not stand on this line"],
  wash_gone: ["Pelanggan itu sudah pergi. Lihat antrean yang baru.", "That customer has left. Have a look at the new queue."], wash_full: ["Tempat atau pekerjanya tidak cukup", "Not enough bays or workers"], wash_power: ["Listriknya padam. Bayar dulu tagihannya.", "The power is off. Pay the bill first."],
  biz_name: ["Nama usaha 3 sampai 20 karakter: huruf, angka, spasi, dan tanda & ' . ! -", "A business name has 3 to 20 characters: letters, digits, spaces and & ' . ! -"], chore_busy: ["Selesaikan dulu kegiatan yang sedang berjalan.", "Finish the job that is under way first."], shelf_full: ["Raknya masih penuh.", "The shelf is still full."], arisan_wait: ["Kocokan hari ini sudah selesai. Berikutnya besok.", "Today's draw is done. The next one is tomorrow."], invite_gone: ["Undangan ini sudah lewat.", "This invitation is over."],
  power_out: ["Listriknya padam. Isi token dulu.", "The power is out. Put in a token first."], audio_gone: ["Pelanggan itu sudah pergi. Lihat antrean yang baru.", "That customer has left. Have a look at the new queue."], audio_full: ["Tempat pasang atau pekerjanya sedang penuh", "No free bay, or that person is busy"], ac_full: ["Teknisi atau tempat servisnya sedang penuh", "No free bay or technician for that many"], talk_over: ["Pembicaraannya sudah selesai", "That talk is over"], wage_pay: ["Gajinya sudah di bawah yang boleh", "That pay is not possible"], side_busy: ["Selesaikan dulu side job yang sekarang", "Finish the side job you have first"], side_wait: ["Mereka belum mau bicara lagi. Coba nanti.", "They do not want to talk yet. Try later."], audio_bill: ["Listriknya diputus. Bayar dulu tagihan yang telat.", "The power is off. Pay the late bill first."],
  angkot_need: ["Angkot ini tidak cocok untuk pesanan itu", "This angkot does not fit that request"],
  truck_need: ["Pesanan ini butuh truk yang lebih besar", "This request needs a bigger truck"],
  aid_need: ["Pesanan ini butuh ambulans yang lebih bagus", "This request needs a better ambulance"], aid_rentals: ["Ambulansmu belum cukup sering disewa", "Your ambulances have not been rented often enough yet"],
  travel_few: ["Penumpangnya belum cukup untuk menutup biaya jalan", "Not enough riders yet to pay for the trip"], travel_profit: ["Untung travelmu belum cukup", "Your travel business has not made enough profit yet"],
  name: ["Pakai 3 sampai 20 huruf atau angka", "Use 3 to 20 letters or numbers"], ended: ["Ini sudah berakhir", "This is over"], claimed: ["Sudah diambil", "Already claimed"], race: ["Balapan ini tidak bisa dinilai", "This race could not be scored"],
  tutorial: ["Selesaikan panduan dulu", "Finish the tutorial first"],
  fuel: ["Bensin mobil ini belum cukup", "This car does not have enough fuel"], shop: ["Mobil ini masih di pom bensin atau bengkel", "This car is still at the pump or in the workshop"], care: ["Mobil ini perlu servis dulu", "This car needs service first"], engine_max: ["Bagian ini sudah MAX", "This part is at its best"], tuning: ["Mesin mobil ini masih dikerjakan", "The engine of this car is still being worked on"],
};
/** What an action sounds like when it pays or costs nothing. */
const sounds: Partial<Record<keyof Actions, Effect>> = { startAc: "work", startVolt: "work", startRepair: "work", setRepair: "tap", repairBonus: "tap", viewComplaint: "tap", raiseStaff: "coins", bonusStaff: "coins", fitLamp: "work", setVolt: "tap", buyGear: "buy", postJob: "stamp", closeJob: "tap", meetStaff: "tap", answerStaff: "tap", fireStaff: "tap", payWages: "coins", setAc: "tap", takeSide: "stamp", startAudio: "work", startInterior: "work", fitInterior: "work", autoPay: "tap", startJob: "work", startDelivery: "drive", startTour: "drive", snap: "snap", saveLayout: "work", seasonGift: "coins", seasonTask: "coins", seasonItem: "buy", claimDaily: "level", tuneUp: "work", tuneRush: "level", tuneDone: "level", junkDig: "shake", junkFit: "work", junkDone: "prize", fitPlate: "work", joinMeet: "drive", startPrix: "drive", buildBiz: "work", growBiz: "work", moveBiz: "work", waveCeleb: "tap", openDream: "drive", dressDream: "bolt", peekDream: "tap", hintDream: "tap", leaveDream: "tap", stickBoard: "stamp", signSponsor: "stamp", startShow: "buy", growCinema: "work", moveSponsor: "stamp", quitSponsor: "tap", checkSponsors: "tap", buySticker: "buy", dropMail: "tap", readLetter: "tap" };
type Gain = Reward & { key: number; /** The part of the coins that was for being quick. */ quick?: number };
type Store = {
  state: State; gain: Gain | null; pending: string | null;
  /** Runs an action. Shows the reason and returns null when it is refused. `tag` marks the button that waits. */
  act: <K extends keyof Actions>(action: K, input: Input<K>, tag?: string) => Promise<Outcome | null>;
  reset: () => Promise<void>;
  /** Puts a backup in the place of this garage. False when the browser refused to store it. */
  restore: (s: State, pictures?: Record<string, string>) => Promise<boolean>;
};
const Ctx = createContext<Store | null>(null);
export const useGame = () => { const s = useContext(Ctx); if (!s) throw new Error("No game"); return s; };

export function GameProvider({ children, fallback }: { children: ReactNode; fallback: (status: "loading" | "none" | "broken", api: { create: (name: string) => Promise<void>; reset: () => Promise<void>; restore: Store["restore"] }) => ReactNode }) {
  const [loaded, setLoaded] = useState<Loaded | { status: "loading" }>({ status: "loading" });
  const [gain, setGain] = useState<Gain | null>(null), [pending, setPending] = useState<string | null>(null);
  const last = useRef({ tag: "", at: 0 }), purse = useRef<State | null>(null), busy = useRef(false), toast = useToast(), { lang, t } = useLang();
  useEffect(() => { const load = () => api.load().then(setLoaded, () => setLoaded({ status: "broken" })); load(); return api.onChange(load); }, []);
  useEffect(enterGame, []);
  useEffect(() => { purse.current = loaded.status === "ready" ? loaded.state : null; }, [loaded]);

  const act = useCallback<Store["act"]>(async (action, input, tag) => {
    // A double click is one wish, not two. Saves are instant here, so waiting for the first one is not enough.
    const key = tag ?? action, at = performance.now();
    if (busy.current || (last.current.tag === key && at - last.current.at < 600)) return null;
    last.current = { tag: key, at };
    busy.current = true; setPending(key);
    try {
      const { state, ...out } = await api.act(action, input);
      setLoaded({ status: "ready", state }); const had = purse.current; if (action === "travel" || action === "clearBlock") play("drive");
      if (action === "stamp" && !out.reward?.levels.length) play("stamp"); else if (action !== "visit" && !out.prize && !out.chest && !out.verdict && !out.race && !out.prix) play(out.reward?.levels.length ? "level" : out.reward?.credits ? "gems" : out.reward?.coins ? "coins" : sounds[action] ?? (had && (state.coins < had.coins || state.credits < had.credits) ? "buy" : "tap"));
      if (out.reward) {
        setGain({ ...out.reward, key: Date.now(), quick: out.quick });
        // Several levels at once are one message.
        const up = out.reward.levels, level = up.at(-1), paid = up.map(levelReward), coins = formatAmount(paid.reduce((n, x) => n + x.coins, 0), lang), gems = paid.reduce((n, x) => n + (x.credits ?? 0), 0), cars = state.cars.filter((c) => up.some((l) => c.id === `level-${l}`)).map((c) => carModel(c.model).name).join(", ");
        if (level) toast({ tone: "level", title: t(`Naik ke level ${level}`, `You reached level ${level}`), detail: t(`Hadiah ${coins} koin${gems ? ` dan ${gems} gems` : ""}${cars ? `, ditambah mobil ${cars}` : ""}. Tangki semua mobil diisi penuh.`, `Reward: ${coins} coins${gems ? ` and ${gems} gems` : ""}${cars ? `, plus a car: ${cars}` : ""}. The tank is full again.`) });
      }
      if (out.hit) { const h = out.hit, name = carModel(state.cars.find((c) => c.id === h.car)!.model).name; toast({ tone: "error", title: `${name}: ${t(...hitOf(h.id).name).toLowerCase()}`, detail: h.co ? t(`${company(h.co).name} menanggungnya. Tekan mobilnya untuk klaim.`, `${company(h.co).name} covers it. Press the car to make a claim.`) : t("Tekan mobilnya untuk memperbaiki.", "Press the car to have it fixed.") }); }
      return out;
    } catch (e) {
      play("no");
      if (e instanceof GameError) toast({ tone: "error", title: t(...messages[e.code]) });
      else { console.warn(e); toast({ tone: "error", title: t("Tidak tersimpan", "Not saved"), detail: t("Browser menolak menyimpan data. Periksa ruang penyimpanan.", "The browser refused to store data. Check its storage.") }); }
      return null;
    } finally { busy.current = false; setPending(null); }
  }, [toast, t, lang]);
  const reset = useCallback(async () => { await api.reset(); setLoaded({ status: "none" }); setGain(null); }, []);
  const restore = useCallback<Store["restore"]>(async (state, pictures) => {
    try { await api.restore(state, pictures); } catch (e) { console.warn(e); toast({ tone: "error", title: t("Tidak tersimpan", "Not saved"), detail: t("Browser menolak menyimpan data. Garasimu tidak berubah.", "The browser refused to store data. Your garage did not change.") }); return false; }
    setLoaded({ status: "ready", state }); setGain(null); toast({ tone: "reward", title: t("Garasi dipulihkan", "Garage restored"), detail: t(`Selamat datang kembali, ${state.name}.`, `Welcome back, ${state.name}.`) }); return true;
  }, [toast, t]);
  const create = useCallback(async (name: string) => setLoaded({ status: "ready", state: await api.create(name) }), []);

  if (loaded.status !== "ready") return fallback(loaded.status, { create, reset, restore });
  return <Ctx value={{ state: loaded.state, gain, pending, act, reset, restore }}>{children}</Ctx>;
}

/** The time, refreshed a few times a second. */
export function useNow(every = 250) {
  const [now, set] = useState(() => api.now());
  useEffect(() => { const id = setInterval(() => set(api.now()), every); return () => clearInterval(id); }, [every]);
  return now;
}
