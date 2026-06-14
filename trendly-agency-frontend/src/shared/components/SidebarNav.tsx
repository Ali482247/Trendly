import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/shared/ui/Collapsible";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/shared/ui/Sidebar";
import type { SidebarNavItem } from "@/shared/config/sidebar-nav";
import { useTranslation } from "react-i18next";

export function SidebarNav(props: {
  items: SidebarNavItem[];
  pathname: string;
  isActivePath?: (item: SidebarNavItem) => boolean;
  isLinkHref?: (href: string) => boolean;
}) {
  const { items, pathname, isActivePath, isLinkHref } = props;
  const { t } = useTranslation();

  return (
    <SidebarMenu>
      {items.map((item) => {
        const Icon = item.icon;
        const title = t(item.titleKey, item.fallbackTitle);

        if (item.children?.length) {
          return (
            <Collapsible
              key={item.titleKey}
              defaultOpen={item.defaultOpen ?? true}
              className="group/collapsible"
            >
              <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton className="text-secondary-foreground hover:bg-secondary h-8 w-full justify-between rounded-[4px] px-2 text-sm font-normal">
                    {Icon ? (
                      <span className="flex size-4 shrink-0 items-center justify-center">
                        <Icon className="size-4" />
                      </span>
                    ) : null}
                    <span className="truncate">{title}</span>
                    <ChevronDown className="text-muted-foreground ml-auto size-4 shrink-0 transition-transform group-data-[state=open]/collapsible:rotate-180" />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenu className="border-border ml-3.5 gap-0.5 border-l px-2.5 py-0.5">
                    {item.children.map((child) => {
                      const href = child.href ?? "#";
                      const isDisabled = Boolean(child.disabled);
                      const isActive = isDisabled
                        ? false
                        : (isActivePath?.(child) ?? (href !== "#" && pathname === href));
                      const shouldLink = isDisabled
                        ? false
                        : isLinkHref
                          ? isLinkHref(href)
                          : href !== "#";
                      const itemClassName = isDisabled
                        ? "h-8 rounded-[4px] px-2 text-sm font-normal text-muted-foreground"
                        : "h-8 rounded-[4px] px-2 text-sm font-normal text-secondary-foreground hover:bg-secondary data-[active=true]:bg-primary data-[active=true]:text-primary-foreground";
                      const childTitle = t(child.titleKey, child.fallbackTitle);

                      return (
                        <SidebarMenuItem key={child.titleKey}>
                          {shouldLink ? (
                            <SidebarMenuButton
                              asChild
                              isActive={isActive}
                              className={itemClassName}
                            >
                              <Link to={href}>
                                <span className="truncate">{childTitle}</span>
                              </Link>
                            </SidebarMenuButton>
                          ) : (
                            <SidebarMenuButton asChild isActive={false} className={itemClassName}>
                              <a
                                href="#"
                                className={isDisabled ? "cursor-not-allowed" : "cursor-default"}
                                aria-disabled={isDisabled}
                                tabIndex={isDisabled ? -1 : undefined}
                                onClick={(e) => e.preventDefault()}
                              >
                                <span className="truncate">{childTitle}</span>
                              </a>
                            </SidebarMenuButton>
                          )}
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          );
        }

        const href = item.href ?? "#";
        const isDisabled = Boolean(item.disabled);
        const shouldLink = isDisabled ? false : isLinkHref ? isLinkHref(href) : href !== "#";
        const isActive = isDisabled
          ? false
          : (isActivePath?.(item) ?? (href !== "#" && pathname === href));
        const itemClassName = isDisabled
          ? "h-8 rounded-[4px] px-2 text-sm font-normal text-muted-foreground cursor-not-allowed"
          : "h-8 rounded-[4px] px-2 text-sm font-normal text-secondary-foreground hover:bg-secondary data-[active=true]:bg-primary data-[active=true]:text-primary-foreground";

        return (
          <SidebarMenuItem key={item.titleKey}>
            <SidebarMenuButton asChild isActive={isActive} className={itemClassName}>
              {shouldLink ? (
                <Link to={href}>
                  {Icon ? (
                    <span className="flex size-4 shrink-0 items-center justify-center">
                      <Icon className="size-4" />
                    </span>
                  ) : null}
                  <span className="truncate">{title}</span>
                </Link>
              ) : (
                <a
                  href="#"
                  className={isDisabled ? "cursor-not-allowed" : "cursor-default"}
                  aria-disabled={isDisabled}
                  tabIndex={isDisabled ? -1 : undefined}
                  onClick={(e) => e.preventDefault()}
                >
                  {Icon ? (
                    <span className="flex size-4 shrink-0 items-center justify-center">
                      <Icon className="size-4" />
                    </span>
                  ) : null}
                  <span className="truncate">{title}</span>
                </a>
              )}
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}
