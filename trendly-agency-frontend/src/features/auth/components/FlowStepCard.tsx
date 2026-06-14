import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/shared/ui/Card";
import { Button } from "@/shared/ui/Button";
import { cn } from "@/shared/utils";
import { useTranslation } from "react-i18next";

interface FlowStepCardProps {
  title?: string;
  subtitle?: ReactNode;
  children: ReactNode;
  onBack?: () => void;
  className?: string;
  contentClassName?: string;
}

export function FlowStepCard({
  title,
  subtitle,
  children,
  onBack,
  className,
  contentClassName,
}: FlowStepCardProps) {
  const { t } = useTranslation();

  return (
    <Card
      className={cn(
        "bg-card shadow-card w-full max-w-[400px] gap-8 rounded-[24px] border-0 px-0 py-8",
        className
      )}
    >
      {(onBack ?? title ?? subtitle) ? (
        <CardHeader className="flex flex-col gap-8 px-8">
          {onBack ? (
            <div className="flex">
              <Button
                type="button"
                variant="link"
                size="sm"
                onClick={onBack}
                className="text-muted-foreground hover:text-foreground h-auto px-0 py-0 font-medium no-underline hover:no-underline"
              >
                <ArrowLeft aria-hidden="true" />
                <span>{t("common.back")}</span>
              </Button>
            </div>
          ) : null}
          {title ? (
            <div className="flex flex-col gap-1.5">
              <h2 className="text-foreground w-full text-center text-2xl leading-tight font-semibold">
                {title}
              </h2>
              {subtitle ? (
                <div className="text-muted-foreground text-center text-base">{subtitle}</div>
              ) : null}
            </div>
          ) : null}
        </CardHeader>
      ) : null}
      <CardContent className={cn("flex flex-col px-8", contentClassName)}>{children}</CardContent>
    </Card>
  );
}
