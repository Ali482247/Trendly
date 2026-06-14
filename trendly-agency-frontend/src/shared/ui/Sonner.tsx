import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

/**
 * Trendly toast styling.
 *
 * Forces a light theme matching the app's design system (we ship a single
 * light theme — no dark mode). Custom classes per intent so colors come from
 * our palette instead of Sonner's defaults, which previously rendered as a
 * dark popover with red/green text when `richColors` was enabled.
 */
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      position="top-right"
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4 text-emerald-500" />,
        info: <InfoIcon className="size-4 text-sky-500" />,
        warning: <TriangleAlertIcon className="size-4 text-amber-500" />,
        error: <OctagonXIcon className="size-4 text-red-500" />,
        loading: <Loader2Icon className="size-4 animate-spin text-slate-500" />,
      }}
      toastOptions={{
        classNames: {
          toast:
            "group toast flex items-start gap-3 rounded-xl border border-[#eaecf0] bg-white px-4 py-3 text-sm text-slate-900 shadow-lg",
          title: "text-sm font-semibold text-slate-900",
          description: "text-xs text-slate-500",
          actionButton:
            "rounded-md bg-[#009cde] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#0089c4]",
          cancelButton:
            "rounded-md border border-[#eaecf0] bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50",
          closeButton:
            "border-[#eaecf0] bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-900",
          success: "border-emerald-200/70",
          error: "border-red-200/70",
          warning: "border-amber-200/70",
          info: "border-sky-200/70",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
