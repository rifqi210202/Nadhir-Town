import clsx from "clsx";
import { Check, LoaderCircle } from "lucide-react";
import type { ComponentProps } from "react";

const variants = {
  primary: "gloss-cta text-on-cta hover:brightness-108",
  secondary: "gloss-plain text-ink hover:brightness-97",
  ghost: "text-ink hover:bg-surface-sunken",
  danger: "gloss-red text-on-danger hover:brightness-90",
};
const sizes = { sm: "h-9 px-3 text-sm", md: "h-11 px-4 text-base", lg: "h-13 px-6 text-base" };

export type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  loading?: boolean;
  /** Adds the check mark used wherever a preview is about to be paid for. */
  confirm?: boolean;
};

export function Button({ variant = "primary", size = "md", loading, confirm, disabled, className, children, onClick, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      {...rest}
      disabled={disabled}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      onClick={(e) => (loading ? e.preventDefault() : onClick?.(e))}
      className={clsx(
        "inline-flex shrink-0 select-none items-center justify-center gap-2 rounded-md font-bold whitespace-nowrap transition active:translate-y-0.5",
        "disabled:pointer-events-none disabled:border-line disabled:bg-surface-sunken disabled:bg-none disabled:text-muted disabled:shadow-none",
        sizes[size], variants[variant], className,
      )}
    >
      {loading ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : confirm && <Check aria-hidden className="size-4" strokeWidth={3} />}
      {children}
    </button>
  );
}
