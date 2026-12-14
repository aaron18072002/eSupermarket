"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  deleteAuthTokens,
  readAuthToken,
  readAuthUserProfile,
  validateAdminProfile,
} from "@/services/authService";
import { CART_UPDATED_EVENT, readCartItems } from "@/services/cartService";
import { UserResponse } from "@/types/auth";

export const HeaderAccountActions = () => {
  const router = useRouter();
  const [userProfile, setUserProfile] = useState<UserResponse | null>(null);
  const [cartCount, setCartCount] = useState<number>(0);

  useEffect(() => {
    const token = readAuthToken();
    const profile = readAuthUserProfile();
    if (token && profile) {
      setUserProfile(profile);
    }

    const syncCartCount = () => {
      const items = readCartItems();
      setCartCount(items.reduce((sum, item) => sum + item.quantity, 0));
    };

    syncCartCount();
    window.addEventListener(CART_UPDATED_EVENT, syncCartCount);
    window.addEventListener("storage", syncCartCount);
    return () => {
      window.removeEventListener(CART_UPDATED_EVENT, syncCartCount);
      window.removeEventListener("storage", syncCartCount);
    };
  }, []);

  const handleLogout = () => {
    deleteAuthTokens();
    setUserProfile(null);
    router.refresh();
  };

  const cartLink = (
    <Link
      href="/cart"
      className="px-4 py-2 rounded-full text-xs font-medium border border-[#D8CFC4]
        bg-[#FAF8F5] text-[#3E2723] hover:border-[#3E2723] transition-colors
        inline-flex items-center gap-1.5"
    >
      <span>Cart</span>
      <span
        className="rounded-full bg-[#3E2723] text-white px-2 py-0.5
          text-[10px] font-semibold"
      >
        {cartCount}
      </span>
    </Link>
  );

  if (userProfile) {
    const isAdmin = validateAdminProfile(userProfile);

    return (
      <div className="flex items-center gap-2.5">
        {cartLink}
        {isAdmin && (
          <Link
            href="/dashboard"
            className="px-4 py-2 rounded-full text-xs font-medium
              bg-[#3E2723] text-white hover:bg-[#5C4033] transition-colors"
          >
            Dashboard
          </Link>
        )}
        <span className="hidden md:inline-block text-xs text-[#6E6259] font-medium">
          {userProfile.fullName}
        </span>
        <button
          type="button"
          onClick={() => handleLogout()}
          className="px-4 py-2 rounded-full text-xs font-medium
            border border-[#D8CFC4] text-[#3E2723] bg-[#FAF8F5]
            hover:bg-[#3E2723] hover:text-white transition-colors"
        >
          Sign Out
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5">
      {cartLink}
      <Link
        href="/login"
        className="px-5 py-2 rounded-full text-xs font-medium
          bg-[#3E2723] text-white hover:bg-[#5C4033] transition-colors"
      >
        Sign In
      </Link>
    </div>
  );
};
