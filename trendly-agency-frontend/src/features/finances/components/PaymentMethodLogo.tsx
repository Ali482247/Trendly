import { Bitcoin, Building2, CreditCard } from "lucide-react";
import { cn } from "@/shared/utils";

export type PaymentMethodId = "bank" | "card" | "crypto" | "paypal";

interface PaymentMethodLogoProps {
  method: PaymentMethodId;
  className?: string;
}

const LOGO_BOX = "flex h-6 w-16 items-center justify-end";

export function PaymentMethodLogo({ method, className }: PaymentMethodLogoProps) {
  if (method === "card") {
    return (
      <span className={cn(LOGO_BOX, className)}>
        <CreditCard className="text-muted-foreground size-5" />
      </span>
    );
  }
  if (method === "crypto") {
    return (
      <span className={cn(LOGO_BOX, className)}>
        <Bitcoin className="text-muted-foreground size-5" />
      </span>
    );
  }
  if (method === "paypal") {
    return (
      <span className={cn(LOGO_BOX, className)}>
        <span className="text-[#003087] text-sm font-bold italic">Pay</span>
        <span className="text-[#009cde] text-sm font-bold italic">Pal</span>
      </span>
    );
  }
  return (
    <span className={cn(LOGO_BOX, className)}>
      <Building2 className="text-muted-foreground size-5" />
    </span>
  );
}
