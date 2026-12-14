"use client";

import { TopProductSalesResponse } from "@/types/dashboard";
import { formatVndCurrency } from "@/utils/formatters";

export interface TopSellingProductsPanelProps {
  topSellingProducts: TopProductSalesResponse[];
}

export const TopSellingProductsPanel = ({ topSellingProducts }: TopSellingProductsPanelProps) => {
  return (
    <section className="rounded-3xl bg-white border border-[#EAE3DB] p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#8B5E3C]">
            Order Analytics • SQL INNER JOIN
          </p>
          <h2 className="font-serif text-xl font-medium text-[#1F1916]">
            Top Selling SKUs (By Revenue)
          </h2>
        </div>
        <span
          className="rounded-full bg-[#F5F1EC] px-3 py-1
            text-[11px] font-medium text-[#5C4033]"
        >
          Paid, Processing &amp; Delivered
        </span>
      </div>

      {topSellingProducts.length === 0 ? (
        <div
          className="rounded-2xl border border-dashed border-[#D8CFC4]
            bg-[#FAF8F5] p-8 text-center text-xs text-[#6E6259]"
        >
          No completed line-item sales recorded yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {topSellingProducts.map((item, index) => (
            <article
              key={item.productSku}
              className="rounded-2xl bg-[#FAF8F5] border border-[#EAE3DB]
                p-4 flex flex-col justify-between gap-2"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="rounded-full bg-white border border-[#EAE3DB] px-2 py-0.5
                      text-[10px] font-semibold text-[#8B5E3C]"
                  >
                    #{index + 1}
                  </span>
                  <span className="text-[11px] font-medium text-[#5C4033]">
                    {item.unitsSold} units
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-[#8B5E3C] pt-1">{item.productSku}</p>
                <p className="text-xs font-medium text-[#1F1916] line-clamp-2">
                  {item.productName}
                </p>
              </div>
              <p className="text-sm font-semibold text-[#3E2723] pt-1">
                {formatVndCurrency(item.totalRevenue)}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
