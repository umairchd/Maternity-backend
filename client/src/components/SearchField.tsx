import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
}

export function SearchField({
  value,
  onChange,
  placeholder,
  className,
}: SearchFieldProps) {
  return (
    <label
      className={cn(
        "flex h-11 items-center gap-2.5 rounded-pill border border-white/65 bg-white/55 px-5 transition-colors focus-within:border-blossom-400 focus-within:bg-paper",
        className
      )}
    >
      <Search className="size-[18px] shrink-0 text-muted" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted"
      />
    </label>
  );
}
