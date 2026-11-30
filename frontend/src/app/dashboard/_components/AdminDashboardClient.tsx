"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  deleteAuthTokens,
  readAuthToken,
  readAuthUserProfile,
  validateAdminProfile,
} from "@/services/authService";
import {
  readBrands,
  readCategories,
  readProductGroups,
  readProducts,
  readSuppliers,
  readTags,
} from "@/services/catalogService";
import {
  readAllInventories,
  readAllOrders,
  readAllUsers,
  readInventoryDashboardSummary,
  readOrderDashboardSummary,
} from "@/services/dashboardService";
import { UserResponse } from "@/types/auth";
import {
  BrandResponse,
  CategoryResponse,
  ProductGroupResponse,
  ProductResponse,
  SupplierResponse,
  TagResponse,
} from "@/types/catalog";
import {
  InventoryDashboardSummaryResponse,
  InventoryResponse,
  OrderDashboardSummaryResponse,
  OrderResponse,
} from "@/types/dashboard";
import { CatalogOverviewPanel } from "./CatalogOverviewPanel";
import { DashboardHeader } from "./DashboardHeader";
import { DashboardKpiGrid } from "./DashboardKpiGrid";
import { InventoryPanel } from "./InventoryPanel";
import { OrdersPanel } from "./OrdersPanel";
import { UsersPanel } from "./UsersPanel";

type DashboardTab = "overview" | "orders" | "inventory" | "catalog" | "users";
type SessionGate = "checking" | "unauthenticated" | "forbidden" | "authorized";

export interface AdminDashboardClientProps {
  initialProducts: ProductResponse[];
  initialCategories: CategoryResponse[];
  initialBrands: BrandResponse[];
  initialSuppliers: SupplierResponse[];
  initialGroups: ProductGroupResponse[];
  initialTags: TagResponse[];
  initialCatalogError: string | null;
}

const dashboardTabs: Array<{ id: DashboardTab; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "orders", label: "Orders" },
  { id: "inventory", label: "Inventory" },
  { id: "catalog", label: "Catalog" },
  { id: "users", label: "Users" },
];

export const AdminDashboardClient = ({
  initialProducts,
  initialCategories,
  initialBrands,
  initialSuppliers,
  initialGroups,
  initialTags,
  initialCatalogError,
}: AdminDashboardClientProps) => {
  const router = useRouter();

  const [sessionGate, setSessionGate] = useState<SessionGate>("checking");
  const [authToken, setAuthToken] = useState<string>("");
  const [userProfile, setUserProfile] = useState<UserResponse | null>(null);
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [isLoadingData, setIsLoadingData] = useState<boolean>(false);

  const [orderSummary, setOrderSummary] = useState<OrderDashboardSummaryResponse | null>(null);
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  const [inventorySummary, setInventorySummary] =
    useState<InventoryDashboardSummaryResponse | null>(null);
  const [inventories, setInventories] = useState<InventoryResponse[]>([]);
  const [inventoryError, setInventoryError] = useState<string | null>(null);

  const [users, setUsers] = useState<UserResponse[]>([]);
  const [usersError, setUsersError] = useState<string | null>(null);

  const [products, setProducts] = useState<ProductResponse[]>(initialProducts);
  const [categories, setCategories] = useState<CategoryResponse[]>(initialCategories);
  const [brands, setBrands] = useState<BrandResponse[]>(initialBrands);
  const [suppliers, setSuppliers] = useState<SupplierResponse[]>(initialSuppliers);
  const [productGroups, setProductGroups] = useState<ProductGroupResponse[]>(initialGroups);
  const [tags, setTags] = useState<TagResponse[]>(initialTags);
  const [catalogError, setCatalogError] = useState<string | null>(initialCatalogError);

  const loadAdminMetrics = useCallback(async (token: string) => {
    setIsLoadingData(true);

    const [
      orderSummaryRes,
      allOrdersRes,
      inventorySummaryRes,
      allInventoriesRes,
      allUsersRes,
      productsRes,
      categoriesRes,
      brandsRes,
      suppliersRes,
      groupsRes,
      tagsRes,
    ] = await Promise.all([
      readOrderDashboardSummary(token),
      readAllOrders(token),
      readInventoryDashboardSummary(token),
      readAllInventories(token),
      readAllUsers(token),
      readProducts(),
      readCategories(),
      readBrands(),
      readSuppliers(),
      readProductGroups(),
      readTags(),
    ]);

    const protectedStatuses = [
      orderSummaryRes.status,
      allOrdersRes.status,
      inventorySummaryRes.status,
      allInventoriesRes.status,
      allUsersRes.status,
    ];

    if (protectedStatuses.includes(401)) {
      deleteAuthTokens();
      setUserProfile(null);
      setAuthToken("");
      setSessionGate("unauthenticated");
      setIsLoadingData(false);
      return;
    }

    if (protectedStatuses.includes(403)) {
      setSessionGate("forbidden");
      setIsLoadingData(false);
      return;
    }

    if (orderSummaryRes.status === 200 && orderSummaryRes.data) {
      setOrderSummary(orderSummaryRes.data);
    } else {
      setOrderSummary(null);
    }

    if (allOrdersRes.status === 200 && allOrdersRes.data) {
      setOrders(allOrdersRes.data);
      setOrdersError(null);
    } else {
      setOrders(orderSummaryRes.data?.recentOrders ?? []);
      setOrdersError(
        orderSummaryRes.status === 200 ? null : allOrdersRes.message || orderSummaryRes.message,
      );
    }

    if (inventorySummaryRes.status === 200 && inventorySummaryRes.data) {
      setInventorySummary(inventorySummaryRes.data);
    } else {
      setInventorySummary(null);
    }

    if (allInventoriesRes.status === 200 && allInventoriesRes.data) {
      setInventories(allInventoriesRes.data);
      setInventoryError(null);
    } else {
      setInventories(inventorySummaryRes.data?.lowStockAlerts ?? []);
      setInventoryError(
        inventorySummaryRes.status === 200
          ? null
          : allInventoriesRes.message || inventorySummaryRes.message,
      );
    }

    if (allUsersRes.status === 200 && allUsersRes.data) {
      setUsers(allUsersRes.data);
      setUsersError(null);
    } else {
      setUsers([]);
      setUsersError(allUsersRes.message);
    }

    if (productsRes.status === 200 && productsRes.data) {
      setProducts(productsRes.data);
      setCatalogError(null);
    } else {
      setCatalogError(productsRes.message);
    }
    if (categoriesRes.status === 200 && categoriesRes.data) {
      setCategories(categoriesRes.data);
    }
    if (brandsRes.status === 200 && brandsRes.data) {
      setBrands(brandsRes.data);
    }
    if (suppliersRes.status === 200 && suppliersRes.data) {
      setSuppliers(suppliersRes.data);
    }
    if (groupsRes.status === 200 && groupsRes.data) {
      setProductGroups(groupsRes.data);
    }
    if (tagsRes.status === 200 && tagsRes.data) {
      setTags(tagsRes.data);
    }

    setIsLoadingData(false);
  }, []);

  useEffect(() => {
    const token = readAuthToken();
    const profile = readAuthUserProfile();

    if (!token || !profile) {
      setSessionGate("unauthenticated");
      return;
    }

    setUserProfile(profile);
    if (!validateAdminProfile(profile)) {
      setSessionGate("forbidden");
      return;
    }

    setAuthToken(token);
    setSessionGate("authorized");
    void loadAdminMetrics(token);
  }, [loadAdminMetrics]);

  const handleSignOut = () => {
    deleteAuthTokens();
    setUserProfile(null);
    setAuthToken("");
    setSessionGate("unauthenticated");
    router.push("/login?redirect=/dashboard");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <DashboardHeader
        userProfile={userProfile}
        isRefreshing={isLoadingData}
        onRefresh={() => {
          if (authToken) {
            void loadAdminMetrics(authToken);
          }
        }}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {sessionGate === "checking" && (
          <div className="rounded-3xl bg-white border border-[#EAE3DB] p-12 text-center space-y-2">
            <p className="font-serif text-lg text-[#1F1916]">Verifying administrator session...</p>
            <p className="text-xs text-[#6E6259]">Checking role claims and service health.</p>
          </div>
        )}

        {sessionGate === "unauthenticated" && (
          <div
            className="max-w-lg mx-auto my-8 rounded-3xl bg-white border border-[#EAE3DB]
              p-8 sm:p-10 text-center space-y-4 shadow-sm"
          >
            <span
              className="inline-block rounded-full bg-[#F5F1EC] px-3 py-1
                text-[10px] font-semibold uppercase tracking-widest text-[#8B5E3C]"
            >
              401 • Sign In Required
            </span>
            <h1 className="font-serif text-2xl font-medium text-[#1F1916]">Administrator Portal</h1>
            <p className="text-xs text-[#6E6259] leading-relaxed">
              Sign in with an administrator account carrying ROLE_ADMIN to view store revenue,
              manage warehouse stock, and inspect catalog operations.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href="/login?redirect=/dashboard"
                className="rounded-full bg-[#3E2723] hover:bg-[#5C4033] px-6 py-2.5
                  text-xs font-medium text-white transition-colors"
              >
                Sign In to Continue
              </Link>
              <Link
                href="/"
                className="rounded-full border border-[#D8CFC4] bg-white hover:border-[#3E2723]
                  px-6 py-2.5 text-xs font-medium text-[#3E2723] transition-colors"
              >
                Back to Storefront
              </Link>
            </div>
          </div>
        )}

        {sessionGate === "forbidden" && (
          <div
            className="max-w-lg mx-auto my-8 rounded-3xl bg-white border border-[#EAE3DB]
              p-8 sm:p-10 text-center space-y-4 shadow-sm"
          >
            <span
              className="inline-block rounded-full bg-[#FEF3F2] border border-[#FECDCA] px-3 py-1
                text-[10px] font-semibold uppercase tracking-widest text-[#B42318]"
            >
              403 • Access Denied
            </span>
            <h1 className="font-serif text-2xl font-medium text-[#1F1916]">
              Administrator Role Required
            </h1>
            <p className="text-xs text-[#6E6259] leading-relaxed">
              Your account ({userProfile?.email}) does not have ROLE_ADMIN privileges. Switch to an
              administrator account or return to the storefront.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href="/"
                className="rounded-full bg-[#3E2723] hover:bg-[#5C4033] px-6 py-2.5
                  text-xs font-medium text-white transition-colors"
              >
                Return to Storefront
              </Link>
              <Link
                href="/login?redirect=/dashboard"
                className="rounded-full border border-[#D8CFC4] bg-white hover:border-[#3E2723]
                  px-6 py-2.5 text-xs font-medium text-[#3E2723] transition-colors"
              >
                Switch Account
              </Link>
            </div>
          </div>
        )}

        {sessionGate === "authorized" && (
          <>
            {/* Dashboard Intro & Section Tabs */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8B5E3C]">
                  Operations Overview
                </p>
                <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#1F1916]">
                  Executive Store Dashboard
                </h1>
              </div>

              <div className="flex flex-wrap gap-2">
                {dashboardTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 rounded-full text-xs font-medium border
                      transition-colors ${
                        activeTab === tab.id
                          ? "bg-[#3E2723] border-[#3E2723] text-white"
                          : "bg-white border-[#EAE3DB] text-[#5C4033] hover:border-[#8B5E3C]"
                      }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <DashboardKpiGrid
              orderSummary={orderSummary}
              inventorySummary={inventorySummary}
              products={products}
              groupCount={productGroups.length}
              tagCount={tags.length}
              users={users}
            />

            {activeTab === "overview" && (
              <div className="space-y-6">
                <OrdersPanel
                  orders={orderSummary?.recentOrders ?? orders}
                  errorMessage={ordersError}
                  title="Recent Orders (Top 10)"
                />
                <InventoryPanel
                  inventories={inventories}
                  lowStockAlerts={inventorySummary?.lowStockAlerts ?? []}
                  catalogProducts={products}
                  authToken={authToken}
                  errorMessage={inventoryError}
                  onInventoryUpdated={() => {
                    if (authToken) {
                      void loadAdminMetrics(authToken);
                    }
                  }}
                />
              </div>
            )}

            {activeTab === "orders" && (
              <OrdersPanel orders={orders} errorMessage={ordersError} title="All Store Orders" />
            )}

            {activeTab === "inventory" && (
              <InventoryPanel
                inventories={inventories}
                lowStockAlerts={inventorySummary?.lowStockAlerts ?? []}
                catalogProducts={products}
                authToken={authToken}
                errorMessage={inventoryError}
                onInventoryUpdated={() => {
                  if (authToken) {
                    void loadAdminMetrics(authToken);
                  }
                }}
              />
            )}

            {activeTab === "catalog" && (
              <CatalogOverviewPanel
                products={products}
                categories={categories}
                brands={brands}
                suppliers={suppliers}
                productGroups={productGroups}
                tags={tags}
                errorMessage={catalogError}
              />
            )}

            {activeTab === "users" && <UsersPanel users={users} errorMessage={usersError} />}
          </>
        )}
      </main>
    </div>
  );
};
