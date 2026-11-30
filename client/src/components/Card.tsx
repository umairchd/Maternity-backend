import type { HTMLAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-card bg-paper p-5 shadow-soft", className)}
      {...props}
    />
  );
}

export function CardHeader({
  title,
  aside,
  className,
}: {
  title: ReactNode;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-3.5 flex items-center justify-between gap-3",
        className
      )}
    >
      <h2 className="text-base font-medium leading-none">{title}</h2>
      {aside}
    </div>
  );
}

export function IconCircle({
  icon: Icon,
  size = 36,
  className,
  children,
}: {
  icon?: LucideIcon;
  size?: number;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <span
      style={{ width: size, height: size }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-medium text-brand-press",
        className
      )}
    >
      {Icon ? (
        <Icon
          style={{
            width: Math.round(size * 0.48),
            height: Math.round(size * 0.48),
          }}
        />
      ) : (
        children
      )}
    </span>
  );
}

export function Chip({
  selected,
  className,
  ...props
}: HTMLAttributes<HTMLButtonElement> & { selected?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "inline-flex h-[30px] shrink-0 items-center whitespace-nowrap rounded-pill px-3.5 text-sm transition-colors duration-200",
        selected
          ? "bg-brand text-white"
          : "bg-white/85 text-ink hover:bg-paper",
        className
      )}
      {...props}
    />
  );
}

export type DotTone = "normal" | "watch" | "muted" | "alert";

const DOT_TONES: Record<DotTone, string> = {
  normal: "bg-success",
  watch: "bg-warning",
  alert: "bg-danger",
  muted: "bg-faint",
};

export function StatusDot({
  tone = "normal",
  children,
  className,
}: {
  tone?: DotTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-[13px] text-ink-2",
        className
      )}
    >
      <span className={cn("size-2 shrink-0 rounded-full", DOT_TONES[tone])} />
      {children}
    </span>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  body,
  action,
}: {
  icon: LucideIcon;
  title: ReactNode;
  body?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-4 py-12 text-center">
      <IconCircle icon={Icon} size={52} />
      <p className="mt-4 font-medium">{title}</p>
      {body && <p className="mt-1 max-w-sm text-sm text-muted">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
