import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/Dialog";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { Checkbox } from "@/shared/ui/Checkbox";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import { getInitials } from "@/shared/utils/get-initials";
import type { Influencer } from "@/features/influencer/types";

interface AddInfluencersToFolderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  allInfluencers: Influencer[];
  currentProfileIds: Set<string>;
  onSave: (profileIds: string[]) => void;
  isSaving?: boolean;
}

export function AddInfluencersToFolderDialog({
  open,
  onOpenChange,
  allInfluencers,
  currentProfileIds,
  onSave,
  isSaving,
}: AddInfluencersToFolderDialogProps) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(() => new Set(currentProfileIds));

  function handleOpen(isOpen: boolean) {
    if (isOpen) {
      setSearch("");
      setSelected(new Set(currentProfileIds));
    }
    onOpenChange(isOpen);
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allInfluencers;
    return allInfluencers.filter(
      (inf) =>
        inf.name.toLowerCase().includes(q) ||
        inf.username.toLowerCase().includes(q) ||
        inf.email.toLowerCase().includes(q)
    );
  }, [allInfluencers, search]);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleSave() {
    onSave(Array.from(selected));
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("myInfluencers.addDialog.title", "Add influencers")}</DialogTitle>
        </DialogHeader>

        <div className="relative">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            placeholder={t("myInfluencers.searchPlaceholder", "Name / @Nickname")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="flex max-h-[300px] flex-col gap-2 overflow-y-auto">
          {filtered.length === 0 ? (
            <p className="text-muted-foreground py-6 text-center text-sm">
              {t("myInfluencers.empty", "No influencers found")}
            </p>
          ) : (
            filtered.map((inf) => {
              const isChecked = selected.has(inf.id);
              return (
                <button
                  key={inf.id}
                  type="button"
                  onClick={() => toggle(inf.id)}
                  className="hover:bg-muted/50 flex items-center gap-3 rounded-lg px-2 py-2 text-left transition"
                >
                  <Avatar className="size-8 shrink-0">
                    <AvatarImage src={inf.avatarUrl} alt={inf.name} />
                    <AvatarFallback className="text-xs">{getInitials(inf.name)}</AvatarFallback>
                  </Avatar>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="text-foreground truncate text-sm font-medium">{inf.name}</span>
                    <span className="text-muted-foreground truncate text-xs">{inf.email}</span>
                  </div>
                  <Checkbox
                    checked={isChecked}
                    onCheckedChange={() => toggle(inf.id)}
                    onClick={(e) => e.stopPropagation()}
                    className="shrink-0"
                  />
                </button>
              );
            })
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.cancel", "Отменить")}
          </Button>
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-[#009CDE] hover:bg-[#0089c5] text-white"
          >
            {t("common.save", "Сохранить")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
