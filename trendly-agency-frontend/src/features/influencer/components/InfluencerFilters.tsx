import { useTranslation } from "react-i18next";
import { Slider } from "@/shared/ui/Slider";
import { Checkbox } from "@/shared/ui/Checkbox";
import { SearchableSelect } from "@/shared/ui/SearchableSelect";
import { Button } from "@/shared/ui/Button";
import { DrawerHeader, DrawerTitle, DrawerFooter, DrawerClose } from "@/shared/ui/Drawer";
import { X } from "lucide-react";
import type { InfluencerSearchFilters } from "@/features/influencer/api/endpoints";

const SOCIAL_PLATFORMS = [
  { id: "instagram", label: "Instagram" },
  { id: "tiktok", label: "TikTok" },
  { id: "youtube", label: "YouTube" },
  { id: "telegram", label: "Telegram" },
  { id: "linkedin", label: "LinkedIn" },
  { id: "facebook", label: "Facebook" },
];

const CATEGORIES = ["Fashion", "Beauty", "Lifestyle", "Tech", "Food", "Travel", "Sport", "Gaming"];

const SEGMENTS = ["Nano", "Micro", "Mid-tier", "Macro", "Mega"];

interface InfluencerFiltersProps {
  value: InfluencerSearchFilters;
  onChange: (next: InfluencerSearchFilters) => void;
  onApply?: () => void;
  onClear?: () => void;
}

export function InfluencerFilters({ value, onChange, onApply, onClear }: InfluencerFiltersProps) {
  const { t } = useTranslation();

  const toggleInList = (list: string[] | undefined, id: string): string[] => {
    const arr = list ?? [];
    return arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id];
  };

  return (
    <div className="flex h-full flex-col">
      <DrawerHeader className="flex flex-row items-center justify-between border-b px-6 py-4">
        <DrawerTitle className="text-lg font-bold">{t("influencer.filters")}</DrawerTitle>
        <DrawerClose className="text-muted-foreground hover:text-foreground rounded-sm p-1">
          <X className="size-4" />
        </DrawerClose>
      </DrawerHeader>

      <div className="flex-1 overflow-y-auto px-6 py-5">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h4 className="text-foreground text-sm font-semibold">{t("influencer.socialMedia")}</h4>
            <div className="flex flex-col gap-2.5">
              {SOCIAL_PLATFORMS.map((p) => {
                const checked = (value.socialNetworks ?? []).includes(p.id);
                return (
                  <label
                    key={p.id}
                    htmlFor={`social-${p.id}`}
                    className="flex cursor-pointer items-center gap-2.5"
                  >
                    <Checkbox
                      id={`social-${p.id}`}
                      checked={checked}
                      onCheckedChange={() =>
                        onChange({
                          ...value,
                          socialNetworks: toggleInList(value.socialNetworks, p.id),
                        })
                      }
                    />
                    <span className="text-sm">{p.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="text-foreground text-sm font-semibold">{t("influencer.categories")}</h4>
            <div className="flex flex-col gap-2.5">
              {CATEGORIES.map((c) => {
                const key = c.toLowerCase();
                const checked = (value.categories ?? []).includes(key);
                return (
                  <label
                    key={c}
                    htmlFor={`cat-${key}`}
                    className="flex cursor-pointer items-center gap-2.5"
                  >
                    <Checkbox
                      id={`cat-${key}`}
                      checked={checked}
                      onCheckedChange={() =>
                        onChange({
                          ...value,
                          categories: toggleInList(value.categories, key),
                        })
                      }
                    />
                    <span className="text-sm">{c}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="text-foreground text-sm font-semibold">{t("influencer.segment")}</h4>
            <SearchableSelect
              value={value.segment ?? undefined}
              onChange={(v) => onChange({ ...value, segment: v ?? undefined })}
              placeholder={t("influencer.selectSegment")}
              clearable
              options={SEGMENTS.map((s) => ({ value: s.toLowerCase(), label: s }))}
            />
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="text-foreground text-sm font-semibold">{t("influencer.gender")}</h4>
            <SearchableSelect
              value={value.gender ?? undefined}
              onChange={(v) =>
                onChange({
                  ...value,
                  gender: (v ?? undefined) as "Male" | "Female" | "Any" | undefined,
                })
              }
              placeholder={t("common.select")}
              clearable
              options={[
                { value: "Any", label: t("common.any") },
                { value: "Male", label: t("common.male") },
                { value: "Female", label: t("common.female") },
              ]}
            />
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="text-foreground text-sm font-semibold">
              {t("influencer.followersRange")}
            </h4>
            <div className="text-muted-foreground flex items-center justify-between text-xs">
              <span>{value.minFollowers?.toLocaleString() ?? 0}</span>
              <span>{value.maxFollowers?.toLocaleString() ?? 1_000_000}</span>
            </div>
            <Slider
              value={[value.minFollowers ?? 0, value.maxFollowers ?? 1_000_000]}
              min={0}
              max={1_000_000}
              step={1_000}
              onValueChange={(v) => onChange({ ...value, minFollowers: v[0], maxFollowers: v[1] })}
            />
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="text-foreground text-sm font-semibold">
              {t("influencer.engagementRange")}
            </h4>
            <div className="text-muted-foreground flex items-center justify-between text-xs">
              <span>{value.minEr ?? 0}%</span>
              <span>{value.maxEr ?? 20}%</span>
            </div>
            <Slider
              value={[value.minEr ?? 0, value.maxEr ?? 20]}
              min={0}
              max={20}
              step={0.1}
              onValueChange={(v) => onChange({ ...value, minEr: v[0], maxEr: v[1] })}
            />
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="text-foreground text-sm font-semibold">{t("influencer.priceRange")}</h4>
            <div className="text-muted-foreground flex items-center justify-between text-xs">
              <span>{(value.minPrice ?? 0).toLocaleString()}</span>
              <span>{(value.maxPrice ?? 10_000_000).toLocaleString()}</span>
            </div>
            <Slider
              value={[value.minPrice ?? 0, value.maxPrice ?? 10_000_000]}
              min={0}
              max={10_000_000}
              step={100_000}
              onValueChange={(v) => onChange({ ...value, minPrice: v[0], maxPrice: v[1] })}
            />
          </div>
        </div>
      </div>

      <DrawerFooter className="border-border flex flex-row items-center justify-between border-t px-6 py-4">
        <Button
          variant="outline"
          onClick={onClear}
          className="border-input text-muted-foreground hover:text-foreground hover:bg-muted/50 bg-white"
        >
          {t("influencer.clearFilters")}
        </Button>
        <Button onClick={onApply}>{t("influencer.apply")}</Button>
      </DrawerFooter>
    </div>
  );
}
