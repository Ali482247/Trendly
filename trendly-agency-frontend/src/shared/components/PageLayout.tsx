import React, { type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/ui/Breadcrumb";
import { cn } from "@/shared/utils";
import { useDocumentTitle } from "@/shared/hooks/useDocumentTitle";

import { ArrowLeft } from "lucide-react";

export interface BreadcrumbItemData {
  title: ReactNode;
  href?: string;
  isBack?: boolean;
}

export interface PageLayoutProps {
  title: string;
  subtitle?: ReactNode;
  breadcrumbs?: BreadcrumbItemData[];
  actions?: ReactNode;
  subActions?: ReactNode;
  tabs?: ReactNode;
  children: ReactNode;
  className?: string;
  noPadding?: boolean;
  /**
   * When true, the content area is locked to the viewport height and the page
   * itself does not scroll — leaves scrolling to a child (e.g. chat messages).
   * This is required for layouts where a sticky footer (chat input) must stay
   * visible regardless of inner scroll position.
   */
  fullHeight?: boolean;
}

export function PageLayout({
  title,
  subtitle,
  breadcrumbs,
  actions,
  subActions,
  tabs,
  children,
  className,
  noPadding,
  fullHeight,
}: PageLayoutProps) {
  useDocumentTitle(title);

  return (
    <div className={cn("flex h-full flex-col overflow-hidden bg-white", className)}>
      {/* Header has no horizontal padding so the bottom border can span full width. */}
      <header className={cn("flex shrink-0 flex-col bg-white", !tabs && "border-border border-b")}>
        <div className="flex flex-col gap-6 px-8 py-6">
          {breadcrumbs &&
            breadcrumbs.length > 0 &&
            (breadcrumbs[0].isBack ? (
              <div className="flex items-center">
                <Link
                  to={breadcrumbs[0].href ?? "#"}
                  className="text-foreground flex items-center gap-2 text-sm font-medium hover:opacity-80"
                >
                  <ArrowLeft className="text-primary size-5" strokeWidth={2.5} />
                  {breadcrumbs[0].title}
                </Link>
              </div>
            ) : (
              <Breadcrumb>
                <BreadcrumbList>
                  {breadcrumbs.map((item, index) => {
                    const isLast = index === breadcrumbs.length - 1;
                    return (
                      <React.Fragment key={index}>
                        <BreadcrumbItem>
                          {isLast ? (
                            <BreadcrumbPage className="text-label text-sm font-medium">
                              {item.title}
                            </BreadcrumbPage>
                          ) : (
                            <BreadcrumbLink
                              asChild
                              className="text-foreground flex items-center gap-2 text-sm font-medium hover:opacity-80"
                            >
                              <Link to={item.href ?? "#"}>{item.title}</Link>
                            </BreadcrumbLink>
                          )}
                        </BreadcrumbItem>
                        {!isLast && <BreadcrumbSeparator />}
                      </React.Fragment>
                    );
                  })}
                </BreadcrumbList>
              </Breadcrumb>
            ))}

          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col gap-2">
              <h1 className="text-foreground text-3xl leading-none font-bold tracking-tight">
                {title}
              </h1>
              {subtitle && <div className="text-muted-foreground text-base">{subtitle}</div>}
            </div>
            {actions && <div className="flex items-center gap-3">{actions}</div>}
          </div>
          {subActions && <div className="flex items-center gap-3">{subActions}</div>}
        </div>

        {/* Tabs render outside the padded block so the bottom border spans full width. */}
        {tabs}
      </header>

      <main
        className={cn(
          "flex-1 [scrollbar-width:none] bg-white [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden",
          fullHeight ? "overflow-hidden" : "overflow-y-auto",
          !noPadding && "px-8 py-4"
        )}
      >
        <div
          className={cn(
            "mx-auto flex w-full max-w-[1440px] flex-col",
            fullHeight ? "h-full" : "min-h-full"
          )}
        >
          {children}
        </div>
      </main>
    </div>
  );
}
