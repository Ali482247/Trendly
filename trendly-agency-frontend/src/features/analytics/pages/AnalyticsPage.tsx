import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/Select";
import { cn } from "@/shared/utils";
import { useDocumentTitle } from "@/shared/hooks/useDocumentTitle";
import {
  useAnalyticsProjectsQuery,
  useAnalyticsTemplatesQuery,
  useSaveAnalyticsTemplateMutation,
} from "@/features/analytics/api/queries";
import type {
  AnalyticsMetric,
  AnalyticsValueFormat,
  AnalyticsVisualization,
  AnalyticsWidgetSize,
} from "@/features/analytics/api/analytics-api";

const METRIC_VALUES: AnalyticsMetric[] = [
  "CTR", "ER", "ROI", "CPA", "GMV", "CPO", "CPM", "CPC", "Clicks", "Views", "Reach",
];

const VALUE_FORMAT_VALUES: AnalyticsValueFormat[] = ["Number", "Percent"];

const VISUALIZATION_VALUES: Array<{ value: AnalyticsVisualization; disabled?: boolean }> = [
  { value: "Bar" },
  { value: "Line" },
  { value: "Pie", disabled: true },
  { value: "Difference" },
];

const SIZE_VALUES: Array<{ value: AnalyticsWidgetSize; disabled?: boolean }> = [
  { value: "1x4" },
  { value: "1x8" },
  { value: "4x4", disabled: true },
  { value: "4x8", disabled: true },
];

const PREVIEW_BLOCKS: AnalyticsWidgetSize[] = [
  "1x4", "1x4", "1x4", "1x4",
  "1x8", "1x8",
  "4x4", "4x4",
  "4x8",
];

function ToggleButton({
  active,
  disabled,
  className,
  children,
  onClick,
}: {
  active?: boolean;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "border-border flex h-11 items-center justify-center rounded-md border bg-white text-sm font-medium text-foreground shadow-xs transition-colors",
        active && "border-primary bg-primary text-white",
        disabled && "cursor-not-allowed bg-muted text-muted-foreground opacity-70",
        className
      )}
    >
      {children}
    </button>
  );
}

function PreviewBlock({
  size,
  selected,
  hasContent,
  metricLabel,
}: {
  size: AnalyticsWidgetSize;
  selected?: boolean;
  hasContent?: boolean;
  metricLabel: string;
}) {
  const heightClass =
    size === "1x4"
      ? "h-[104px]"
      : size === "1x8"
        ? "h-[104px]"
        : size === "4x4"
          ? "h-[330px]"
          : "h-[410px]";

  const spanClass =
    size === "1x4"
      ? ""
      : size === "1x8"
        ? "col-span-2"
        : size === "4x4"
          ? "col-span-2"
          : "col-span-4";

  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-lg bg-white text-base font-semibold text-foreground",
        selected ? "border-2 border-primary" : "border border-border",
        heightClass,
        spanClass
      )}
    >
      {hasContent ? (
        <div className="flex h-full w-full flex-col items-start justify-center px-6">
          <div className="flex w-full items-start justify-between">
            <span className="text-sm font-medium">{metricLabel}</span>
            <span className="text-muted-foreground text-lg leading-none">$</span>
          </div>
          <span className="mt-2 text-3xl font-semibold text-muted-foreground">—</span>
        </div>
      ) : (
        <span className="text-muted-foreground text-sm">{size}</span>
      )}
    </div>
  );
}

export function AnalyticsPage() {
  const { t } = useTranslation();
  useDocumentTitle(t("analytics.title"));

  const navigate = useNavigate();
  const projectsQuery = useAnalyticsProjectsQuery();
  const templatesQuery = useAnalyticsTemplatesQuery();
  const saveTemplateMutation = useSaveAnalyticsTemplateMutation();

  const [projectId, setProjectId] = useState("");
  const [templateName, setTemplateName] = useState("");
  const [period, setPeriod] = useState("");
  const [metric, setMetric] = useState<AnalyticsMetric>("CTR");
  const [valueFormat, setValueFormat] = useState<AnalyticsValueFormat>("Percent");
  const [visualization, setVisualization] = useState<AnalyticsVisualization>("Bar");
  const [size, setSize] = useState<AnalyticsWidgetSize>("1x8");
  const [loadedFromTemplate, setLoadedFromTemplate] = useState(false);

  const projects = projectsQuery.data ?? [];
  const templates = templatesQuery.data ?? [];

  // Auto-select first project
  useEffect(() => {
    if (!projectId && projects.length > 0) {
      setProjectId(projects[0].id);
    }
  }, [projectId, projects]);

  // Load last saved template on first load
  useEffect(() => {
    if (loadedFromTemplate || templates.length === 0) return;
    const last = templates[0];
    if (last.campaignId) setProjectId(last.campaignId);
    setTemplateName(last.name);
    setPeriod(last.period);
    setMetric(last.metric as AnalyticsMetric);
    setValueFormat(last.valueFormat as AnalyticsValueFormat);
    setVisualization(last.visualization as AnalyticsVisualization);
    setSize(last.size as AnalyticsWidgetSize);
    setLoadedFromTemplate(true);
  }, [templates, loadedFromTemplate]);

  const selectedProjectName = useMemo(
    () => projects.find((p) => p.id === projectId)?.name ?? "",
    [projectId, projects]
  );

  function resetChanges() {
    if (templates.length > 0) {
      const last = templates[0];
      if (last.campaignId) setProjectId(last.campaignId);
      setTemplateName(last.name);
      setPeriod(last.period);
      setMetric(last.metric as AnalyticsMetric);
      setValueFormat(last.valueFormat as AnalyticsValueFormat);
      setVisualization(last.visualization as AnalyticsVisualization);
      setSize(last.size as AnalyticsWidgetSize);
    } else {
      setProjectId(projects[0]?.id ?? "");
      setTemplateName("");
      setPeriod("");
      setMetric("CTR");
      setValueFormat("Percent");
      setVisualization("Bar");
      setSize("1x8");
    }
  }

  async function saveTemplate() {
    try {
      await saveTemplateMutation.mutateAsync({
        campaignId: projectId || null,
        name: templateName || t("analytics.builder.noTemplate"),
        period,
        metric,
        valueFormat,
        visualization,
        size,
      });
      toast.success(t("analytics.builder.saved"));
    } catch {
      toast.error(t("analytics.builder.saveError"));
    }
  }

  const metricLabel = t(`analytics.builder.metricLabels.${metric}`, metric);
  const formatLabel = t(`analytics.builder.formatLabels.${valueFormat}`, valueFormat);
  const chipLabel = `${metricLabel}, ${formatLabel} ${size}`;

  const selectedPreviewIndex = PREVIEW_BLOCKS.indexOf(size);

  return (
    <div className="flex h-full flex-col bg-[#f3f6f9]">
      <div className="flex-1 overflow-y-auto px-8 py-7">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-8 flex w-fit items-center gap-3 text-sm font-semibold text-foreground"
        >
          <ArrowLeft className="text-primary size-5" />
          {t("analytics.builder.back")}
        </button>

        <div className="grid grid-cols-1 gap-12 xl:grid-cols-[360px_360px_360px]">
          {/* Left column */}
          <section className="flex flex-col gap-4">
            <label className="flex flex-col gap-2 text-sm font-semibold text-foreground">
              {t("analytics.builder.selectProject")}
              <Select value={projectId} onValueChange={setProjectId} disabled={projects.length === 0}>
                <SelectTrigger className="h-11 rounded-md">
                  <SelectValue
                    placeholder={
                      projectsQuery.isLoading
                        ? t("analytics.builder.loading")
                        : t("analytics.builder.selectProjectPlaceholder")
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name || t("analytics.builder.noTemplate")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>

            <label className="flex flex-col gap-2 text-sm font-semibold text-foreground">
              {t("analytics.builder.templateName")}
              <Input
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                className="h-11 rounded-md"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm font-semibold text-foreground">
              {t("analytics.builder.period")}
              <Input
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="h-11 rounded-md"
              />
            </label>
          </section>

          {/* Metrics column */}
          <section className="flex flex-col gap-2">
            <h2 className="mb-1 text-sm font-semibold text-foreground">
              {t("analytics.builder.metrics")}
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {METRIC_VALUES.map((m) => (
                <ToggleButton
                  key={m}
                  active={metric === m}
                  className={m === "Reach" ? "col-span-2" : undefined}
                  onClick={() => setMetric(m)}
                >
                  {t(`analytics.builder.metricLabels.${m}`, m)}
                </ToggleButton>
              ))}
            </div>
          </section>

          {/* Visualization + Size column */}
          <section className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <h2 className="mb-1 text-sm font-semibold text-foreground">
                {t("analytics.builder.visualization")}
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {VALUE_FORMAT_VALUES.map((f) => (
                  <ToggleButton
                    key={f}
                    active={valueFormat === f}
                    onClick={() => setValueFormat(f)}
                  >
                    {t(`analytics.builder.formatLabels.${f}`, f)}
                  </ToggleButton>
                ))}
                {VISUALIZATION_VALUES.map((item) => (
                  <ToggleButton
                    key={item.value}
                    active={visualization === item.value}
                    disabled={item.disabled}
                    onClick={() => setVisualization(item.value)}
                  >
                    {t(`analytics.builder.vizLabels.${item.value}`, item.value)}
                  </ToggleButton>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <h2 className="mb-1 text-sm font-semibold text-foreground">
                {t("analytics.builder.size")}
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {SIZE_VALUES.map((item) => (
                  <ToggleButton
                    key={item.value}
                    active={size === item.value}
                    disabled={item.disabled}
                    onClick={() => setSize(item.value)}
                  >
                    {item.value}
                  </ToggleButton>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Preview canvas */}
        <section className="mt-7 flex flex-col">
          <h1 className="text-2xl font-bold text-foreground">
            {t("analytics.builder.previewCanvas")}
          </h1>
          <div className="mt-3 flex w-fit items-center gap-2 rounded-md bg-white px-3 py-2 text-xs font-semibold text-foreground shadow-xs">
            <X className="size-4 cursor-pointer" />
            {chipLabel}
          </div>

          <div className="mt-5 grid grid-cols-4 gap-4">
            {PREVIEW_BLOCKS.map((blockSize, index) => {
              const isSelected = index === selectedPreviewIndex;
              const showContent = index === 0 || isSelected;
              return (
                <PreviewBlock
                  key={`${blockSize}-${index}`}
                  size={blockSize}
                  selected={isSelected}
                  hasContent={showContent}
                  metricLabel={metricLabel}
                />
              );
            })}
          </div>
        </section>
      </div>

      {/* Sticky bottom action bar — part of the flex column, never overlaps content */}
      <div className="shrink-0 border-t border-border bg-[#f3f6f9] px-8 py-4">
        <div className="grid grid-cols-2 gap-3">
          <Button type="button" variant="outline" onClick={resetChanges}>
            {t("analytics.builder.cancel")}
          </Button>
          <Button
            type="button"
            onClick={() => void saveTemplate()}
            disabled={saveTemplateMutation.isPending || !period.trim()}
          >
            {t("analytics.builder.save")}
          </Button>
        </div>
      </div>

      <span className="sr-only">{selectedProjectName}</span>
    </div>
  );
}
