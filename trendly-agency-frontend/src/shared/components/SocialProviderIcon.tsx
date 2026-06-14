import { SocialIcon } from "react-social-icons";
import type { SocialProvider } from "@/shared/api/backend";

const NETWORK_BY_PROVIDER: Record<SocialProvider, string> = {
  Instagram: "instagram",
  Facebook: "facebook",
  YouTube: "youtube",
  TikTok: "tiktok",
  Telegram: "telegram",
  Google: "google",
};

interface SocialProviderIconProps {
  provider: SocialProvider;
  /** Pixel size of the icon (default 40 to match the previous wrapper). */
  size?: number;
  className?: string;
}

export function SocialProviderIcon({ provider, size = 40, className }: SocialProviderIconProps) {
  return (
    <SocialIcon
      network={NETWORK_BY_PROVIDER[provider]}
      style={{ height: size, width: size }}
      className={className}
      as="span"
    />
  );
}
