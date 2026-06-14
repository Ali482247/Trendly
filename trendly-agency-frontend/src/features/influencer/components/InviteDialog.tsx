import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/Dialog";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { Label } from "@/shared/ui/Label";
import { Textarea } from "@/shared/ui/Textarea";

interface InviteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profileLink?: string;
  onSubmit?: (profileLink: string, comment: string) => void;
}

export function InviteDialog({ open, onOpenChange, profileLink = "", onSubmit }: InviteDialogProps) {
  const { t } = useTranslation();
  const [link, setLink] = useState(profileLink);
  const [comment, setComment] = useState("");

  function handleOpen(isOpen: boolean) {
    if (isOpen) {
      setLink(profileLink);
      setComment("");
    }
    onOpenChange(isOpen);
  }

  function handleCopyLink() {
    const url = link || window.location.href;
    void navigator.clipboard.writeText(url).then(() => {
      toast.success(t("influencer.invite.copied", "Link copied"));
    });
  }

  function handleContinue() {
    onSubmit?.(link, comment);
    onOpenChange(false);
    toast.success(t("influencer.invite.sent", "Invite sent"));
  }

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogContent className="max-w-[420px]">
        <DialogHeader className="flex flex-row items-center justify-between pr-8">
          <DialogTitle className="text-lg font-semibold">
            {t("influencer.invite.title", "Invite")}
          </DialogTitle>
          <button
            type="button"
            onClick={handleCopyLink}
            className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-sm transition"
          >
            <Copy className="size-3.5" />
            {t("influencer.invite.copyLink", "Copy link")}
          </button>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="invite-profile">
              {t("influencer.invite.profile", "Profile")}
            </Label>
            <Input
              id="invite-profile"
              placeholder={t("influencer.invite.profilePlaceholder", "Profile link")}
              value={link}
              onChange={(e) => setLink(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="invite-comment">
              {t("influencer.invite.comment", "Comment (optional)")}
            </Label>
            <Textarea
              id="invite-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="min-h-[80px] resize-none"
            />
          </div>

          <Button
            type="button"
            size="lg"
            className="w-full bg-[#009CDE] hover:bg-[#0089c5] text-white font-semibold"
            onClick={handleContinue}
          >
            {t("influencer.invite.continue", "Continue")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
