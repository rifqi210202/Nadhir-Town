import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({ icon: Icon, title, children, action }: { icon: LucideIcon; title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-8 text-center">
      <Icon aria-hidden className="size-8 text-muted" strokeWidth={1.75} />
      <h3 className="mt-3 font-semibold">{title}</h3>
      <p className="mt-1 max-w-80 text-sm text-muted">{children}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
