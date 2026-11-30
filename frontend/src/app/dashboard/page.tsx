import type { Metadata } from "next";
import {
  readBrands,
  readCategories,
  readProductGroups,
  readProducts,
  readSuppliers,
  readTags,
} from "@/services/catalogService";
import { AdminDashboardClient } from "./_components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard | eSupermarket",
  description:
    "Role-protected administrative control center for orders, inventory, catalog, and users.",
};

export default async function DashboardPage() {
  const [
    productsResponse,
    categoriesResponse,
    brandsResponse,
    suppliersResponse,
    groupsResponse,
    tagsResponse,
  ] = await Promise.all([
    readProducts(),
    readCategories(),
    readBrands(),
    readSuppliers(),
    readProductGroups(),
    readTags(),
  ]);

  const initialCatalogError =
    productsResponse.status !== 200 || !productsResponse.data ? productsResponse.message : null;

  return (
    <AdminDashboardClient
      initialProducts={productsResponse.data ?? []}
      initialCategories={categoriesResponse.data ?? []}
      initialBrands={brandsResponse.data ?? []}
      initialSuppliers={suppliersResponse.data ?? []}
      initialGroups={groupsResponse.data ?? []}
      initialTags={tagsResponse.data ?? []}
      initialCatalogError={initialCatalogError}
    />
  );
}
