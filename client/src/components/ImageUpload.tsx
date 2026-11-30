import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { ImageIcon, Trash2, Upload } from "lucide-react";
import {
  MAX_UPLOAD_BYTES,
  MAX_UPLOAD_MB,
  type UploadFolder,
} from "@shared/constants";
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";
import { useToast } from "@/hooks/use-toast";
import { useUploadImage } from "@/hooks/useUploadImage";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";

interface ImageUploadProps {
  value: string | null;
  onChange: (url: string | null) => void;
  folder: UploadFolder;
  alt: string;
  className?: string;
  round?: boolean;
}

export function ImageUpload({
  value,
  onChange,
  folder,
  alt,
  className,
  round,
}: ImageUploadProps) {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const upload = useUploadImage(folder);
  const handleApiError = useApiErrorHandler();
  const { toast } = useToast();

  const choose = async (file: File | undefined) => {
    if (!file) return;
    try {
      if (file.size > MAX_UPLOAD_BYTES) {
        toast({
          variant: "destructive",
          title: t("upload.failed"),
          description: t("upload.tooLarge", { size: MAX_UPLOAD_MB }),
        });
        return;
      }
      onChange(await upload.mutateAsync(file));
    } catch (error) {
      handleApiError(error, { title: t("upload.failed") });
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-3.5", className)}>
      <span
        className={cn(
          "flex size-[92px] shrink-0 items-center justify-center overflow-hidden bg-rose-50",
          round ? "rounded-full" : "rounded-[18px]"
        )}
      >
        {value ? (
          <img src={value} alt={alt} className="size-full object-contain" />
        ) : (
          <ImageIcon className="size-7 text-faint" aria-hidden />
        )}
      </span>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="secondary"
          loading={upload.isPending}
          onClick={() => inputRef.current?.click()}
        >
          {!upload.isPending && <Upload />}
          {value ? t("upload.replace") : t("upload.add")}
        </Button>
        {value && (
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            onClick={() => onChange(null)}
            aria-label={t("upload.remove")}
          >
            <Trash2 />
          </Button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        onChange={(event) => void choose(event.target.files?.[0])}
      />
    </div>
  );
}
