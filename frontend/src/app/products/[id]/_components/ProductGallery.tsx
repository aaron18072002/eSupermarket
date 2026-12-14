"use client";

import { useState } from "react";
import Image from "next/image";
import { resolveProductImages } from "@/utils/formatters";

export interface ProductGalleryProps {
  productId: string;
  productName: string;
  imageUrls: string[];
  primaryTag: string | null;
  packageSpec: string | null;
}

export const ProductGallery = ({
  productId,
  productName,
  imageUrls,
  primaryTag,
  packageSpec,
}: ProductGalleryProps) => {
  const images = resolveProductImages(imageUrls);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const activeImage = images[selectedIndex] || images[0];

  return (
    <div className="rounded-3xl border border-[#EAE3DB] bg-[#FAF8F5] p-6 sm:p-8 space-y-4">
      <div
        className="relative aspect-square max-h-[420px] w-full overflow-hidden
          rounded-2xl bg-white border border-[#EFEAE4]"
      >
        {primaryTag && (
          <span
            className="absolute top-4 left-4 z-10 rounded-full
              bg-[#FAF8F5] border border-[#EAE3DB] px-3 py-1
              text-[10px] font-semibold uppercase tracking-wider text-[#3E2723]"
          >
            {primaryTag}
          </span>
        )}
        {packageSpec && (
          <span
            className="absolute top-4 right-4 z-10 rounded-full
              bg-[#F2ECE4] px-3 py-1 text-[11px] font-medium text-[#5C4033]"
          >
            {packageSpec}
          </span>
        )}
        <Image
          src={activeImage}
          alt={productName}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 560px"
          className="object-contain p-8"
        />
      </div>

      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {images.map((imgUrl, index) => (
            <button
              key={`${productId}-gallery-${index}`}
              type="button"
              onClick={() => setSelectedIndex(index)}
              className={`relative h-16 w-16 flex-shrink-0 rounded-xl border
                bg-white p-1.5 overflow-hidden transition-all ${
                  index === selectedIndex
                    ? "border-[#3E2723] ring-1 ring-[#3E2723]"
                    : "border-[#EAE3DB] hover:border-[#8B5E3C]"
                }`}
            >
              <Image
                src={imgUrl}
                alt={`${productName} preview ${index + 1}`}
                fill
                sizes="64px"
                className="object-contain p-1"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
