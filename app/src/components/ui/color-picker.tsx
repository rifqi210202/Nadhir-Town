"use client";
import clsx from "clsx";
import { Check } from "lucide-react";
import { useId, useState } from "react";
import { useLang } from "@/game/i18n";
import { Field } from "./field";

export const presets = [
  ["Abu dempul", "Primer grey", "#c0c4c8"], ["Kapur", "Chalk", "#f4f2ea"], ["Jelaga", "Soot", "#24292b"], ["Bata", "Brick", "#a63a2b"], ["Kunyit", "Marigold", "#e8a317"],
  ["Pakis", "Fern", "#3f7d4e"], ["Laut", "Harbor", "#2b6a8c"], ["Terung", "Plum", "#6b3f73"], ["Terakota", "Rose clay", "#d98880"], ["Mint", "Mint", "#a9d8c0"],
] as const;

const HEX = /^#[0-9a-f]{6}$/;
/** Accepts "#ABC", "aabbcc" and so on. Returns "#aabbcc", or null. */
export function parseHex(text: string) {
  let h = text.trim().toLowerCase().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/.test(h)) h = [...h].map((c) => c + c).join("");
  return HEX.test(`#${h}`) ? `#${h}` : null;
}

/** Contrast-safe check mark on any swatch. */
export const isLight = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 140;
};

export function ColorPicker({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
  const name = useId(), { t } = useLang();
  const [draft, setDraft] = useState<string | null>(null);
  const invalid = draft !== null && !parseHex(draft);
  const pick = (hex: string) => { setDraft(null); onChange(hex); };
  return (
    <div className="space-y-4">
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">{t("Warna cat", "Paint")}</legend>
        <div className="flex flex-wrap gap-2">
          {presets.map(([id, en, hex]) => [t(id, en), hex]).map(([label, hex]) => (
            <label key={hex} title={label} className="relative grid size-11 cursor-pointer place-items-center rounded-md border border-line-input has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent" style={{ background: hex }}>
              <input type="radio" name={name} className="absolute inset-0 cursor-pointer opacity-0" aria-label={label} checked={value === hex} onChange={() => pick(hex)} />
              {value === hex && <Check aria-hidden className={clsx("size-5", isLight(hex) ? "text-hud" : "text-on-hud")} strokeWidth={3} />}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex items-start gap-3">
        <label className="shrink-0">
          <span className="mb-1 block text-sm font-semibold">{t("Warna bebas", "Any color")}</span>
          <input type="color" value={value} onChange={(e) => pick(e.target.value)} className="h-11 w-20 cursor-pointer rounded-md border border-line-input bg-surface p-1" />
        </label>
        <Field label={t("Kode hex", "Hex code")} className="max-w-50 grow" spellCheck={false} autoComplete="off" value={draft ?? value}
          error={invalid ? t("Pakai kode seperti #2b6a8c", "Use a code like #2b6a8c") : undefined}
          onChange={(e) => { setDraft(e.target.value); const hex = parseHex(e.target.value); if (hex) onChange(hex); }}
          onBlur={() => !invalid && setDraft(null)} />
      </div>
    </div>
  );
}
