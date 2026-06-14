import * as React from "react";
import { X } from "lucide-react";

import { cn } from "@/shared/utils";

export interface TagInputProps {
  value: string[];
  onChange: (next: string[]) => void;
  /** Placeholder shown in the inline input. */
  placeholder?: string;
  /** Hard cap. Once reached, the input disables. */
  max?: number;
  /**
   * Soft minimum. Doesn't prevent input - only used to compute the displayed
   * counter ("3/5"). Validation still belongs in the parent form.
   */
  min?: number;
  /**
   * Optional per-tag validator. Returns null when the candidate is OK or an
   * error message when it should be rejected. The component shows the error
   * inline next to the input.
   */
  validate?: (candidate: string) => string | null;
  /**
   * Custom renderer for each tag's contents. Defaults to plain text.
   * Receives the raw tag string. Use this for color swatches, icons, etc.
   */
  renderTag?: (tag: string, index: number) => React.ReactNode;
  /**
   * Override the chip className (e.g. tinted backgrounds for do/don't).
   */
  tagClassName?: string;
  /** Mark for aria-invalid. */
  hasError?: boolean;
  /** Disabled state. */
  disabled?: boolean;
  /** Wrapping div className. */
  className?: string;
  id?: string;
  name?: string;
  /**
   * Layout for the tag chips.
   * - `inline` (default): chips wrap horizontally, input continues on the same row
   * - `stacked`: each chip on its own row, taller min-height, looks like a textarea
   */
  layout?: "inline" | "stacked";
  /**
   * Optional hint rendered next to the counter row. Lives inside the TagInput
   * so there's no visible gap between the input box and the hint text.
   */
  hint?: string;
}

const SEPARATOR = /[,\n]/;

/**
 * Chip / tag-style input. The user types a value and presses Enter (or comma)
 * to commit it as a chip. Backspace on an empty input pops the last chip.
 * Pasting text with newlines or commas splits into multiple tags.
 *
 * Designed for list-shaped fields (key talking points, do/don't lists, color
 * palettes) where a textarea would force the user to invent their own
 * delimiter convention. The visual chips also make the count obvious - the
 * "3 / 5" counter is built in.
 */
export function TagInput({
  value,
  onChange,
  placeholder,
  max,
  min,
  validate,
  renderTag,
  tagClassName,
  hasError,
  disabled,
  className,
  id,
  name,
  layout = "inline",
  hint,
}: TagInputProps) {
  const stacked = layout === "stacked";
  const [draft, setDraft] = React.useState("");
  const [inlineError, setInlineError] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const atCapacity = max !== undefined && value.length >= max;

  function commit(rawList: string[]) {
    const next = [...value];
    let firstError: string | null = null;
    for (const raw of rawList) {
      const trimmed = raw.trim();
      if (!trimmed) continue;
      if (max !== undefined && next.length >= max) break;
      if (next.includes(trimmed)) continue;
      const err = validate ? validate(trimmed) : null;
      if (err) {
        firstError = firstError ?? err;
        continue;
      }
      next.push(trimmed);
    }
    setInlineError(firstError);
    if (next.length !== value.length) onChange(next);
    setDraft("");
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      if (draft.trim().length === 0) return;
      e.preventDefault();
      commit([draft]);
      return;
    }
    if (e.key === "Backspace" && draft === "" && value.length > 0) {
      e.preventDefault();
      onChange(value.slice(0, -1));
      setInlineError(null);
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const text = e.clipboardData.getData("text");
    if (!SEPARATOR.test(text)) return;
    e.preventDefault();
    commit(text.split(SEPARATOR));
  }

  function removeAt(index: number) {
    onChange(value.filter((_, i) => i !== index));
    setInlineError(null);
    inputRef.current?.focus();
  }

  function handleBlur() {
    if (draft.trim().length > 0) commit([draft]);
  }

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <div
        role="group"
        aria-invalid={hasError || undefined}
        onClick={() => inputRef.current?.focus()}
        className={cn(
          "border-input w-full cursor-text gap-1.5 rounded-lg border bg-white px-2 py-1.5 text-sm shadow-sm transition-[color,box-shadow]",
          "focus-within:border-ring focus-within:ring-ring/50 focus-within:ring-[3px]",
          stacked
            ? "flex min-h-[140px] flex-col items-stretch"
            : "flex min-h-[44px] flex-wrap items-center",
          hasError && "border-destructive ring-destructive/20",
          disabled && "pointer-events-none opacity-60"
        )}
      >
        {value.map((tag, idx) => (
          <span
            key={`${tag}-${idx}`}
            className={cn(
              "bg-primary/10 text-primary gap-1 rounded-md px-2 py-1 text-xs font-medium",
              stacked ? "flex w-fit items-center" : "flex items-center",
              tagClassName
            )}
          >
            {renderTag ? renderTag(tag, idx) : <span className="leading-none">{tag}</span>}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeAt(idx);
              }}
              aria-label={`Remove ${tag}`}
              className="hover:text-destructive transition-colors"
              tabIndex={-1}
            >
              <X className="size-3" />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          id={id}
          name={name}
          value={draft}
          placeholder={atCapacity ? undefined : value.length === 0 ? placeholder : ""}
          onChange={(e) => {
            setDraft(e.target.value);
            if (inlineError) setInlineError(null);
          }}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onBlur={handleBlur}
          disabled={disabled || atCapacity}
          className={cn(
            "placeholder:text-muted-foreground bg-transparent py-1 outline-none disabled:cursor-not-allowed",
            stacked ? "w-full" : "min-w-[140px] flex-1"
          )}
        />
      </div>

      <div className="flex items-center justify-between gap-2">
        {inlineError ? (
          <span className="text-destructive text-xs">{inlineError}</span>
        ) : hint ? (
          <span className="text-muted-foreground text-xs">{hint}</span>
        ) : (
          <span aria-hidden className="text-xs">
            &nbsp;
          </span>
        )}
        {(max !== undefined || min !== undefined) && (
          <span
            className={cn(
              "text-muted-foreground text-xs tabular-nums",
              max !== undefined && value.length > max && "text-destructive",
              min !== undefined && value.length < min && "text-warning"
            )}
          >
            {value.length}
            {max !== undefined ? ` / ${max}` : min !== undefined ? ` / ${min}+` : null}
          </span>
        )}
      </div>
    </div>
  );
}
