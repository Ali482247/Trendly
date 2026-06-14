import { useEffect, useMemo } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/Select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/Table";
import { Separator } from "@/shared/ui/Separator";
import { useDocumentTitle } from "@/shared/hooks/useDocumentTitle";
import { UI_LANGUAGE_OPTIONS, type UiLocale, getCurrentUiLocale } from "@/shared/utils/locale";
import { privacyPolicyUrl } from "@/shared/constants";
import { PRIVACY_POLICY_BY_LOCALE } from "@/features/legal/data";

const VALID_LANGS = new Set<UiLocale>(["en", "ru", "uz"]);

function isUiLocale(value: string | undefined): value is UiLocale {
  return value !== undefined && VALID_LANGS.has(value as UiLocale);
}

export function PrivacyPolicyPage() {
  const { lang: rawLang } = useParams<{ lang: string }>();
  const navigate = useNavigate();
  const { i18n, t } = useTranslation();

  const lang: UiLocale | null = isUiLocale(rawLang) ? rawLang : null;
  const content = lang ? PRIVACY_POLICY_BY_LOCALE[lang] : null;

  useEffect(() => {
    if (lang && i18n.language !== lang) {
      void i18n.changeLanguage(lang);
    }
  }, [lang, i18n]);

  useDocumentTitle(content?.ui.documentTitle ?? "Privacy Policy");

  const yearStamp = useMemo(() => new Date().getFullYear(), []);

  if (!lang || !content) {
    return <Navigate to={privacyPolicyUrl(getCurrentUiLocale())} replace />;
  }

  const handleLanguageChange = (value: string) => {
    if (isUiLocale(value)) {
      navigate(privacyPolicyUrl(value), { replace: true });
    }
  };

  return (
    <div className="bg-background flex min-h-screen flex-col font-sans">
      <header className="flex items-center justify-end px-6 py-4 sm:px-9">
        <div className="w-24">
          <Select value={lang} onValueChange={handleLanguageChange}>
            <SelectTrigger uiSize="lg" aria-label={t("common.selectLanguage")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {UI_LANGUAGE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </header>

      <main className="flex flex-1 justify-center px-4 pb-10 sm:px-8">
        <article className="text-muted-foreground flex w-full max-w-3xl flex-col gap-10 text-sm leading-relaxed">
          <header className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <h1 className="text-foreground text-2xl leading-tight font-bold tracking-tight sm:text-3xl">
                {content.ui.pageHeading}
              </h1>
              <p className="text-muted-foreground text-sm">
                {content.ui.revisionLabel}: {content.meta.revision} ·{" "}
                {content.ui.effectiveDateLabel}: {content.meta.effectiveDate}
              </p>
            </div>

            <dl className="border-border bg-card grid gap-x-6 gap-y-3 rounded-xl border p-5 sm:grid-cols-[max-content_1fr]">
              <dt className="text-foreground font-medium">{content.ui.operatorLabel}</dt>
              <dd>{content.meta.operator}</dd>
              <dt className="text-foreground font-medium">{content.ui.platformLabel}</dt>
              <dd>
                {content.ui.platformValuePrefix}{" "}
                <a href={content.meta.platformUrl} className="text-primary hover:underline">
                  {content.meta.platformUrl}
                </a>
              </dd>
              <dt className="text-foreground font-medium">{content.ui.contactEmailLabel}</dt>
              <dd>
                <a
                  href={`mailto:${content.meta.contactEmail}`}
                  className="text-primary hover:underline"
                >
                  {content.meta.contactEmail}
                </a>
              </dd>
              <dt className="text-foreground font-medium">{content.ui.contactAddressLabel}</dt>
              <dd>{content.meta.contactAddress}</dd>
            </dl>

            <p>{content.ui.introParagraph}</p>
          </header>

          <div className="flex flex-col gap-10">
            {content.sections.map((section) => (
              <section
                key={section.number}
                id={`section-${section.number}`}
                className="flex flex-col gap-4"
              >
                <h2 className="text-foreground text-xl font-semibold">
                  {section.number}. {section.title}
                </h2>
                <div className="flex flex-col gap-4">
                  {section.paragraphs.map((paragraph) => (
                    <div key={paragraph.id} className="flex gap-3">
                      <span className="text-foreground min-w-[3rem] shrink-0 font-medium">
                        {paragraph.id}
                      </span>
                      <div className="flex flex-col gap-2">{paragraph.text}</div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <Separator />

          <section id="operator-details" className="flex flex-col gap-4">
            <h2 className="text-foreground text-xl font-semibold">
              {content.ui.operatorDetailsHeading}
            </h2>
            <dl className="border-border bg-card grid gap-x-6 gap-y-3 rounded-xl border p-5 sm:grid-cols-[max-content_1fr]">
              <dt className="text-foreground font-medium">{content.ui.fullNameLabel}</dt>
              <dd>{content.meta.operator}</dd>
              <dt className="text-foreground font-medium">{content.ui.legalAddressLabel}</dt>
              <dd>{content.meta.legalAddress}</dd>
              <dt className="text-foreground font-medium">{content.ui.postalAddressLabel}</dt>
              <dd>{content.meta.postalAddress}</dd>
              <dt className="text-foreground font-medium">{content.ui.innLabel}</dt>
              <dd>{content.meta.inn}</dd>
              <dt className="text-foreground font-medium">{content.ui.responsiblePersonLabel}</dt>
              <dd>{content.meta.responsiblePerson}</dd>
            </dl>
          </section>

          <Separator />

          <section id="appendix-1" className="flex flex-col gap-4">
            <h2 className="text-foreground text-xl font-semibold">{content.ui.appendixHeading}</h2>
            <p>{content.ui.appendixIntro}</p>
            <div className="border-border overflow-hidden rounded-xl border">
              <Table className="min-w-[720px]">
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="whitespace-normal">
                      {content.ui.appendixColumns.category}
                    </TableHead>
                    <TableHead className="whitespace-normal">
                      {content.ui.appendixColumns.purpose}
                    </TableHead>
                    <TableHead className="whitespace-normal">
                      {content.ui.appendixColumns.legalBasis}
                    </TableHead>
                    <TableHead className="whitespace-normal">
                      {content.ui.appendixColumns.retention}
                    </TableHead>
                    <TableHead className="whitespace-normal">
                      {content.ui.appendixColumns.recipients}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {content.appendixRows.map((row) => (
                    <TableRow key={row.category} className="align-top">
                      <TableCell className="text-foreground font-medium whitespace-normal">
                        {row.category}
                      </TableCell>
                      <TableCell className="whitespace-normal">{row.purpose}</TableCell>
                      <TableCell className="whitespace-normal">{row.legalBasis}</TableCell>
                      <TableCell className="whitespace-normal">{row.retention}</TableCell>
                      <TableCell className="whitespace-normal">{row.recipients}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>
        </article>
      </main>

      <footer className="border-border text-muted-foreground border-t px-6 py-6 text-center text-xs sm:px-9">
        © {yearStamp} {content.meta.operator}
      </footer>
    </div>
  );
}
