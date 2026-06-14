import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { downloadFile } from "@/shared/api/file-upload";
import { Button } from "@/shared/ui/Button";
import { cn } from "@/shared/utils";

interface FileDownloadLinkProps {
  fileId: string;
  fileName?: string;
  variant?: "button" | "link";
  className?: string;
  children?: React.ReactNode;
}

/**
 * Authenticated download trigger for GET /api/v1/files/{id}.
 * Use for non-image attachments where embedding via <img> is not useful.
 */
export function FileDownloadLink({
  fileId,
  fileName,
  variant = "button",
  className,
  children,
}: FileDownloadLinkProps) {
  const { t } = useTranslation();
  const [pending, setPending] = useState(false);

  const handleClick = async () => {
    setPending(true);
    try {
      await downloadFile(fileId, fileName);
    } catch (err) {
      toast.error((err as { message?: string }).message ?? t("common.downloadFailed"));
    } finally {
      setPending(false);
    }
  };

  const label = children ?? fileName ?? t("common.download");

  if (variant === "link") {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        className={cn(
          "text-primary inline-flex items-center gap-1.5 text-sm hover:underline disabled:opacity-50",
          className
        )}
      >
        {pending ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <Download className="size-3.5" />
        )}
        <span>{label}</span>
      </button>
    );
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleClick}
      disabled={pending}
      className={className}
    >
      {pending ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
      <span>{label}</span>
    </Button>
  );
}
