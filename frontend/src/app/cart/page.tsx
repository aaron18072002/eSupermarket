import type { Metadata } from "next";
import { StoreFooter } from "@/components/StoreFooter";
import { StoreHeader } from "@/components/StoreHeader";
import { readCategories } from "@/services/catalogService";
import { CartClient } from "./_components/CartClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shopping Cart & Checkout | eSupermarket",
  description: "Review bag items, adjust quantities, and submit orders through API Gateway.",
};

export default async function CartPage() {
  const categoriesResponse = await readCategories();
  const categories = categoriesResponse.data ?? [];
  const rootCategories = categories.filter((category) => category.parentId === null);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <StoreHeader rootCategories={rootCategories} />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        <CartClient />
      </main>
      <StoreFooter />
    </div>
  );
}
