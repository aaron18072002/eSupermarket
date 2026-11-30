"use client";

import Link from "next/link";
import { UserResponse } from "@/types/auth";

export interface DashboardHeaderProps {
  userProfile: UserResponse | null;
  isRefreshing: boolean;
  onRefresh: () => void;
  onSignOut: () => void;
}

export const DashboardHeader = ({
  userProfile,
  isRefreshing,
  onRefresh,
  onSignOut,
}: DashboardHeaderProps) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#EAE3DB]">
      <div className="bg-[#3E2723] text-[#F5EFEA] text-[11px] tracking-[0.12em] uppercase">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-1.5 flex items-center justify-between">
          <span>Admin Control Center • ROLE_ADMIN</span>
          <span className="hidden sm:inline text-[#D9CBBF]">
            Gateway Edge :8080 • Live Operations
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center gap-3">
        <Link href="/dashboard" className="flex items-center gap-2.5 shrink-0 mr-auto">
          <span
            className="w-8 h-8 rounded-full bg-[#3E2723] text-white
              font-serif text-sm font-semibold flex items-center justify-center"
          >
            e
          </span>
          <span className="font-serif text-xl font-semibold tracking-tight text-[#1F1916]">
            eSupermarket
          </span>
          <span
            className="rounded-full bg-[#F5F1EC] border border-[#EAE3DB] px-2.5 py-0.5
              text-[10px] font-semibold uppercase tracking-widest text-[#8B5E3C]"
          >
            Admin
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          {userProfile && (
            <button
              type="button"
              onClick={() => onRefresh()}
              disabled={isRefreshing}
              className="px-4 py-2 rounded-full text-xs font-medium
                border border-[#D8CFC4] bg-[#FAF8F5] text-[#3E2723]
                hover:border-[#3E2723] disabled:opacity-60 transition-colors"
            >
              {isRefreshing ? "Refreshing..." : "Refresh Data"}
            </button>
          )}

          <Link
            href="/"
            className="px-4 py-2 rounded-full text-xs font-medium
              border border-[#D8CFC4] bg-white text-[#5C4033]
              hover:border-[#3E2723] hover:text-[#3E2723] transition-colors"
          >
            Storefront
          </Link>

          {userProfile ? (
            <>
              <span className="hidden md:inline-block text-xs text-[#6E6259] font-medium px-1">
                {userProfile.fullName}
              </span>
              <button
                type="button"
                onClick={() => onSignOut()}
                className="px-4 py-2 rounded-full text-xs font-medium
                  bg-[#3E2723] text-white hover:bg-[#5C4033] transition-colors"
              >
                Sign Out
              </button>
            </>
          ) : (
            <Link
              href="/login?redirect=/dashboard"
              className="px-5 py-2 rounded-full text-xs font-medium
                bg-[#3E2723] text-white hover:bg-[#5C4033] transition-colors"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};
