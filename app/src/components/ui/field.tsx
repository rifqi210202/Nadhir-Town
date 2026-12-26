import clsx from "clsx";
import { CircleAlert } from "lucide-react";
import { useId, type ComponentProps } from "react";

type Props = ComponentProps<"input"> & { label: string; hint?: string; error?: string };

export function Field({ label, hint, error, className, ...rest }: Props) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">{label}</label>
      <input
        {...rest}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? `${id}-note` : undefined}
        className={clsx(
          "h-11 w-full rounded-md border-2 bg-surface px-3 text-base placeholder:text-muted disabled:bg-surface-sunken disabled:text-muted",
          error ? "border-danger" : "border-line-input",
        )}
      />
      {note && (
        <p id={`${id}-note`} className={clsx("mt-1 flex items-center gap-1 text-sm", error ? "text-danger" : "text-muted")}>
          {error && <CircleAlert aria-hidden className="size-4 shrink-0" />}{note}
        </p>
      )}
    </div>
  );
}
