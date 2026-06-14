import type { ReactNode } from "react";
import { Outlet } from "react-router-dom";
import { SidebarProvider, SidebarInset } from "@/shared/ui/Sidebar";
import { AppSidebar } from "@/shared/components/AppSidebar";

interface AppLayoutProps {
  notifications?: ReactNode;
}

export function AppLayout({ notifications }: AppLayoutProps) {
  return (
    <SidebarProvider>
      <div className="border-border flex h-svh w-full overflow-hidden border bg-white md:rounded-lg">
        <AppSidebar notifications={notifications} />
        <SidebarInset>
          <Outlet />
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
