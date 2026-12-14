import { UserResponse } from "@/types/auth";
import { ProductResponse } from "@/types/catalog";
import {
  InventoryDashboardSummaryResponse,
  OrderDashboardSummaryResponse,
  UserDashboardSummaryResponse,
} from "@/types/dashboard";
import { formatVndCurrency } from "@/utils/formatters";

export interface DashboardKpiGridProps {
  orderSummary: OrderDashboardSummaryResponse | null;
  inventorySummary: InventoryDashboardSummaryResponse | null;
  userSummary: UserDashboardSummaryResponse | null;
  products: ProductResponse[];
  groupCount: number;
  tagCount: number;
  users: UserResponse[];
}

export const DashboardKpiGrid = ({
  orderSummary,
  inventorySummary,
  userSummary,
  products,
  groupCount,
  tagCount,
  users,
}: DashboardKpiGridProps) => {
  const adminCount =
    userSummary?.adminCount ??
    users.filter((user) => user.roles.some((role) => role.toUpperCase() === "ROLE_ADMIN")).length;
  const totalUsersCount = userSummary?.totalUsers ?? users.length;

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {/* Revenue Card */}
      <article className="rounded-2xl bg-white border border-[#EAE3DB] p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span
            className="text-[11px] font-semibold uppercase tracking-widest
              text-[#8B5E3C]"
          >
            Total Revenue
          </span>
          <span
            className="rounded-full bg-[#F5F1EC] px-2.5 py-0.5
              text-[10px] font-medium text-[#5C4033]"
          >
            VND
          </span>
        </div>
        <p className="text-2xl font-semibold text-[#3E2723] tracking-tight">
          {orderSummary ? formatVndCurrency(orderSummary.totalRevenue) : "—"}
        </p>
        <p className="text-xs text-[#6E6259]">Paid, processing &amp; delivered orders</p>
      </article>

      {/* Order Volume Card */}
      <article className="rounded-2xl bg-white border border-[#EAE3DB] p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span
            className="text-[11px] font-semibold uppercase tracking-widest
              text-[#8B5E3C]"
          >
            Orders Pipeline
          </span>
          <span
            className="rounded-full bg-[#F5F1EC] px-2.5 py-0.5
              text-[10px] font-medium text-[#5C4033]"
          >
            Order Service
          </span>
        </div>
        <p className="text-2xl font-semibold text-[#1F1916] tracking-tight">
          {orderSummary ? orderSummary.totalOrders : "—"}
        </p>
        {orderSummary ? (
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            <span className="rounded-full bg-[#ECFDF3] px-2.5 py-0.5 text-[#067647] font-medium">
              {orderSummary.paidOrders} Paid
            </span>
            <span className="rounded-full bg-[#F5F1EC] px-2.5 py-0.5 text-[#5C4033] font-medium">
              {orderSummary.processingOrders} Processing
            </span>
            <span className="rounded-full bg-[#F5F1EC] px-2.5 py-0.5 text-[#5C4033] font-medium">
              {orderSummary.shippedOrders} Shipped
            </span>
            <span className="rounded-full bg-[#ECFDF3] px-2.5 py-0.5 text-[#067647] font-medium">
              {orderSummary.deliveredOrders} Delivered
            </span>
            <span className="rounded-full bg-[#FFFAEB] px-2.5 py-0.5 text-[#B54708] font-medium">
              {orderSummary.pendingOrders} Pending
            </span>
            <span className="rounded-full bg-[#FEF3F2] px-2.5 py-0.5 text-[#B42318] font-medium">
              {orderSummary.cancelledOrders} Cancelled
            </span>
          </div>
        ) : (
          <p className="text-xs text-[#6E6259]">Order metrics unavailable</p>
        )}
      </article>

      {/* Inventory Health Card */}
      <article className="rounded-2xl bg-white border border-[#EAE3DB] p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span
            className="text-[11px] font-semibold uppercase tracking-widest
              text-[#8B5E3C]"
          >
            Warehouse Stock
          </span>
          <span
            className="rounded-full bg-[#F5F1EC] px-2.5 py-0.5
              text-[10px] font-medium text-[#5C4033]"
          >
            Inventory
          </span>
        </div>
        <p className="text-2xl font-semibold text-[#1F1916] tracking-tight">
          {inventorySummary ? inventorySummary.totalTrackedItems : "—"}
        </p>
        {inventorySummary ? (
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            <span className="rounded-full bg-[#ECFDF3] px-2.5 py-0.5 text-[#067647] font-medium">
              {inventorySummary.inStockCount} In Stock
            </span>
            <span className="rounded-full bg-[#FFFAEB] px-2.5 py-0.5 text-[#B54708] font-medium">
              {inventorySummary.lowStockCount} Low
            </span>
            <span className="rounded-full bg-[#FEF3F2] px-2.5 py-0.5 text-[#B42318] font-medium">
              {inventorySummary.outOfStockCount} Out
            </span>
          </div>
        ) : (
          <p className="text-xs text-[#6E6259]">Stock metrics unavailable</p>
        )}
      </article>

      {/* Catalog & Accounts Card */}
      <article className="rounded-2xl bg-white border border-[#EAE3DB] p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span
            className="text-[11px] font-semibold uppercase tracking-widest
              text-[#8B5E3C]"
          >
            Catalog &amp; Users
          </span>
          <span
            className="rounded-full bg-[#F5F1EC] px-2.5 py-0.5
              text-[10px] font-medium text-[#5C4033]"
          >
            Master Data
          </span>
        </div>
        <p className="text-2xl font-semibold text-[#1F1916] tracking-tight">
          {products.length} SKUs
        </p>
        <div className="flex flex-wrap gap-1.5 text-[11px] text-[#5C4033]">
          <span className="rounded-full bg-[#F5F1EC] px-2.5 py-0.5 font-medium">
            {groupCount} Groups
          </span>
          <span className="rounded-full bg-[#F5F1EC] px-2.5 py-0.5 font-medium">
            {tagCount} Tags
          </span>
          <span className="rounded-full bg-[#F5F1EC] px-2.5 py-0.5 font-medium">
            {totalUsersCount} Users ({adminCount} Admin)
          </span>
        </div>
      </article>
    </section>
  );
};
