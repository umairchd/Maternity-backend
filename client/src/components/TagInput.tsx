import { useState, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { X } from "lucide-react";
import { fieldClass } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface TagInputProps {
  id?: string;
  value: string[];
  onChange: (value: string[]) => void;
  placeholder: string;
  max?: number;
  invalid?: boolean;
}

export function TagInput({
  id,
  value,
  onChange,
  placeholder,
  max = 12,
  invalid,
}: TagInputProps) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState("");

  const add = () => {
    const tag = draft.trim();
    if (!tag || value.includes(tag) || value.length >= max) return;
    onChange([...value, tag]);
    setDraft("");
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      add();
    } else if (event.key === "Backspace" && !draft && value.length) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div
      className={cn(
        fieldClass,
        "flex min-h-11 flex-wrap items-center gap-1.5 py-1.5"
      )}
      aria-invalid={invalid || undefined}
    >
      {value.map((tag) => (
        <span
          key={tag}
          className="inline-flex h-7 items-center gap-1 rounded-pill bg-paper ps-3 pe-1 text-[13px] text-ink shadow-soft"
        >
          {tag}
          <button
            type="button"
            onClick={() => onChange(value.filter((item) => item !== tag))}
            className="rounded-full p-0.5 text-muted hover:text-ink"
            aria-label={t("common.removeItem", { item: tag })}
          >
            <X className="size-3.5" />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={onKeyDown}
        onBlur={add}
        placeholder={value.length ? "" : placeholder}
        className="h-7 min-w-[120px] flex-1 bg-transparent text-[15px] outline-none placeholder:text-faint"
      />
    </div>
  );
}
