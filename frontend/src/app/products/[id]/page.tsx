import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { StoreFooter } from "@/components/StoreFooter";
import { StoreHeader } from "@/components/StoreHeader";
import { readCategories, readProductById, readProductsByCategory } from "@/services/catalogService";
import { formatPackageSpec, formatVndCurrency } from "@/utils/formatters";
import { AddToCartControls } from "./_components/AddToCartControls";
import { ProductGallery } from "./_components/ProductGallery";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Product Details | eSupermarket",
  description: "Inspect full technical specifications, VND pricing, and order availability.",
};

interface ProductDetailPageProps {
  params: {
    id: string;
  };
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const [productResponse, categoriesResponse] = await Promise.all([
    readProductById(params.id),
    readCategories(),
  ]);

  if (productResponse.status === 404 || !productResponse.data) {
    notFound();
  }

  const product = productResponse.data;
  const categories = categoriesResponse.data ?? [];
  const rootCategories = categories.filter((category) => category.parentId === null);

  let relatedProducts = [] as (typeof product)[];
  if (product.categoryId) {
    const relatedResponse = await readProductsByCategory(product.categoryId);
    relatedProducts = (relatedResponse.data ?? [])
      .filter((item) => item.id !== product.id)
      .slice(0, 4);
  }

  const sortedTags = [...(product.tags || [])].sort((a, b) => a.name.localeCompare(b.name));
  const sortedAttributes = [...(product.attributes || [])].sort((a, b) =>
    a.attrKey.localeCompare(b.attrKey),
  );
  const packageSpec = formatPackageSpec(product.packageSize, product.unitOfMeasure);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <StoreHeader
        rootCategories={rootCategories}
        selectedCategoryId={product.categoryId ?? undefined}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-12">
        {/* Breadcrumb Trail */}
        <nav className="flex flex-wrap items-center gap-2 text-xs text-[#6E6259]">
          <Link href="/" className="hover:text-[#3E2723] transition-colors">
            Home
          </Link>
          <span>/</span>
          {product.categoryId && product.categoryName ? (
            <>
              <Link
                href={`/?category=${product.categoryId}`}
                className="hover:text-[#3E2723] transition-colors"
              >
                {product.categoryName}
              </Link>
              <span>/</span>
            </>
          ) : null}
          <span className="text-[#1F1916] font-medium truncate">{product.name}</span>
        </nav>

        {/* 2-Column Editorial Product Detail Layout */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Left Column (7 cols): Warm Gallery + Specifications */}
          <div className="lg:col-span-7 space-y-6">
            <ProductGallery
              productId={product.id}
              productName={product.name}
              imageUrls={product.imageUrls || []}
              primaryTag={sortedTags[0]?.name ?? null}
              packageSpec={packageSpec}
            />

            <div className="rounded-3xl border border-[#EAE3DB] bg-white p-6 space-y-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-[#8B5E3C]">
                  Technical Overview
                </p>
                <h2 className="font-serif text-xl font-medium text-[#1F1916]">Specifications</h2>
              </div>

              {sortedAttributes.length > 0 ? (
                <div className="divide-y divide-[#F3EFEA] text-xs">
                  {sortedAttributes.map((attribute) => (
                    <div key={attribute.id} className="flex py-3 gap-4">
                      <span className="w-2/5 font-medium text-[#6E6259]">{attribute.attrKey}</span>
                      <span className="w-3/5 text-[#1F1916] font-medium">
                        {attribute.attrValue}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#6E6259]">No specifications listed for this SKU.</p>
              )}
            </div>
          </div>

          {/* Right Column (5 cols): Sticky Pricing & Purchase Box */}
          <div className="lg:col-span-5">
            <div
              className="lg:sticky lg:top-28 rounded-3xl border border-[#EAE3DB]
                bg-white p-6 sm:p-7 space-y-6 shadow-[0_12px_40px_rgba(62,39,35,0.04)]"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="text-[11px] font-semibold uppercase tracking-widest
                      text-[#8B5E3C]"
                  >
                    {product.brandName || "eSupermarket Selection"}
                  </span>
                  {product.groupName && (
                    <Link
                      href={`/?group=${product.groupId}`}
                      className="rounded-full bg-[#F5F1EC] px-3 py-1
                        text-[10px] font-medium text-[#5C4033] hover:underline"
                    >
                      {product.groupName}
                    </Link>
                  )}
                </div>

                <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#1F1916]">
                  {product.name}
                </h1>
                <p className="text-xs text-[#6E6259]">SKU: {product.sku}</p>
              </div>

              <div className="rounded-2xl bg-[#FAF8F5] border border-[#EAE3DB] p-5 space-y-3">
                <p className="text-3xl font-semibold text-[#3E2723] tracking-tight">
                  {formatVndCurrency(product.price)}
                </p>
                <div
                  className="space-y-1.5 pt-3 border-t border-[#EAE3DB]
                    text-xs text-[#6E6259]"
                >
                  {product.categoryName && <p>Category: {product.categoryName}</p>}
                  {packageSpec && <p>Specification Size: {packageSpec}</p>}
                  {product.barcode && <p>Barcode: {product.barcode}</p>}
                  {product.supplierName && <p>Authorized Supplier: {product.supplierName}</p>}
                </div>
              </div>

              {sortedTags.length > 0 && (
                <div className="space-y-2">
                  <p
                    className="text-[11px] font-semibold uppercase tracking-widest
                      text-[#6E6259]"
                  >
                    Promotional Highlights
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {sortedTags.map((tag) => (
                      <Link
                        key={tag.id}
                        href={`/?tag=${tag.id}`}
                        className="rounded-full bg-[#F5F1EC] border border-[#EAE3DB]
                          px-3 py-1 text-[11px] font-medium text-[#5C4033]
                          hover:border-[#8B5E3C] transition-colors"
                      >
                        {tag.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <AddToCartControls product={product} />

              <div
                className="border-t border-[#EAE3DB] pt-4 text-xs text-[#6E6259]
                  space-y-1.5 leading-relaxed"
              >
                <p>• Complimentary 2-hour metropolitan delivery</p>
                <p>• 30-day doorstep return &amp; exchange guarantee</p>
                <p>• Official manufacturer warranty coverage</p>
              </div>
            </div>
          </div>
        </section>

        {/* Related Products Grid */}
        {relatedProducts.length > 0 && (
          <section className="space-y-6 pt-4 border-t border-[#EAE3DB]">
            <div className="flex items-end justify-between gap-2">
              <div className="space-y-1">
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.14em]
                    text-[#8B5E3C]"
                >
                  From the Same Category
                </p>
                <h2 className="font-serif text-2xl font-medium text-[#1F1916]">
                  Related Essentials
                </h2>
              </div>
              {product.categoryId && (
                <Link
                  href={`/?category=${product.categoryId}`}
                  className="text-xs font-medium text-[#8B5E3C] hover:underline"
                >
                  View All →
                </Link>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
              {relatedProducts.map((related) => (
                <ProductCard key={related.id} product={related} />
              ))}
            </div>
          </section>
        )}
      </main>

      <StoreFooter />
    </div>
  );
}
