// VIP: a rank for what you spend in the game. Only coins and gems count, there is no real money anywhere.
import { GEMS } from "./catalog.ts";

export const VIP = { /** Points for one gem that is spent. One coin is one point. */ gem: GEMS.coins, /** Garages from before VIP get points for what they own, up to this. */ old: 50_000, /** From this level on a new name is free. */ rename: 4 };
export type Vip = { /** Every coin spent, and the gems at their worth. */ spent: number; /** The day of the last daily gift. */ day: string; /** The levels whose one-time gift was taken. */ taken: number[] };
export const NO_VIP: Vip = { spent: 0, day: "", taken: [] };
type Gift = { coins: number; credits?: number };
/** `job` is the share that finished jobs pay on top. */
export type VipLevel = { level: number; at: number; gift: Gift; daily: Gift; job: number };
export const vips: VipLevel[] = [
  { at: 5_000, gift: { coins: 500, credits: 1 }, daily: { coins: 60 }, job: 0.01 },
  { at: 15_000, gift: { coins: 1_000, credits: 1 }, daily: { coins: 90 }, job: 0.02 },
  { at: 35_000, gift: { coins: 1_500, credits: 2 }, daily: { coins: 120 }, job: 0.03 },
  { at: 75_000, gift: { coins: 2_500, credits: 3 }, daily: { coins: 160 }, job: 0.04 },
  { at: 150_000, gift: { coins: 4_000, credits: 4 }, daily: { coins: 200 }, job: 0.05 },
  { at: 300_000, gift: { coins: 6_000, credits: 5 }, daily: { coins: 260 }, job: 0.06 },
  { at: 550_000, gift: { coins: 9_000, credits: 6 }, daily: { coins: 330 }, job: 0.07 },
  { at: 900_000, gift: { coins: 13_000, credits: 8 }, daily: { coins: 420 }, job: 0.08 },
  { at: 1_400_000, gift: { coins: 18_000, credits: 10 }, daily: { coins: 520, credits: 1 }, job: 0.09 },
  { at: 2_000_000, gift: { coins: 25_000, credits: 15 }, daily: { coins: 650, credits: 1 }, job: 0.1 },
].map((v, i) => ({ level: i + 1, ...v }));
export const MAX_VIP = vips.length;
/** 0 before the first level. */
export const vipLevel = (spent: number) => vips.filter((v) => spent >= v.at).length;
/** Where you are, what comes next, and how far the way there is done, from 0 to 1. */
export function vipNow(v: Vip) {
  const level = vipLevel(v.spent), here = vips[level - 1], next = vips[level], from = here?.at ?? 0;
  return { level, here, next, left: next ? next.at - v.spent : 0, share: next ? (v.spent - from) / (next.at - from) : 1 };
}
/** What VIP adds to the pay of a job. */
export const vipPay = (v: Vip, coins: number) => Math.round(coins * (vipNow(v).here?.job ?? 0));
/** Gifts that wait: the one of today, and the levels whose gift was not taken yet. */
export const vipGifts = (v: Vip, day: string) => { const { level, here } = vipNow(v); return { daily: here && v.day !== day ? here.daily : null, levels: vips.filter((x) => x.level <= level && !v.taken.includes(x.level)) }; };
export const spentOn = (r: { coins?: number; credits?: number }) => Math.max(0, -(r.coins ?? 0)) + Math.max(0, -(r.credits ?? 0)) * VIP.gem;
