"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createCartItem } from "@/services/cartService";
import { ProductResponse } from "@/types/catalog";

export interface AddToCartControlsProps {
  product: ProductResponse;
}

export const AddToCartControls = ({ product }: AddToCartControlsProps) => {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [feedbackCount, setFeedbackCount] = useState<number | null>(null);

  const handleDecrease = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const handleIncrease = () => {
    setQuantity((prev) => Math.min(99, prev + 1));
  };

  const handleAddToCart = () => {
    const updatedItems = createCartItem(product, quantity);
    const totalUnits = updatedItems.reduce((sum, item) => sum + item.quantity, 0);
    setFeedbackCount(totalUnits);
  };

  const handleBuyNow = () => {
    createCartItem(product, quantity);
    router.push("/cart");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <span className="text-xs font-medium text-[#5C4033]">Quantity</span>
        <div
          className="inline-flex items-center rounded-full border border-[#D8CFC4]
            bg-[#FAF8F5] p-1"
        >
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={() => handleDecrease()}
            className="w-8 h-8 rounded-full text-sm font-medium text-[#3E2723]
              hover:bg-white transition-colors"
          >
            −
          </button>
          <span className="w-10 text-center text-xs font-semibold text-[#1F1916]">{quantity}</span>
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => handleIncrease()}
            className="w-8 h-8 rounded-full text-sm font-medium text-[#3E2723]
              hover:bg-white transition-colors"
          >
            +
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => handleAddToCart()}
          className="w-full rounded-full bg-[#3E2723] hover:bg-[#5C4033]
            py-3 px-5 text-xs font-medium tracking-wide text-white transition-colors"
        >
          Add to Cart
        </button>
        <button
          type="button"
          onClick={() => handleBuyNow()}
          className="w-full rounded-full border border-[#3E2723] bg-white
            hover:bg-[#FAF8F5] py-3 px-5 text-xs font-medium tracking-wide
            text-[#3E2723] transition-colors"
        >
          Buy Now
        </button>
      </div>

      {feedbackCount !== null && (
        <div
          className="rounded-2xl bg-[#ECFDF3] border border-[#ABEFC6] px-4 py-3
            flex flex-wrap items-center justify-between gap-2 text-xs text-[#067647]"
        >
          <span className="font-medium">
            Added {quantity} item(s) to your cart ({feedbackCount} total).
          </span>
          <Link href="/cart" className="font-semibold underline underline-offset-4">
            View Cart →
          </Link>
        </div>
      )}
    </div>
  );
};
