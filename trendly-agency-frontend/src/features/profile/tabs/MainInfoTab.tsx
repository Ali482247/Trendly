import { useRef, useState, type ChangeEvent } from "react";
import { useTranslation } from "react-i18next";
import { Camera, Lock } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { Label } from "@/shared/ui/Label";
import { Skeleton } from "@/shared/ui/Skeleton";
import { useCurrentUserQuery } from "@/shared/hooks/useCurrentUser";
import { useUploadProfileImageMutation } from "@/features/auth/api/mutations";
import { brandApi, influencerApi } from "@/shared/api/backend";
import { useQueryClient } from "@tanstack/react-query";
import { normalizeCurrentUser, getUserInitials } from "@/shared/utils/current-user";
import { useApiErrorMessage } from "@/shared/api/error-messages";
import { ChangePasswordDialog } from "@/features/profile/components/ChangePasswordDialog";

export function MainInfoTab() {
  const { t } = useTranslation();
  const resolveError = useApiErrorMessage();
  const currentUserQuery = useCurrentUserQuery();
  const uploadProfileImageMutation = useUploadProfileImageMutation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);

  const normalizedUser = normalizeCurrentUser(
    currentUserQuery.data,
    t("sidebar.profileFallbackName")
  );

  const api = currentUserQuery.data;
  const primaryBrand = api?.brandMemberships?.[0];
  const brandName =
    primaryBrand?.brandName ??
    api?.influencerProfile?.fullName ??
    api?.adminProfile?.fullName ??
    normalizedUser.displayName;
  const accountType = primaryBrand?.accountType ?? null;
  const email = api?.email ?? "";
  const phone = api?.phoneNumber ?? "";

  interface ProfileForm {
    brandName: string;
    phone: string;
    email: string;
  }

  const [form, setForm] = useState<ProfileForm>({
    brandName: brandName ?? "",
    phone: phone ?? "",
    email: email ?? "",
  });

  function updateField<K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handlePickPhoto() {
    fileInputRef.current?.click();
  }

  const queryClient = useQueryClient();
  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const uploaded = await uploadProfileImageMutation.mutateAsync(file);
      // Uploading alone just stores the file; we still have to wire it onto
      // the brand or influencer profile so subsequent /me reads include it.
      const brandId = api?.brandMemberships?.[0]?.brandProfileId;
      if (brandId) {
        await brandApi.update(brandId, { profilePictureFileId: uploaded.id });
      } else if (api?.influencerProfile) {
        await influencerApi.updateMe({ profilePictureFileId: uploaded.id });
      } else {
        throw new Error("profile.main.noProfileToAttach");
      }
      // Force refetch so the avatar URL on the freshly-saved profile lands in
      // every consumer (this tab, the sidebar) before we tell the user it's done.
      await queryClient.refetchQueries({ queryKey: ["auth", "me"] });
      toast.success(t("sidebar.photoUpdated"));
    } catch (error) {
      toast.error(resolveError(error));
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function handleSave() {
    toast.info(t("profile.main.saveTodo"));
  }

  function handleReset() {
    setForm({
      brandName: brandName ?? "",
      phone: phone ?? "",
      email: email ?? "",
    });
  }

  const isPending = currentUserQuery.isPending;
  const isUploadingPhoto = uploadProfileImageMutation.isPending;

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <section className="border-border flex flex-col rounded-xl border bg-white shadow-sm">
        <header className="border-border flex flex-col gap-1 border-b px-6 py-5">
          <h2 className="text-foreground text-base font-semibold">
            {t("profile.main.sectionTitle")}
          </h2>
          <p className="text-muted-foreground text-sm">{t("profile.main.sectionDesc")}</p>
        </header>

        <div className="flex flex-col gap-6 px-6 py-6">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <div className="relative">
              <Avatar className="size-20">
                <AvatarImage
                  src={normalizedUser.avatarUrl ?? undefined}
                  alt={normalizedUser.displayName}
                />
                <AvatarFallback className="text-lg font-semibold">
                  {getUserInitials(normalizedUser.displayName)}
                </AvatarFallback>
              </Avatar>
              <button
                type="button"
                onClick={handlePickPhoto}
                disabled={isUploadingPhoto}
                aria-label={t("sidebar.changePhoto")}
                className="bg-foreground/80 hover:bg-foreground absolute right-0 bottom-0 flex size-7 items-center justify-center rounded-full text-white shadow-sm transition disabled:opacity-60"
              >
                <Camera className="size-3.5" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="text-foreground text-sm font-medium">
                {t("profile.main.photoLabel")}
              </span>
              <p className="text-muted-foreground text-xs">{t("profile.main.photoHint")}</p>
              <div className="flex items-center gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handlePickPhoto}
                  disabled={isUploadingPhoto}
                >
                  {t("sidebar.changePhoto")}
                </Button>
              </div>
            </div>
          </div>

          {isPending ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="brandName">{t("profile.main.brandName")}</Label>
                <div className="relative">
                  <Input
                    id="brandName"
                    value={form.brandName}
                    onChange={(e) => updateField("brandName", e.target.value)}
                    readOnly
                    className="pr-10"
                  />
                  <Lock className="text-muted-foreground absolute top-1/2 right-3 size-4 -translate-y-1/2" />
                </div>
                <p className="text-muted-foreground text-xs">
                  {t("profile.main.brandNameLockedHint")}
                </p>
              </div>

              {accountType ? (
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="accountType">{t("profile.main.accountType")}</Label>
                  <div className="relative">
                    <Input
                      id="accountType"
                      value={t(`profile.main.accountTypes.${accountType}`)}
                      readOnly
                      className="pr-10"
                    />
                    <Lock className="text-muted-foreground absolute top-1/2 right-3 size-4 -translate-y-1/2" />
                  </div>
                  <p className="text-muted-foreground text-xs">
                    {t("profile.main.accountTypeLockedHint")}
                  </p>
                </div>
              ) : null}

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="phone">{t("profile.main.phone")}</Label>
                <Input
                  id="phone"
                  value={form.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  placeholder="+998 90 123-45-67"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="email">{t("profile.main.email")}</Label>
                <Input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  placeholder="brand@example.uz"
                />
              </div>
            </div>
          )}
        </div>

        <footer className="border-border bg-muted/30 flex items-center justify-end gap-3 border-t px-6 py-4">
          <Button variant="outline" onClick={handleReset}>
            {t("profile.main.reset")}
          </Button>
          <Button onClick={handleSave}>{t("profile.main.save")}</Button>
        </footer>
      </section>

      <section className="border-border flex flex-col rounded-xl border bg-white shadow-sm">
        <header className="flex flex-col gap-1 px-6 py-5">
          <h2 className="text-foreground text-base font-semibold">
            {t("profile.main.passwordTitle")}
          </h2>
          <p className="text-muted-foreground text-sm">{t("profile.main.passwordDesc")}</p>
        </header>
        <div className="px-6 pb-6">
          <Button variant="outline" onClick={() => setChangePasswordOpen(true)}>
            <Lock className="size-4" />
            {t("profile.main.changePassword")}
          </Button>
        </div>
      </section>

      <ChangePasswordDialog open={changePasswordOpen} onOpenChange={setChangePasswordOpen} />
    </div>
  );
}
