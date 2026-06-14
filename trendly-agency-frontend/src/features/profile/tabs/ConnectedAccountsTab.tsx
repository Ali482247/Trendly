import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { socialApi, type SocialAccountDto, type SocialProvider } from "@/shared/api/backend";
import { Button } from "@/shared/ui/Button";
import { SocialProviderIcon } from "@/shared/components/SocialProviderIcon";

const ACCOUNTS_KEY = ["social", "accounts"] as const;

const PROVIDERS: { provider: SocialProvider; label: string; available: boolean }[] = [
  { provider: "Instagram", label: "Instagram", available: true },
  { provider: "Facebook", label: "Facebook", available: false },
  { provider: "YouTube", label: "YouTube", available: false },
  { provider: "TikTok", label: "TikTok", available: false },
  { provider: "Telegram", label: "Telegram", available: false },
  { provider: "Google", label: "Google", available: false },
];

export function ConnectedAccountsTab() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const [pendingProvider, setPendingProvider] = useState<SocialProvider | null>(null);

  const { data: accounts = [], isLoading } = useQuery({
    queryKey: ACCOUNTS_KEY,
    queryFn: () => socialApi.listAccounts(),
  });

  // After the OAuth callback redirects back, the BE appends ?connected=…&status=…
  useEffect(() => {
    const status = params.get("status");
    const provider = params.get("connected");
    if (!status || !provider) return;
    if (status === "ok") toast.success(t("profile.connected.success", { provider }));
    else toast.error(t("profile.connected.failed", { provider }));
    qc.invalidateQueries({ queryKey: ACCOUNTS_KEY });
    params.delete("status");
    params.delete("connected");
    setParams(params, { replace: true });
  }, [params, setParams, qc, t]);

  const startMutation = useMutation({
    mutationFn: (provider: SocialProvider) =>
      socialApi.oauthStart(provider, window.location.pathname),
    onSuccess: ({ url }) => {
      window.location.href = url;
    },
    onError: (err) => {
      toast.error((err as { message?: string }).message ?? t("profile.connected.startFailed"));
      setPendingProvider(null);
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: (id: string) => socialApi.disconnect(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ACCOUNTS_KEY }),
    onError: (err) =>
      toast.error((err as { message?: string }).message ?? t("profile.connected.disconnectFailed")),
  });

  const handleConnect = (provider: SocialProvider) => {
    setPendingProvider(provider);
    startMutation.mutate(provider);
  };

  const accountByProvider = new Map<SocialProvider, SocialAccountDto>();
  for (const a of accounts) accountByProvider.set(a.provider, a);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h2 className="text-foreground text-lg font-semibold">{t("profile.connected.title")}</h2>
        <p className="text-muted-foreground text-sm">{t("profile.connected.description")}</p>
      </header>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {PROVIDERS.map(({ provider, label, available }) => {
          const account = accountByProvider.get(provider);
          const connected = !!account;
          return (
            <div
              key={provider}
              className="border-border flex items-center justify-between gap-3 rounded-lg border bg-white p-4"
            >
              <div className="flex items-center gap-3">
                <SocialProviderIcon provider={provider} />
                <div className="flex flex-col">
                  <span className="text-foreground text-sm font-semibold">{label}</span>
                  {connected ? (
                    <span className="text-muted-foreground text-xs">@{account!.handle}</span>
                  ) : !available ? (
                    <span className="text-muted-foreground text-xs">
                      {t("profile.connected.comingSoon")}
                    </span>
                  ) : (
                    <span className="text-muted-foreground text-xs">
                      {t("profile.connected.notConnected")}
                    </span>
                  )}
                </div>
              </div>
              {connected ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => disconnectMutation.mutate(account!.id)}
                  disabled={disconnectMutation.isPending}
                >
                  {disconnectMutation.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Trash2 className="size-4" />
                  )}
                  {t("profile.connected.disconnect")}
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={() => handleConnect(provider)}
                  disabled={!available || (startMutation.isPending && pendingProvider === provider)}
                >
                  {startMutation.isPending && pendingProvider === provider ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : null}
                  {t("profile.connected.connect")}
                </Button>
              )}
            </div>
          );
        })}
      </div>

      {isLoading ? <p className="text-muted-foreground text-sm">{t("common.loading")}</p> : null}
    </div>
  );
}
