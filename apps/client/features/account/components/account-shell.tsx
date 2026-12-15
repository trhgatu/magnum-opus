import type { User } from "@repo/types";

import { SearchTrigger } from "@/features/search/search-trigger";
import { QuickCapture } from "@/features/journal/components/quick-capture";
import { AccountMenu } from "@/features/navigation/components/account-menu";
import { AppSidebar } from "@/features/navigation/components/app-sidebar";
import { HeaderBreadcrumb } from "@/features/navigation/components/header-breadcrumb";
import { MobileNavigation } from "@/features/navigation/components/mobile-navigation";
import { SidebarProvider } from "@/features/navigation/components/sidebar-provider";

interface AccountShellProps {
  children: React.ReactNode;
  user: Pick<User, "id" | "email" | "username">;
}

export function AccountShell({ children, user }: AccountShellProps) {
  return (
    <SidebarProvider>
      <div className="min-h-screen lg:flex">
        <a
          href="#account-content"
          className="sr-only z-60 rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Chuyển đến nội dung chính
        </a>

        <AppSidebar />

        <div className="min-w-0 flex-1">
          <header className="surface-bar sticky top-0 z-40 border-b">
            <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
              <MobileNavigation />
              <div className="hidden min-w-0 sm:block">
                <HeaderBreadcrumb />
              </div>
              <div className="ml-auto flex shrink-0 items-center gap-2">
                <SearchTrigger key={"search-" + user.id} ownerId={user.id} />
                <QuickCapture key={user.id} ownerId={user.id} />
                <AccountMenu user={user} />
              </div>
            </div>
          </header>

          <main
            id="account-content"
            tabIndex={-1}
            className="mx-auto w-full max-w-[90rem] px-4 py-9 outline-none sm:px-6 sm:py-14 lg:px-10"
          >
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
