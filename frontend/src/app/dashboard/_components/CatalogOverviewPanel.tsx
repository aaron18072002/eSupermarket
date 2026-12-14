"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BrandResponse,
  CategoryResponse,
  ProductGroupResponse,
  ProductResponse,
  SupplierResponse,
  TagResponse,
} from "@/types/catalog";
import { formatPackageSpec, formatVndCurrency } from "@/utils/formatters";

export interface CatalogOverviewPanelProps {
  products: ProductResponse[];
  categories: CategoryResponse[];
  brands: BrandResponse[];
  suppliers: SupplierResponse[];
  productGroups: ProductGroupResponse[];
  tags: TagResponse[];
  errorMessage: string | null;
}

export const CatalogOverviewPanel = ({
  products,
  categories,
  brands,
  suppliers,
  productGroups,
  tags,
  errorMessage,
}: CatalogOverviewPanelProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGroupId, setSelectedGroupId] = useState<string>("ALL");

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      if (selectedGroupId !== "ALL" && product.groupId !== selectedGroupId) {
        return false;
      }
      if (normalizedSearch.length === 0) {
        return true;
      }
      return (
        product.sku.toLowerCase().includes(normalizedSearch) ||
        product.name.toLowerCase().includes(normalizedSearch) ||
        (product.brandName || "").toLowerCase().includes(normalizedSearch) ||
        (product.categoryName || "").toLowerCase().includes(normalizedSearch)
      );
    });
  }, [products, selectedGroupId, normalizedSearch]);

  const { groupCounts, tagCounts } = useMemo(() => {
    const nextGroupCounts = new Map<string, number>();
    const nextTagCounts = new Map<string, number>();

    for (const product of products) {
      if (product.groupId) {
        nextGroupCounts.set(product.groupId, (nextGroupCounts.get(product.groupId) ?? 0) + 1);
      }
      for (const tag of product.tags ?? []) {
        nextTagCounts.set(tag.id, (nextTagCounts.get(tag.id) ?? 0) + 1);
      }
    }

    return { groupCounts: nextGroupCounts, tagCounts: nextTagCounts };
  }, [products]);

  return (
    <section className="space-y-6">
      {/* Classification Summary Cards: Groups & Tags */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-3xl bg-[#FAF8F5] border border-[#EAE3DB] p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#8B5E3C]">
                PRODUCT_GROUPS (1:N)
              </p>
              <h3 className="font-serif text-lg font-medium text-[#1F1916]">
                Curated Collections ({productGroups.length})
              </h3>
            </div>
            <span className="text-[11px] text-[#6E6259]">
              {categories.length} Categories • {brands.length} Brands
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {productGroups.map((group) => (
              <div
                key={group.id}
                className="rounded-2xl bg-white border border-[#EAE3DB] px-4 py-3
                  flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#1F1916] truncate">{group.name}</p>
                  <p className="text-[11px] text-[#6E6259]">
                    {groupCounts.get(group.id) ?? 0} assigned products
                  </p>
                </div>
                <Link
                  href={`/?group=${group.id}`}
                  className="shrink-0 text-[11px] font-medium text-[#8B5E3C] hover:underline"
                >
                  View
                </Link>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl bg-[#FAF8F5] border border-[#EAE3DB] p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#8B5E3C]">
                TAGS + PRODUCT_TAGS (N:M)
              </p>
              <h3 className="font-serif text-lg font-medium text-[#1F1916]">
                Promotional Badges ({tags.length})
              </h3>
            </div>
            <span className="text-[11px] text-[#6E6259]">{suppliers.length} Suppliers</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Link
                key={tag.id}
                href={`/?tag=${tag.id}`}
                className="rounded-full bg-white border border-[#EAE3DB] hover:border-[#8B5E3C]
                  px-3.5 py-1.5 text-xs text-[#5C4033] transition-colors
                  flex items-center gap-1.5"
              >
                <span>{tag.name}</span>
                <span
                  className="rounded-full bg-[#F5F1EC] px-2 py-0.5 text-[10px]
                    font-semibold text-[#3E2723]"
                >
                  {tagCounts.get(tag.id) ?? 0}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Master Catalog Table */}
      <div className="rounded-3xl bg-white border border-[#EAE3DB] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#8B5E3C]">
              Catalog Service (:8081)
            </p>
            <h2 className="font-serif text-xl font-medium text-[#1F1916]">
              Master Product Directory ({filteredProducts.length})
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedGroupId}
              onChange={(e) => setSelectedGroupId(e.target.value)}
              className="px-3.5 py-2 rounded-full bg-[#FAF8F5] border border-[#E5DDD3]
                text-xs text-[#1F1916] focus:outline-none focus:border-[#5C4033]"
            >
              <option value="ALL">All Collections</option>
              {productGroups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search SKU, name, brand, category..."
              className="w-full sm:w-64 px-4 py-2 rounded-full bg-[#FAF8F5]
                border border-[#E5DDD3] text-xs text-[#1F1916] placeholder-[#94877C]
                focus:outline-none focus:bg-white focus:border-[#5C4033]"
            />
          </div>
        </div>

        {errorMessage && (
          <div
            className="rounded-xl border border-red-200 bg-[#FEF3F2]
              p-4 text-xs text-[#B42318] font-medium"
          >
            {errorMessage}
          </div>
        )}

        {!errorMessage && filteredProducts.length === 0 && (
          <div
            className="rounded-2xl border border-dashed border-[#D8CFC4]
              bg-[#FAF8F5] p-10 text-center text-xs text-[#6E6259]"
          >
            No catalog products match the current filter.
          </div>
        )}

        {filteredProducts.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr
                  className="border-b border-[#EAE3DB] text-[10px] uppercase
                    tracking-wider text-[#6E6259]"
                >
                  <th className="py-3 pr-4 font-semibold">SKU &amp; Product</th>
                  <th className="py-3 pr-4 font-semibold">Category / Brand</th>
                  <th className="py-3 pr-4 font-semibold">Group</th>
                  <th className="py-3 pr-4 font-semibold">Tags</th>
                  <th className="py-3 pr-4 font-semibold">Spec</th>
                  <th className="py-3 text-right font-semibold">Price (VND)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3EFEA]">
                {filteredProducts.map((product) => {
                  const packageLabel = formatPackageSpec(
                    product.packageSize,
                    product.unitOfMeasure,
                  );
                  return (
                    <tr key={product.id} className="hover:bg-[#FAF8F5]/70 transition-colors">
                      <td className="py-3.5 pr-4">
                        <p className="text-[11px] font-semibold text-[#8B5E3C]">{product.sku}</p>
                        <p className="font-medium text-[#1F1916] max-w-xs truncate">
                          {product.name}
                        </p>
                      </td>
                      <td className="py-3.5 pr-4">
                        <p className="text-[#1F1916]">{product.categoryName || "—"}</p>
                        <p className="text-[11px] text-[#6E6259]">{product.brandName || "—"}</p>
                      </td>
                      <td className="py-3.5 pr-4 text-[#5C4033]">
                        {product.groupName || "Unassigned"}
                      </td>
                      <td className="py-3.5 pr-4">
                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                          {(product.tags || []).map((tag) => (
                            <span
                              key={tag.id}
                              className="rounded-full bg-[#F5F1EC] px-2 py-0.5
                                text-[10px] font-medium text-[#5C4033]"
                            >
                              {tag.name}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 text-[#6E6259] whitespace-nowrap">
                        {packageLabel || "—"}
                      </td>
                      <td
                        className="py-3.5 text-right font-semibold text-[#3E2723]
                          whitespace-nowrap"
                      >
                        {formatVndCurrency(product.price)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
