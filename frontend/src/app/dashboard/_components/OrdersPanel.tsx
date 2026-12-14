"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { updateOrderStatus } from "@/services/dashboardService";
import { OrderResponse, OrderStatus } from "@/types/dashboard";
import { formatDateTimeLabel, formatVndCurrency } from "@/utils/formatters";

export interface OrdersServerPaginationConfig {
  page: number;
  totalPages: number;
  totalElements: number;
  isLoading: boolean;
  statusFilter: "ALL" | OrderStatus;
  searchQuery: string;
  onQueryChange: (page: number, status: "ALL" | OrderStatus, query: string) => void;
}

export interface OrdersPanelProps {
  orders: OrderResponse[];
  authToken: string;
  errorMessage: string | null;
  title?: string;
  onOrderUpdated: () => void;
  serverPagination?: OrdersServerPaginationConfig;
}

const orderStatusFilters: Array<"ALL" | OrderStatus> = [
  "ALL",
  "PROCESSING",
  "PAID",
  "PENDING_PAYMENT",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

const editableOrderStatuses: OrderStatus[] = [
  "PENDING_PAYMENT",
  "PROCESSING",
  "PAID",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

const resolveOrderBadgeStyle = (status: OrderStatus): string => {
  if (status === "PAID" || status === "DELIVERED") {
    return "bg-[#ECFDF3] text-[#067647] border-[#ABEFC6]";
  }
  if (status === "CANCELLED") {
    return "bg-[#FEF3F2] text-[#B42318] border-[#FECDCA]";
  }
  if (status === "PENDING_PAYMENT") {
    return "bg-[#FFFAEB] text-[#B54708] border-[#FEDF89]";
  }
  return "bg-[#F5F1EC] text-[#5C4033] border-[#EAE3DB]";
};

export const OrdersPanel = ({
  orders,
  authToken,
  errorMessage,
  title = "Order Management",
  onOrderUpdated,
  serverPagination,
}: OrdersPanelProps) => {
  const [localSearch, setLocalSearch] = useState(serverPagination?.searchQuery ?? "");
  const [localStatus, setLocalStatus] = useState<"ALL" | OrderStatus>("ALL");
  const [selectedOrder, setSelectedOrder] = useState<OrderResponse | null>(null);
  const [pendingStatus, setPendingStatus] = useState<OrderStatus>("PROCESSING");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [statusUpdateError, setStatusUpdateError] = useState<string | null>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const activeStatus = serverPagination ? serverPagination.statusFilter : localStatus;

  const filteredOrders = useMemo(() => {
    if (serverPagination) {
      return orders;
    }
    const normalizedSearch = localSearch.trim().toLowerCase();
    return orders.filter((order) => {
      if (localStatus !== "ALL" && order.status !== localStatus) {
        return false;
      }
      if (normalizedSearch.length === 0) {
        return true;
      }
      return (
        order.orderCode.toLowerCase().includes(normalizedSearch) ||
        order.customerName.toLowerCase().includes(normalizedSearch) ||
        (order.customerEmail || "").toLowerCase().includes(normalizedSearch) ||
        order.customerPhone.toLowerCase().includes(normalizedSearch)
      );
    });
  }, [orders, localSearch, localStatus, serverPagination]);

  const handleSearchInputChange = (nextValue: string) => {
    setLocalSearch(nextValue);
    if (!serverPagination) {
      return;
    }
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      serverPagination.onQueryChange(0, serverPagination.statusFilter, nextValue);
    }, 350);
  };

  const handleStatusPillClick = (nextStatus: "ALL" | OrderStatus) => {
    if (serverPagination) {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      serverPagination.onQueryChange(0, nextStatus, localSearch);
      return;
    }
    setLocalStatus(nextStatus);
  };

  const openOrderModal = (order: OrderResponse) => {
    setSelectedOrder(order);
    setPendingStatus(order.status);
    setStatusUpdateError(null);
  };

  const handleSaveOrderStatus = async () => {
    if (!selectedOrder || pendingStatus === selectedOrder.status) {
      return;
    }
    setIsUpdatingStatus(true);
    setStatusUpdateError(null);

    const response = await updateOrderStatus(
      selectedOrder.id,
      { status: pendingStatus },
      authToken,
    );

    setIsUpdatingStatus(false);

    if (response.status === 200 && response.data) {
      setSelectedOrder(response.data);
      setPendingStatus(response.data.status);
      onOrderUpdated();
    } else {
      setStatusUpdateError(response.message || "Unable to update order status.");
    }
  };

  return (
    <section className="rounded-3xl bg-white border border-[#EAE3DB] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#8B5E3C]">
            Order Service (:8083)
          </p>
          <h2 className="font-serif text-xl font-medium text-[#1F1916]">{title}</h2>
        </div>

        <input
          type="text"
          value={localSearch}
          onChange={(e) => handleSearchInputChange(e.target.value)}
          placeholder="Search order code, customer, phone..."
          className="w-full sm:w-72 px-4 py-2 rounded-full bg-[#FAF8F5]
            border border-[#E5DDD3] text-xs text-[#1F1916] placeholder-[#94877C]
            focus:outline-none focus:bg-white focus:border-[#5C4033]"
        />
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {orderStatusFilters.map((statusOption) => (
          <button
            key={statusOption}
            type="button"
            onClick={() => handleStatusPillClick(statusOption)}
            className={`px-3 py-1 rounded-full text-[11px] font-medium border
              transition-colors ${
                activeStatus === statusOption
                  ? "bg-[#3E2723] border-[#3E2723] text-white"
                  : "bg-[#FAF8F5] border-[#EAE3DB] text-[#5C4033] hover:border-[#8B5E3C]"
              }`}
          >
            {statusOption}
          </button>
        ))}
      </div>

      {errorMessage && (
        <div
          className="rounded-xl border border-red-200 bg-[#FEF3F2]
            p-4 text-xs text-[#B42318] font-medium"
        >
          {errorMessage}
        </div>
      )}

      {serverPagination?.isLoading && (
        <div className="text-xs text-[#8B5E3C] font-medium">Loading paged orders...</div>
      )}

      {!errorMessage && !serverPagination?.isLoading && filteredOrders.length === 0 && (
        <div
          className="rounded-2xl border border-dashed border-[#D8CFC4]
            bg-[#FAF8F5] p-10 text-center text-xs text-[#6E6259]"
        >
          No orders match the current filter.
        </div>
      )}

      {filteredOrders.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr
                className="border-b border-[#EAE3DB] text-[10px] uppercase
                  tracking-wider text-[#6E6259]"
              >
                <th className="py-3 pr-4 font-semibold">Order Code</th>
                <th className="py-3 pr-4 font-semibold">Customer</th>
                <th className="py-3 pr-4 font-semibold">Payment</th>
                <th className="py-3 pr-4 font-semibold">Status</th>
                <th className="py-3 pr-4 font-semibold">Total (VND)</th>
                <th className="py-3 pr-4 font-semibold">Created</th>
                <th className="py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EFEA]">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-[#FAF8F5]/70 transition-colors">
                  <td className="py-3.5 pr-4 font-semibold text-[#3E2723] whitespace-nowrap">
                    {order.orderCode}
                  </td>
                  <td className="py-3.5 pr-4">
                    <p className="font-medium text-[#1F1916]">{order.customerName}</p>
                    <p className="text-[11px] text-[#6E6259]">{order.customerPhone}</p>
                  </td>
                  <td className="py-3.5 pr-4">
                    <span
                      className="rounded-full bg-[#F5F1EC] px-2.5 py-0.5
                        text-[11px] font-medium text-[#5C4033]"
                    >
                      {order.paymentMethod}
                    </span>
                  </td>
                  <td className="py-3.5 pr-4">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5
                        text-[10px] font-semibold ${resolveOrderBadgeStyle(order.status)}`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3.5 pr-4 font-semibold text-[#3E2723] whitespace-nowrap">
                    {formatVndCurrency(order.totalAmount)}
                  </td>
                  <td className="py-3.5 pr-4 text-[#6E6259] whitespace-nowrap">
                    {formatDateTimeLabel(order.createdAt)}
                  </td>
                  <td className="py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => openOrderModal(order)}
                      className="rounded-full border border-[#D8CFC4] bg-white px-3 py-1
                        text-[11px] font-medium text-[#3E2723]
                        hover:bg-[#3E2723] hover:text-white transition-colors"
                    >
                      Inspect ({order.items.length})
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {serverPagination && serverPagination.totalPages > 0 && (
        <div
          className="flex flex-wrap items-center justify-between gap-3 pt-2
            border-t border-[#F3EFEA] text-xs text-[#6E6259]"
        >
          <span>
            Page {serverPagination.page + 1} of {serverPagination.totalPages} •{" "}
            {serverPagination.totalElements} orders
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={serverPagination.page <= 0 || serverPagination.isLoading}
              onClick={() =>
                serverPagination.onQueryChange(
                  serverPagination.page - 1,
                  serverPagination.statusFilter,
                  localSearch,
                )
              }
              className="px-3.5 py-1.5 rounded-full border border-[#D8CFC4] bg-white
                text-[#3E2723] font-medium disabled:opacity-40 hover:border-[#3E2723]"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={
                serverPagination.page + 1 >= serverPagination.totalPages ||
                serverPagination.isLoading
              }
              onClick={() =>
                serverPagination.onQueryChange(
                  serverPagination.page + 1,
                  serverPagination.statusFilter,
                  localSearch,
                )
              }
              className="px-3.5 py-1.5 rounded-full border border-[#D8CFC4] bg-white
                text-[#3E2723] font-medium disabled:opacity-40 hover:border-[#3E2723]"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-[#1F1916]/50 backdrop-blur-[2px]
            flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-white rounded-3xl border border-[#EAE3DB] max-w-2xl w-full
              max-h-[85vh] overflow-y-auto p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#EAE3DB] pb-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-[#8B5E3C]">
                  Order Details
                </p>
                <h3 className="font-serif text-xl font-medium text-[#1F1916]">
                  {selectedOrder.orderCode}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="w-8 h-8 rounded-full bg-[#FAF8F5] border border-[#EAE3DB]
                  text-[#3E2723] hover:bg-[#3E2723] hover:text-white transition-colors"
              >
                ×
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="rounded-2xl bg-[#FAF8F5] border border-[#EAE3DB] p-4 space-y-1.5">
                <p className="font-semibold text-[#1F1916]">Customer &amp; Delivery</p>
                <p className="text-[#5C4033]">{selectedOrder.customerName}</p>
                <p className="text-[#6E6259]">{selectedOrder.customerPhone}</p>
                {selectedOrder.customerEmail && (
                  <p className="text-[#6E6259]">{selectedOrder.customerEmail}</p>
                )}
                <p className="text-[#6E6259] pt-1">{selectedOrder.shippingAddress}</p>
              </div>
              <div className="rounded-2xl bg-[#FAF8F5] border border-[#EAE3DB] p-4 space-y-1.5">
                <p className="font-semibold text-[#1F1916]">Billing Summary</p>
                <p className="text-[#6E6259]">Status: {selectedOrder.status}</p>
                <p className="text-[#6E6259]">Payment: {selectedOrder.paymentMethod}</p>
                <p className="text-[#6E6259]">
                  Paid At: {formatDateTimeLabel(selectedOrder.paidAt)}
                </p>
                <p className="text-sm font-semibold text-[#3E2723] pt-1">
                  Total: {formatVndCurrency(selectedOrder.totalAmount)}
                </p>
              </div>
            </div>

            {/* Order Status Update Control */}
            <div className="rounded-2xl bg-[#FAF8F5] border border-[#EAE3DB] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8B5E3C]">
                    Update Fulfillment Status
                  </p>
                  <p className="text-[11px] text-[#6E6259]">
                    Transition order state and refresh dashboard metrics.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={pendingStatus}
                    onChange={(e) => setPendingStatus(e.target.value as OrderStatus)}
                    className="px-3 py-1.5 rounded-full bg-white border border-[#D8CFC4]
                      text-xs text-[#1F1916] focus:outline-none focus:border-[#5C4033]"
                  >
                    {editableOrderStatuses.map((statusItem) => (
                      <option key={statusItem} value={statusItem}>
                        {statusItem}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={isUpdatingStatus || pendingStatus === selectedOrder.status}
                    onClick={() => void handleSaveOrderStatus()}
                    className="px-4 py-1.5 rounded-full bg-[#3E2723] hover:bg-[#5C4033]
                      disabled:bg-[#C4B8AD] text-xs font-medium text-white transition-colors"
                  >
                    {isUpdatingStatus ? "Updating..." : "Save Status"}
                  </button>
                </div>
              </div>
              {statusUpdateError && (
                <p className="text-xs text-[#B42318] font-medium">{statusUpdateError}</p>
              )}
            </div>

            {selectedOrder.notes && (
              <div className="rounded-xl bg-[#FAF8F5] border border-[#EAE3DB] px-4 py-3 text-xs">
                <span className="font-semibold text-[#5C4033]">Notes: </span>
                <span className="text-[#6E6259]">{selectedOrder.notes}</span>
              </div>
            )}

            <div className="space-y-2">
              <h4 className="text-[11px] font-semibold uppercase tracking-widest text-[#6E6259]">
                Line Items ({selectedOrder.items.length})
              </h4>
              <div className="divide-y divide-[#F3EFEA] border border-[#EAE3DB] rounded-2xl px-4">
                {selectedOrder.items.map((item) => (
                  <div
                    key={item.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-medium text-[#1F1916]">{item.productName}</p>
                      <p className="text-[11px] text-[#8B5E3C]">SKU: {item.productSku}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[#6E6259]">
                        {item.quantity} × {formatVndCurrency(item.unitPrice)}
                      </p>
                      <p className="font-semibold text-[#3E2723]">
                        {formatVndCurrency(item.subtotal)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
