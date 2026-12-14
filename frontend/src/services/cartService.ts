import { CartItem } from "@/types/cart";
import { ProductResponse } from "@/types/catalog";
import { formatPackageSpec, resolveProductImage } from "@/utils/formatters";

const CART_STORAGE_KEY = "esupermarket_cart";
export const CART_UPDATED_EVENT = "esupermarket:cart-updated";

const notifyCartUpdated = (): void => {
  if (typeof window === "undefined") {
    return;
  }
  window.dispatchEvent(new Event(CART_UPDATED_EVENT));
};

const writeCartItems = (items: CartItem[]): CartItem[] => {
  if (typeof window === "undefined") {
    return items;
  }
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  notifyCartUpdated();
  return items;
};

/**
 * Reads persisted cart items from browser localStorage.
 */
export const readCartItems = (): CartItem[] => {
  if (typeof window === "undefined") {
    return [];
  }
  const storedValue = localStorage.getItem(CART_STORAGE_KEY);
  if (!storedValue) {
    return [];
  }
  try {
    const parsed = JSON.parse(storedValue) as unknown;
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
};

/**
 * Adds a catalog product to the cart or increments its quantity if already present.
 */
export const createCartItem = (product: ProductResponse, quantity: number = 1): CartItem[] => {
  const safeQuantity = Math.max(1, Math.floor(quantity));
  const currentItems = readCartItems();
  const existingIndex = currentItems.findIndex((item) => item.productId === product.id);

  if (existingIndex >= 0) {
    const nextItems = currentItems.map((item, idx) =>
      idx === existingIndex ? { ...item, quantity: item.quantity + safeQuantity } : item,
    );
    return writeCartItems(nextItems);
  }

  const nextItem: CartItem = {
    productId: product.id,
    sku: product.sku,
    name: product.name,
    brandName: product.brandName,
    packageSpec: formatPackageSpec(product.packageSize, product.unitOfMeasure),
    imageUrl: resolveProductImage(product.imageUrls),
    price: product.price,
    quantity: safeQuantity,
  };

  return writeCartItems([...currentItems, nextItem]);
};

/**
 * Updates the quantity of an existing cart line item (removes item if quantity <= 0).
 */
export const updateCartItemQuantity = (productId: string, quantity: number): CartItem[] => {
  const safeQuantity = Math.floor(quantity);
  const currentItems = readCartItems();
  if (safeQuantity <= 0) {
    return writeCartItems(currentItems.filter((item) => item.productId !== productId));
  }
  const nextItems = currentItems.map((item) =>
    item.productId === productId ? { ...item, quantity: safeQuantity } : item,
  );
  return writeCartItems(nextItems);
};

/**
 * Removes a single product from the shopping cart.
 */
export const deleteCartItem = (productId: string): CartItem[] => {
  const currentItems = readCartItems();
  return writeCartItems(currentItems.filter((item) => item.productId !== productId));
};

/**
 * Clears all items from the shopping cart.
 */
export const deleteAllCartItems = (): CartItem[] => {
  if (typeof window === "undefined") {
    return [];
  }
  localStorage.removeItem(CART_STORAGE_KEY);
  notifyCartUpdated();
  return [];
};

/**
 * Computes total item quantity and subtotal amount in VND for the current cart.
 */
export const calculateCartSummary = (
  items: CartItem[],
): { totalUnits: number; subtotalAmount: number } => {
  return items.reduce(
    (acc, item) => ({
      totalUnits: acc.totalUnits + item.quantity,
      subtotalAmount: acc.subtotalAmount + item.price * item.quantity,
    }),
    { totalUnits: 0, subtotalAmount: 0 },
  );
};
