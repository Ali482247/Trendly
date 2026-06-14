import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import { AuthLayout } from "@/features/auth/layouts/AuthLayout";
import { Card, CardContent } from "@/shared/ui/Card";
import { Button } from "@/shared/ui/Button";
import { Trans, useTranslation } from "react-i18next";
import { useDocumentTitle } from "@/shared/hooks/useDocumentTitle";
import { ROUTES } from "@/shared/constants";

function getInitialSeconds(): number {
  if (typeof window === "undefined") return 300;
  const raw = new URL(window.location.href).searchParams.get("wait");
  if (!raw) return 300;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.ceil(n) : 300;
}

export function TooManyRequestsPage() {
  const [remaining, setRemaining] = useState(getInitialSeconds);
  const { t } = useTranslation();
  useDocumentTitle(t("auth.tooManyRequests.title"));

  useEffect(() => {
    if (remaining <= 0) return;
    const id = setInterval(() => {
      setRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [remaining]);

  const showMinutes = remaining >= 60;
  const displayCount = showMinutes ? Math.max(1, Math.ceil(remaining / 60)) : remaining;
  const i18nKey = showMinutes ? "auth.tooManyRequests.minutes" : "auth.tooManyRequests.seconds";

  return (
    <AuthLayout>
      <Card className="bg-card shadow-card rounded-card w-full max-w-[400px] p-6 sm:p-8">
        <CardContent className="flex flex-col items-center gap-4 p-0 text-center">
          <div className="bg-wait-box-bg text-icon-muted flex h-12 w-12 items-center justify-center rounded-full">
            <Lock className="size-6" aria-hidden />
          </div>
          <h1 className="text-foreground text-xl font-semibold">
            {t("auth.tooManyRequests.title")}
          </h1>
          <p className="text-muted-foreground max-w-sm text-sm">{t("auth.tooManyRequests.desc")}</p>
          <div className="bg-wait-box-bg flex w-full flex-col gap-1 rounded-md p-4">
            <p className="text-foreground text-lg font-semibold">
              {remaining > 0 ? (
                <Trans i18nKey={i18nKey} values={{ count: displayCount }}>
                  ~{displayCount} {showMinutes ? "minutes" : "seconds"}
                </Trans>
              ) : (
                t("auth.tooManyRequests.backToHome")
              )}
            </p>
            {remaining > 0 && (
              <p className="text-muted-foreground text-sm">
                {t("auth.tooManyRequests.expectedWait")}
              </p>
            )}
            <p className="text-muted-foreground text-sm">
              <Trans i18nKey="auth.tooManyRequests.contactSupportHelp">
                If the problem persists, please{" "}
                <a href="#" className="text-primary hover:underline">
                  contact support
                </a>
              </Trans>
            </p>
          </div>
          <Button asChild variant="outline" size="lg" className="h-12 w-full">
            <Link to={ROUTES.SignIn}>{t("auth.tooManyRequests.backToHome")}</Link>
          </Button>
        </CardContent>
      </Card>
    </AuthLayout>
  );
}
