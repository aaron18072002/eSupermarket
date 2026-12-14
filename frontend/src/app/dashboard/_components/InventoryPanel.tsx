"use client";

import { useMemo, useState } from "react";
import { createInventoryRecord, updateInventoryStock } from "@/services/dashboardService";
import { ProductResponse } from "@/types/catalog";
import { InventoryResponse, StockStatus } from "@/types/dashboard";
import { formatDateTimeLabel } from "@/utils/formatters";

export interface InventoryPanelProps {
  inventories: InventoryResponse[];
  lowStockAlerts: InventoryResponse[];
  catalogProducts: ProductResponse[];
  authToken: string;
  errorMessage: string | null;
  showWarehouseTable?: boolean;
  onOpenFullInventory?: () => void;
  onInventoryUpdated: () => void;
}

const stockFilterOptions: Array<"ALL" | StockStatus> = [
  "ALL",
  "IN_STOCK",
  "LOW_STOCK",
  "OUT_OF_STOCK",
];

const resolveStockBadgeStyle = (status: StockStatus): string => {
  if (status === "OUT_OF_STOCK") {
    return "bg-[#FEF3F2] text-[#B42318] border-[#FECDCA]";
  }
  if (status === "LOW_STOCK") {
    return "bg-[#FFFAEB] text-[#B54708] border-[#FEDF89]";
  }
  return "bg-[#ECFDF3] text-[#067647] border-[#ABEFC6]";
};

export const InventoryPanel = ({
  inventories,
  lowStockAlerts,
  catalogProducts,
  authToken,
  errorMessage,
  showWarehouseTable = true,
  onOpenFullInventory,
  onInventoryUpdated,
}: InventoryPanelProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | StockStatus>("ALL");
  const [editingItem, setEditingItem] = useState<InventoryResponse | null>(null);
  const [quantityAvailable, setQuantityAvailable] = useState("");
  const [quantityReserved, setQuantityReserved] = useState("");
  const [safetyStockLevel, setSafetyStockLevel] = useState("");
  const [warehouseLocation, setWarehouseLocation] = useState("");

  const [isCreating, setIsCreating] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [newWarehouseLocation, setNewWarehouseLocation] = useState("Main Warehouse - HCM");
  const [newQuantityAvailable, setNewQuantityAvailable] = useState("25");
  const [newSafetyStockLevel, setNewSafetyStockLevel] = useState("10");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const untrackedProducts = useMemo(() => {
    const trackedProductIds = new Set(inventories.map((item) => item.productId));
    return catalogProducts.filter((product) => !trackedProductIds.has(product.id));
  }, [inventories, catalogProducts]);

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredInventories = useMemo(() => {
    return inventories.filter((item) => {
      if (statusFilter !== "ALL" && item.stockStatus !== statusFilter) {
        return false;
      }
      if (normalizedSearch.length === 0) {
        return true;
      }
      return (
        item.productSku.toLowerCase().includes(normalizedSearch) ||
        item.productName.toLowerCase().includes(normalizedSearch) ||
        (item.warehouseLocation || "").toLowerCase().includes(normalizedSearch)
      );
    });
  }, [inventories, statusFilter, normalizedSearch]);

  const openEditModal = (item: InventoryResponse) => {
    setActionError(null);
    setEditingItem(item);
    setQuantityAvailable(String(item.quantityAvailable));
    setQuantityReserved(String(item.quantityReserved));
    setSafetyStockLevel(String(item.safetyStockLevel));
    setWarehouseLocation(item.warehouseLocation || "");
  };

  const openCreateModal = () => {
    setActionError(null);
    setSelectedProductId(untrackedProducts[0]?.id || "");
    setNewWarehouseLocation("Main Warehouse - HCM");
    setNewQuantityAvailable("25");
    setNewSafetyStockLevel("10");
    setIsCreating(true);
  };

  const handleSaveStock = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingItem) {
      return;
    }

    const availableNum = Number(quantityAvailable);
    const reservedNum = Number(quantityReserved);
    const safetyNum = Number(safetyStockLevel);

    if (
      Number.isNaN(availableNum) ||
      availableNum < 0 ||
      Number.isNaN(reservedNum) ||
      reservedNum < 0 ||
      Number.isNaN(safetyNum) ||
      safetyNum < 0
    ) {
      setActionError("Stock quantities and safety level must be zero or positive numbers.");
      return;
    }

    setIsSubmitting(true);
    setActionError(null);

    const response = await updateInventoryStock(
      editingItem.id,
      {
        quantityAvailable: Math.floor(availableNum),
        quantityReserved: Math.floor(reservedNum),
        safetyStockLevel: Math.floor(safetyNum),
        warehouseLocation: warehouseLocation.trim(),
      },
      authToken,
    );

    setIsSubmitting(false);

    if (response.status === 200) {
      setEditingItem(null);
      onInventoryUpdated();
    } else {
      setActionError(response.message || "Unable to update stock level.");
    }
  };

  const handleCreateInventory = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const product = untrackedProducts.find((item) => item.id === selectedProductId);
    if (!product) {
      setActionError("Please select a catalog product.");
      return;
    }

    const availableNum = Number(newQuantityAvailable);
    const safetyNum = Number(newSafetyStockLevel);
    if (
      Number.isNaN(availableNum) ||
      availableNum < 0 ||
      Number.isNaN(safetyNum) ||
      safetyNum < 0
    ) {
      setActionError("Quantity and safety stock level must be zero or positive numbers.");
      return;
    }

    setIsSubmitting(true);
    setActionError(null);

    const response = await createInventoryRecord(
      {
        productId: product.id,
        productSku: product.sku,
        productName: product.name,
        warehouseLocation: newWarehouseLocation.trim(),
        quantityAvailable: Math.floor(availableNum),
        safetyStockLevel: Math.floor(safetyNum),
      },
      authToken,
    );

    setIsSubmitting(false);

    if (response.status === 201 || response.status === 200) {
      setIsCreating(false);
      onInventoryUpdated();
    } else {
      setActionError(response.message || "Unable to initialize inventory record.");
    }
  };

  return (
    <section className="space-y-6">
      {/* Low Stock Alerts Strip */}
      {lowStockAlerts.length > 0 && (
        <div className="rounded-3xl bg-[#FAF8F5] border border-[#EAE3DB] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#B54708]">
                Replenishment Attention
              </p>
              <h3 className="font-serif text-lg font-medium text-[#1F1916]">
                Low &amp; Out-of-Stock Alerts ({lowStockAlerts.length})
              </h3>
            </div>
            {!showWarehouseTable && onOpenFullInventory && (
              <button
                type="button"
                onClick={() => onOpenFullInventory()}
                className="rounded-full border border-[#D8CFC4] bg-white px-4 py-1.5
                  text-xs font-medium text-[#3E2723] hover:border-[#3E2723] transition-colors"
              >
                Open Full Warehouse
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {lowStockAlerts.slice(0, 6).map((alertItem) => (
              <div
                key={alertItem.id}
                className="rounded-2xl bg-white border border-[#EAE3DB] p-4
                  flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8B5E3C]">
                    {alertItem.productSku}
                  </p>
                  <p className="text-xs font-medium text-[#1F1916] truncate">
                    {alertItem.productName}
                  </p>
                  <p className="text-[11px] text-[#6E6259]">
                    Available: {alertItem.quantityAvailable} / Safety: {alertItem.safetyStockLevel}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openEditModal(alertItem)}
                  className="shrink-0 rounded-full bg-[#3E2723] hover:bg-[#5C4033]
                    px-3 py-1.5 text-[11px] font-medium text-white transition-colors"
                >
                  Restock
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Warehouse Inventory Table */}
      {showWarehouseTable && (
        <div className="rounded-3xl bg-white border border-[#EAE3DB] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#8B5E3C]">
                Inventory Service (:8084)
              </p>
              <h2 className="font-serif text-xl font-medium text-[#1F1916]">
                Warehouse Stock Control
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search SKU, product, warehouse..."
                className="w-full sm:w-64 px-4 py-2 rounded-full bg-[#FAF8F5]
                border border-[#E5DDD3] text-xs text-[#1F1916] placeholder-[#94877C]
                focus:outline-none focus:bg-white focus:border-[#5C4033]"
              />
              {untrackedProducts.length > 0 && (
                <button
                  type="button"
                  onClick={() => openCreateModal()}
                  className="rounded-full bg-[#3E2723] hover:bg-[#5C4033] px-4 py-2
                  text-xs font-medium text-white transition-colors"
                >
                  + Register Stock ({untrackedProducts.length})
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {stockFilterOptions.map((statusOption) => (
              <button
                key={statusOption}
                type="button"
                onClick={() => setStatusFilter(statusOption)}
                className={`px-3 py-1 rounded-full text-[11px] font-medium border
                transition-colors ${
                  statusFilter === statusOption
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

          {!errorMessage && filteredInventories.length === 0 && (
            <div
              className="rounded-2xl border border-dashed border-[#D8CFC4]
              bg-[#FAF8F5] p-10 text-center text-xs text-[#6E6259]"
            >
              No inventory records found for this filter.
            </div>
          )}

          {filteredInventories.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr
                    className="border-b border-[#EAE3DB] text-[10px] uppercase
                    tracking-wider text-[#6E6259]"
                  >
                    <th className="py-3 pr-4 font-semibold">SKU &amp; Product</th>
                    <th className="py-3 pr-4 font-semibold">Warehouse</th>
                    <th className="py-3 pr-4 font-semibold">Available</th>
                    <th className="py-3 pr-4 font-semibold">Reserved</th>
                    <th className="py-3 pr-4 font-semibold">Safety</th>
                    <th className="py-3 pr-4 font-semibold">Status</th>
                    <th className="py-3 pr-4 font-semibold">Updated</th>
                    <th className="py-3 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3EFEA]">
                  {filteredInventories.map((item) => (
                    <tr key={item.id} className="hover:bg-[#FAF8F5]/70 transition-colors">
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-[#8B5E3C] text-[11px]">
                          {item.productSku}
                        </p>
                        <p className="font-medium text-[#1F1916]">{item.productName}</p>
                      </td>
                      <td className="py-3.5 pr-4 text-[#5C4033]">
                        {item.warehouseLocation || "Unassigned"}
                      </td>
                      <td className="py-3.5 pr-4 font-semibold text-[#3E2723]">
                        {item.quantityAvailable}
                      </td>
                      <td className="py-3.5 pr-4 text-[#6E6259]">{item.quantityReserved}</td>
                      <td className="py-3.5 pr-4 text-[#6E6259]">{item.safetyStockLevel}</td>
                      <td className="py-3.5 pr-4">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5
                          text-[10px] font-semibold ${resolveStockBadgeStyle(item.stockStatus)}`}
                        >
                          {item.stockStatus}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4 text-[#6E6259] whitespace-nowrap">
                        {formatDateTimeLabel(item.updatedAt)}
                      </td>
                      <td className="py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="rounded-full border border-[#D8CFC4] bg-white px-3 py-1
                          text-[11px] font-medium text-[#3E2723]
                          hover:bg-[#3E2723] hover:text-white transition-colors"
                        >
                          Adjust Stock
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Adjust Stock Modal */}
      {editingItem && (
        <div
          className="fixed inset-0 z-50 bg-[#1F1916]/50 backdrop-blur-[2px]
            flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditingItem(null)}
        >
          <div
            className="bg-white rounded-3xl border border-[#EAE3DB] max-w-md w-full p-6
              space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-[#8B5E3C]">
                  Update Stock • {editingItem.productSku}
                </p>
                <h3 className="font-serif text-lg font-medium text-[#1F1916]">
                  {editingItem.productName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="w-8 h-8 rounded-full bg-[#FAF8F5] border border-[#EAE3DB]
                  text-[#3E2723]"
              >
                ×
              </button>
            </div>

            {actionError && (
              <div
                className="p-3 rounded-xl bg-[#FEF3F2] border border-red-200
                  text-xs text-[#B42318]"
              >
                {actionError}
              </div>
            )}

            <form onSubmit={(e) => handleSaveStock(e)} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[#5C4033] mb-1">
                  Warehouse Location
                </label>
                <input
                  type="text"
                  value={warehouseLocation}
                  onChange={(e) => setWarehouseLocation(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-[#FAF8F5] border border-[#E5DDD3]
                    rounded-xl text-[#1F1916] focus:outline-none focus:bg-white
                    focus:border-[#5C4033]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#5C4033] mb-1">Available</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={quantityAvailable}
                    onChange={(e) => setQuantityAvailable(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#E5DDD3]
                      rounded-xl text-[#1F1916] focus:outline-none focus:bg-white
                      focus:border-[#5C4033]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C4033] mb-1">Reserved</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={quantityReserved}
                    onChange={(e) => setQuantityReserved(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#E5DDD3]
                      rounded-xl text-[#1F1916] focus:outline-none focus:bg-white
                      focus:border-[#5C4033]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C4033] mb-1">Safety</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={safetyStockLevel}
                    onChange={(e) => setSafetyStockLevel(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#E5DDD3]
                      rounded-xl text-[#1F1916] focus:outline-none focus:bg-white
                      focus:border-[#5C4033]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 rounded-full border border-[#D8CFC4] text-xs
                    font-medium text-[#5C4033]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-full bg-[#3E2723] hover:bg-[#5C4033]
                    disabled:bg-[#C4B8AD] text-xs font-medium text-white transition-colors"
                >
                  {isSubmitting ? "Saving..." : "Save Stock"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Initialize New Inventory Record Modal */}
      {isCreating && (
        <div
          className="fixed inset-0 z-50 bg-[#1F1916]/50 backdrop-blur-[2px]
            flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setIsCreating(false)}
        >
          <div
            className="bg-white rounded-3xl border border-[#EAE3DB] max-w-md w-full p-6
              space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-[#8B5E3C]">
                  New Inventory Record
                </p>
                <h3 className="font-serif text-lg font-medium text-[#1F1916]">
                  Register Product Stock
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="w-8 h-8 rounded-full bg-[#FAF8F5] border border-[#EAE3DB]
                  text-[#3E2723]"
              >
                ×
              </button>
            </div>

            {actionError && (
              <div
                className="p-3 rounded-xl bg-[#FEF3F2] border border-red-200
                  text-xs text-[#B42318]"
              >
                {actionError}
              </div>
            )}

            <form onSubmit={(e) => handleCreateInventory(e)} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[#5C4033] mb-1">
                  Catalog Product
                </label>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-[#FAF8F5] border border-[#E5DDD3]
                    rounded-xl text-[#1F1916] focus:outline-none focus:bg-white
                    focus:border-[#5C4033]"
                >
                  {untrackedProducts.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.sku} — {product.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C4033] mb-1">
                  Warehouse Location
                </label>
                <input
                  type="text"
                  value={newWarehouseLocation}
                  onChange={(e) => setNewWarehouseLocation(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-[#FAF8F5] border border-[#E5DDD3]
                    rounded-xl text-[#1F1916] focus:outline-none focus:bg-white
                    focus:border-[#5C4033]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#5C4033] mb-1">
                    Initial Quantity
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={newQuantityAvailable}
                    onChange={(e) => setNewQuantityAvailable(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#E5DDD3]
                      rounded-xl text-[#1F1916] focus:outline-none focus:bg-white
                      focus:border-[#5C4033]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C4033] mb-1">
                    Safety Threshold
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={newSafetyStockLevel}
                    onChange={(e) => setNewSafetyStockLevel(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#E5DDD3]
                      rounded-xl text-[#1F1916] focus:outline-none focus:bg-white
                      focus:border-[#5C4033]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-4 py-2 rounded-full border border-[#D8CFC4] text-xs
                    font-medium text-[#5C4033]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-full bg-[#3E2723] hover:bg-[#5C4033]
                    disabled:bg-[#C4B8AD] text-xs font-medium text-white transition-colors"
                >
                  {isSubmitting ? "Creating..." : "Register Stock"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
