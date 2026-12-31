// Akun di dalam Pengaturan game: ekspor, ganti kata sandi, dan keluar. Memakai komponen game supaya rupanya sama.
import { useState } from "react";
import { FileUp, Download, KeyRound, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { useLang } from "@/game/i18n";
import { AccountError, changePassword, current, exportText } from "../../platform/akun";
import { saveTo, share } from "../../platform/berkas";
import { leave } from "../../screens/leave";
import { useTrouble } from "../../screens/login";

export function AccountTools() {
  const { t } = useLang(), toast = useToast(), say = useTrouble(), [open, setOpen] = useState(false), [old, setOld] = useState(""), [next, setNext] = useState(""), [bad, setBad] = useState<{ at: "old" | "next"; text: string } | null>(null), [busy, setBusy] = useState(false), me = current(); if (!me) return null;
  const hand = async (how: "share" | "save") => { try { const x = exportText(me.id); if (how === "share") await share(x.name, x.text); else if (await saveTo(x.name, x.text)) toast({ tone: "reward", title: t("Akun diekspor", "Account exported"), detail: x.name }); } catch (e) { toast({ tone: "error", title: say(e) }); } };
  const change = async () => { setBusy(true); setBad(null); try { await changePassword(old, next); setOpen(false); setOld(""); setNext(""); toast({ tone: "reward", title: t("Kata sandi diganti", "Password changed") }); } catch (e) { setBad({ at: e instanceof AccountError && e.why === "wrong" ? "old" : "next", text: say(e) }); } finally { setBusy(false); } };
  return <section className="mt-3 w-full basis-full rounded-md border-2 border-accent bg-accent-soft p-3"><h3 className="wide text-base">{t("Akun", "Account")}: {me.id}</h3><p className="mb-2 text-sm text-muted">{t("Bawa akun ini ke HP lain: ekspor filenya, impor di halaman masuk, lalu pakai kata sandi yang sama. Foto album dan lagumu sendiri tidak ikut.", "Take this account to another phone: export the file, import it on the login page and use the same password. Album photos and your own songs do not come along.")}</p>
    <div className="flex flex-wrap gap-2"><Button onClick={() => hand("save")}><Download aria-hidden className="size-5" />{t("Simpan ke HP", "Save to the phone")}</Button><Button variant="secondary" onClick={() => hand("share")}><FileUp aria-hidden className="size-5" />{t("Bagikan file akun", "Share the account file")}</Button><Button variant="secondary" onClick={() => setOpen(!open)}><KeyRound aria-hidden className="size-5" />{t("Ganti kata sandi", "Change password")}</Button><Button variant="secondary" onClick={leave}><LogOut aria-hidden className="size-5" />{t("Keluar dari akun", "Log out")}</Button></div>
    {open && <div className="mt-3 flex flex-col gap-2"><Field type="password" label={t("Kata sandi lama", "Old password")} value={old} onChange={(e) => setOld(e.target.value)} error={bad?.at === "old" ? bad.text : undefined} /><Field type="password" label={t("Kata sandi baru", "New password")} value={next} onChange={(e) => setNext(e.target.value)} error={bad?.at === "next" ? bad.text : undefined} /><Button loading={busy} onClick={change}>{t("Simpan kata sandi baru", "Save the new password")}</Button></div>}</section>;
}
