"use client";

import { useTransition } from "react";
import type { User } from "@repo/types";
import { LogOut, Settings, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logout } from "@/features/auth/actions/auth";

interface AccountMenuProps {
  user: Pick<User, "email" | "username">;
}

export function AccountMenu({ user }: AccountMenuProps) {
  const pathname = usePathname();
  const [isLoggingOut, startLogout] = useTransition();

  return (
    <DropdownMenu key={pathname}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={`Mở menu tài khoản của ${user.username}`}
        >
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground"
          >
            {user.username.slice(0, 1).toUpperCase()}
          </span>
          <span className="hidden min-w-0 text-left sm:block">
            <span className="block max-w-36 truncate text-xs font-medium">
              @{user.username}
            </span>
            <span className="block max-w-44 truncate text-[11px] text-muted-foreground">
              {user.email}
            </span>
          </span>
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-64 rounded-xl border p-1 text-sm shadow-lg"
      >
        <DropdownMenuLabel className="px-2 py-2 font-normal text-popover-foreground">
          <span className="block truncate font-medium">@{user.username}</span>
          <span className="mt-0.5 block truncate text-xs text-muted-foreground">
            {user.email}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="mx-0" />
        <DropdownMenuItem
          asChild
          className="min-h-9 cursor-pointer rounded-lg px-2 py-1.5"
        >
          <Link href="/me">
            <UserRound className="size-4" aria-hidden="true" />
            Hồ sơ cá nhân
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          asChild
          className="min-h-9 cursor-pointer rounded-lg px-2 py-1.5"
        >
          <Link href="/settings">
            <Settings className="size-4" aria-hidden="true" />
            Cài đặt
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="mx-0" />
        <DropdownMenuItem
          variant="destructive"
          disabled={isLoggingOut}
          className="min-h-9 cursor-pointer rounded-lg px-2 py-1.5"
          onSelect={() => {
            startLogout(() => {
              void logout();
            });
          }}
        >
          <LogOut className="size-4" aria-hidden="true" />
          {isLoggingOut ? "Đang đăng xuất..." : "Đăng xuất"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
