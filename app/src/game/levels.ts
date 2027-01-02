// What every level brings: its prize, and everything in the game that opens there. Nothing is written down twice, it is all read from the lists.
import { RENT } from "./rent.ts";
import { BENCH, engines } from "./bench.ts";
import { DYNO } from "./dyno.ts";
import { licenses } from "./school.ts";
import { TAXI } from "./taxi.ts";
import { TRAVEL } from "./travel.ts";
import { AID } from "./ambulance.ts";
import { HAUL } from "./trucks.ts";
import { CARWASH } from "./carwash.ts";
import { AUDIO } from "./audio.ts";
import { INTERIOR } from "./interior.ts";
import { TAX } from "./tax.ts";
import { AC } from "./ac.ts";
import { REPAIR } from "./repair.ts";
import { VOLT } from "./volt.ts";
import { SIDE, sideJobs } from "./sidejob.ts";
import { ANGKOT } from "./angkot.ts";
import { BUS } from "./bus.ts";
import { companies, INSURE } from "./insure.ts";
import { TOW, trucks } from "./tow.ts";
import { tracks } from "./drift.ts";
import { GIFT, gifts } from "./gifts.ts";
import { QUIZ } from "./quiz.ts";
import { CINEMA, films, ups } from "./cinema.ts";
import { brands, SPONSOR } from "./sponsor.ts";
import { AUCTION } from "./auction.ts";
import * as cat from "./catalog.ts";
import { neighbors } from "./hood.ts";
import { KOPDAR } from "./kopdar.ts";
import { JUNK } from "./junkyard.ts";
import { liveries } from "./livery.ts";
import { plates } from "./plates.ts";
import { lofts } from "./loft.ts";
import { crew } from "./people.ts";
import { PIT_LEVELS, placesAt } from "./pit.ts";
import { cups } from "./prix.ts";
import { leagues } from "./champ.ts";
import { tables } from "./pot.ts";
import { spinBoxes } from "./spin.ts";
import { modes } from "./story.ts";

type Text = readonly [string, string];
/** Ten levels each. */
export const ranks: { from: number; to: number; name: Text }[] = [
  { from: 1, to: 10, name: ["Montir Pemula", "Rookie Mechanic"] }, { from: 11, to: 20, name: ["Juragan Bengkel", "Workshop Boss"] }, { from: 21, to: 30, name: ["Raja Modifikasi", "Tuning King"] },
  { from: 31, to: 40, name: ["Master Garasi", "Garage Master"] }, { from: 41, to: 50, name: ["Legenda Kota", "City Legend"] }, { from: 51, to: 60, name: ["Bintang Drag", "Drag Star"] }, { from: 61, to: 70, name: ["Jagoan Nusantara", "Archipelago Ace"] },
  { from: 71, to: 80, name: ["Kolektor Elite", "Elite Collector"] }, { from: 81, to: 90, name: ["Sultan Garasi", "Garage Sultan"] }, { from: 91, to: 100, name: ["Legenda Abadi", "Eternal Legend"] },
  { from: 101, to: 110, name: ["Penakluk Kota", "Conqueror of the City"] }, { from: 111, to: 120, name: ["Panglima Bengkel", "Workshop Commander"] }, { from: 121, to: 130, name: ["Juragan Lintas Pulau", "Boss of the Islands"] }, { from: 131, to: 140, name: ["Maestro Mesin", "Engine Maestro"] }, { from: 141, to: 150, name: ["Taipan Otomotif", "Motoring Tycoon"] },
  { from: 151, to: 160, name: ["Pangeran Aspal", "Prince of the Road"] }, { from: 161, to: 170, name: ["Kaisar Turbo", "Turbo Emperor"] }, { from: 171, to: 180, name: ["Penjaga Sejarah", "Keeper of History"] }, { from: 181, to: 190, name: ["Ikon Dunia", "World Icon"] }, { from: 191, to: cat.MAX_LEVEL, name: ["Dewa Garasi", "Garage Deity"] },
];
export const rankOf = (level: number) => ranks.find((r) => level <= r.to) ?? ranks.at(-1)!;

/** Things with a picture of their own, and everything else under a heading. */
export type Shown = { kind: "car" | "item" | "floor" | "wall"; id: string; name: Text };
export type Opened = { shown: Shown[]; other: { what: Text; names: Text[] }[] };
export function opensAt(level: number): Opened {
  const here = <T extends { level: number; name: Text }>(list: readonly T[]) => list.filter((x) => x.level === level), names = (list: readonly { level: number; name: Text }[]) => here(list).map((x) => x.name), same = (n: string): Text => [n, n];
  const lot = cat.lots.find((l, i) => i && l.level === level), up = lofts.findIndex((l) => l.level === level), hands = cat.workersAt(level);
  const other: Opened["other"] = [
    { what: ["Kado tetangga", "Gifts for neighbors"], names: level === GIFT.level ? [["Buka", "Open"]] : names(gifts) },
    { what: ["Balapan drift", "Drift races"], names: names(tracks) },
    { what: ["Kuis mobil", "Car quiz"], names: level === QUIZ.level ? [["Buka", "Open"]] : [] },
    { what: ["Bioskop drive-in", "Drive-in cinema"], names: level === CINEMA.level ? [["Buka", "Open"]] : [...ups.flatMap((u) => (u.steps.some((x) => x.level === level) ? [u.name] : []))] }, { what: ["Film", "Films"], names: names(films) },
    { what: ["Sponsor", "Sponsors"], names: SPONSOR.slots[0] === level ? [["Buka", "Open"]] : (SPONSOR.slots as readonly number[]).includes(level) ? [["Satu kontrak lagi", "One more contract"]] : [] }, { what: ["Sponsor baru", "New sponsor"], names: level > SPONSOR.level ? brands.filter((b) => b.level === level).map((b) => [b.name, b.name] as const) : [] },
    { what: ["Lahan", "Land"], names: lot ? [same(`${lot.size} x ${lot.size}`)] : [] },
    { what: ["Lantai 2", "Second floor"], names: up < 0 ? [] : [[`sampai ${(up + 2) ** 2} mobil`, `up to ${(up + 2) ** 2} cars`]] },
    { what: ["Pekerja", "Workers"], names: level > 1 && hands > cat.workersAt(level - 1) ? [[`jadi ${hands} orang`, `now ${hands}`]] : [] },
    { what: ["Pekerjaan", "Jobs"], names: names(cat.jobs) }, { what: ["Karyawan", "Employees"], names: crew.filter((x) => x.level === level).map((x) => same(x.name)) },
    { what: ["Kru balap", "Race crew"], names: PIT_LEVELS.includes(level) ? [[`bisa ${placesAt(level)} orang`, placesAt(level) === 1 ? "1 person" : `up to ${placesAt(level)} people`]] : [] },
    { what: ["Rakit mesin", "Engine bench"], names: level === BENCH.level ? [["Buka", "Open"]] : engines.filter((x) => x.level === level).map((x) => x.name) },
    { what: ["Asuransi mobil", "Car insurance"], names: level === INSURE.level ? [["Menara Asuransi di Peta kunjungan", "Insurance Tower on the map"]] : companies.filter((c) => c.level === level).map((c) => [c.name, c.name] as const) },
    { what: ["Terminal Bus", "Bus Terminal"], names: level === BUS.level ? [["Lahannya dijual di Toko", "Land for sale in the shop"]] : [] },
    { what: ["Cuci mobil", "Car wash"], names: level === CARWASH.level ? [["Lahannya dijual di Toko", "Land for sale in the shop"]] : [] },
    { what: ["Spesialis Audio Mobil", "Car audio specialist"], names: level === AUDIO.level ? [["Lahannya dijual di Toko", "Land for sale in the shop"]] : [] }, { what: ["Spesialis Desain Interior", "Car interior specialist"], names: level === INTERIOR.level ? [["Lahannya dijual di Toko", "Land for sale in the shop"]] : [] }, { what: ["Spesialis AC", "AC specialist"], names: level === AC.level ? [["Lahannya dijual di Toko", "Land for sale in the shop"]] : [] }, { what: ["Spesialis Kelistrikan", "Car electrics specialist"], names: level === VOLT.level ? [["Lahannya dijual di Toko", "Land for sale in the shop"]] : [] }, { what: ["Bengkel Mobil", "Car workshop"], names: level === REPAIR.level ? [["Lahannya dijual di Toko", "Land for sale in the shop"]] : [] }, { what: ["Side job", "Side jobs"], names: level === SIDE.level ? [["Buka di jendela Misi", "Open in the Missions window"]] : sideJobs.filter((j) => j.level === level).map((j) => j.name) }, { what: ["Pajak", "Taxes"], names: level === TAX.level ? [["Bayar sebulan sekali di Keuangan", "Paid once a month under Finances"]] : [] },
    { what: ["Garasi Angkot", "Angkot Garage"], names: level === ANGKOT.level ? [["Lahannya dijual di Toko", "Land for sale in the shop"]] : [] },
    { what: ["Nadh Truck", "Nadh Truck"], names: level === HAUL.level ? [["Lahan usaha truknya dijual di Toko", "Land for the truck business, for sale in the shop"]] : [] },
    { what: ["Sewa ambulans", "Ambulances for hire"], names: level === AID.level ? [["Lahan rumah sakitnya dijual di Toko", "Land for the hospital, for sale in the shop"]] : [] },
    { what: ["Usaha travel", "Travel business"], names: level === TRAVEL.level ? [["Lahannya dijual di Toko", "Land for sale in the shop"]] : [] },
    { what: ["Taxi online", "Online taxi"], names: level === TAXI.level ? [["Lahannya dijual di Toko", "Land for sale in the shop"]] : [] },
    { what: ["Sekolah mengemudi", "Driving school"], names: names(licenses) },
    { what: ["Uji tenaga", "Power test"], names: level === DYNO.level ? [["Buka", "Open"]] : [] },
    { what: ["Mobil derek", "Tow truck"], names: level === TOW.level ? [["Lahannya dijual di Toko", "Land for sale in the shop"]] : trucks.filter((x) => x.level === level).map((x) => x.name) },
    { what: ["Sewa mobil", "Car rental"], names: level === RENT.level ? [["Buka", "Open"]] : (RENT.slots as readonly number[]).includes(level) ? [["Satu mobil lagi", "One more car"]] : [] },
    { what: ["Antar barang", "Deliveries"], names: names(cat.deliveries) }, { what: ["Jalan-jalan", "Long trips"], names: names(cat.tours) },
    { what: ["Mode cerita", "Story mode"], names: names(modes) }, { what: ["Tempat balap", "Racing places"], names: names(cat.spots) }, { what: ["Grand Prix tim", "Team Grand Prix"], names: names(cups) }, { what: ["Kejuaraan balap", "Championships"], names: names(leagues) }, { what: ["Taruhan koin", "Coin races"], names: names(tables) }, { what: ["Lawan", "Rivals"], names: cat.rivals.filter((x) => x.level === level).map((x) => same(x.name)) }, { what: ["Tetangga", "Neighbors"], names: neighbors.filter((x) => x.level === level).map((x) => same(x.name)) },
    { what: ["Misi berantai", "Mission chains"], names: names(cat.chains) }, { what: ["Mystery Box", "Mystery Box"], names: names(spinBoxes) },
    { what: ["Tempat rongsokan", "Junkyard"], names: level === JUNK.level ? [["Buka", "Open"]] : [] }, { what: ["Kopdar dan Sunmori", "Car meets"], names: level === KOPDAR.level ? [["Buka", "Open"]] : [] }, { what: ["Balai lelang", "Auction hall"], names: level === AUCTION.level ? [["Buka", "Open"]] : [] },
    { what: ["Pelek", "Rims"], names: names(cat.allRims) }, { what: ["Part", "Parts"], names: names([...cat.parts, ...cat.evTires]) }, { what: ["Livery", "Liveries"], names: names(liveries) }, { what: ["Pelat nomor", "Number plates"], names: names(plates.slice(1)) }, { what: ["Baju", "Clothes"], names: names(cat.clothes.filter((c) => c.price)) },
  ];
  return { other: other.filter((x) => x.names.length), shown: [
    ...[...cat.cars, ...cat.dealerCars].filter((x) => x.level === level).map((x): Shown => ({ kind: "car", id: x.id, name: same(x.name) })),
    ...here(cat.items.filter((x) => !x.gift)).map((x): Shown => ({ kind: "item", id: x.id, name: x.name })), ...here(cat.roomStyles.filter((x) => x.price)).map((x): Shown => ({ kind: x.kind, id: x.id, name: x.name })) ] };
}
