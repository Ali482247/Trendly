import { useRef, useState, useCallback } from "react";
import { Upload, X, FileIcon } from "lucide-react";
import { cn } from "@/shared/utils/cn";

interface UploadDropzoneProps {
  label?: string;
  sublabel?: string;
  className?: string;
  accept?: string;
  multiple?: boolean;
  /** Called when files are selected. Returns the File objects. */
  onFilesSelected?: (files: File[]) => void;
  /** Maximum number of files allowed */
  maxFiles?: number;
}

export function UploadDropzone({
  label,
  sublabel,
  className,
  accept,
  multiple = true,
  onFilesSelected,
  maxFiles,
}: UploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleClick = () => {
    inputRef.current?.click();
  };

  const addFiles = useCallback(
    (newFiles: File[]) => {
      setSelectedFiles((prev) => {
        const combined = maxFiles
          ? [...prev, ...newFiles].slice(0, maxFiles)
          : [...prev, ...newFiles];
        onFilesSelected?.(combined);
        return combined;
      });
    },
    [maxFiles, onFilesSelected]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    addFiles(Array.from(files));
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (!files || files.length === 0) return;
    addFiles(Array.from(files));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const removeFile = (index: number) => {
    const updated = selectedFiles.filter((_, i) => i !== index);
    setSelectedFiles(updated);
    onFilesSelected?.(updated);
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div
        role="button"
        tabIndex={0}
        aria-label={label}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={cn(
          "border-border bg-muted/30 hover:bg-muted/50 flex min-h-[96px] cursor-pointer items-center justify-center rounded-lg border border-dashed p-6 transition",
          isDragOver && "border-primary bg-primary/5",
          className
        )}
      >
        <div className="flex flex-col items-center gap-1 text-center">
          <Upload className="text-muted-foreground size-5" aria-hidden="true" />
          {label && <p className="text-muted-foreground text-sm font-medium">{label}</p>}
          {sublabel && <p className="text-muted-foreground text-xs">{sublabel}</p>}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={handleInputChange}
        aria-label={label ?? "Upload file"}
      />

      {selectedFiles.length > 0 && (
        <div className="flex flex-col gap-2">
          {selectedFiles.map((file, index) => (
            <div
              key={`${file.name}-${index}`}
              className="border-border flex items-center gap-3 rounded-lg border p-3"
            >
              <div className="border-border bg-muted/30 flex size-8 shrink-0 items-center justify-center rounded-md border">
                <FileIcon className="text-muted-foreground size-4" aria-hidden="true" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="text-foreground truncate text-sm font-medium">{file.name}</p>
                <p className="text-muted-foreground text-xs">{formatSize(file.size)}</p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeFile(index);
                }}
                className="text-muted-foreground hover:text-foreground shrink-0"
                aria-label={`Remove ${file.name}`}
              >
                <X className="size-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
