import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { privacyPolicyUrl } from "@/shared/constants";
import { getCurrentUiLocale } from "@/shared/utils/locale";

export function FooterLinks() {
  const { t } = useTranslation();
  const currentLocale = getCurrentUiLocale();

  const links = [
    {
      key: "footer.privacyPolicy",
      fallback: "Privacy Policy",
      to: privacyPolicyUrl(currentLocale),
    },
    { key: "footer.termsOfService", fallback: "Terms of Service", to: "#" },
    { key: "footer.helpCenter", fallback: "Help Center", to: "#" },
  ];

  return (
    <nav className="text-muted-foreground flex flex-wrap items-center justify-end gap-6 text-sm">
      {links.map(({ key, fallback, to }) => (
        <Link key={key} to={to} className="hover:text-foreground transition-colors">
          {t(key, fallback)}
        </Link>
      ))}
    </nav>
  );
}
