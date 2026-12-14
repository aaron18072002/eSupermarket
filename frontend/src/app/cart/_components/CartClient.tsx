"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { deleteAuthTokens, readAuthToken, readAuthUserProfile } from "@/services/authService";
import {
  calculateCartSummary,
  CART_UPDATED_EVENT,
  deleteAllCartItems,
  deleteCartItem,
  readCartItems,
  updateCartItemQuantity,
} from "@/services/cartService";
import { createOrder, readOrdersByUserId } from "@/services/orderService";
import { UserResponse } from "@/types/auth";
import { CartItem } from "@/types/cart";
import { OrderResponse, PaymentMethod } from "@/types/dashboard";
import { DEFAULT_PRODUCT_IMAGE, formatDateTimeLabel, formatVndCurrency } from "@/utils/formatters";

export const CartClient = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserResponse | null>(null);

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");
  const [notes, setNotes] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<OrderResponse | null>(null);
  const [orderHistory, setOrderHistory] = useState<OrderResponse[]>([]);

  const loadOrderHistory = useCallback(async (userId: string, token: string) => {
    const response = await readOrdersByUserId(userId, token);
    if (response.status === 200 && response.data) {
      setOrderHistory(response.data);
    }
  }, []);

  useEffect(() => {
    setCartItems(readCartItems());
    const token = readAuthToken();
    const profile = readAuthUserProfile();

    if (token && profile) {
      setAuthToken(token);
      setUserProfile(profile);
      setCustomerName(profile.fullName || "");
      setCustomerEmail(profile.email || "");
      setCustomerPhone(profile.phone || "");
      setShippingAddress(profile.address || "");
      void loadOrderHistory(profile.id, token);
    }

    const syncCart = () => {
      setCartItems(readCartItems());
    };
    window.addEventListener(CART_UPDATED_EVENT, syncCart);
    return () => window.removeEventListener(CART_UPDATED_EVENT, syncCart);
  }, [loadOrderHistory]);

  const { totalUnits, subtotalAmount } = calculateCartSummary(cartItems);

  const handleQuantityChange = (productId: string, nextQuantity: number) => {
    setCartItems(updateCartItemQuantity(productId, nextQuantity));
  };

  const handleRemoveItem = (productId: string) => {
    setCartItems(deleteCartItem(productId));
  };

  const handleClearCart = () => {
    setCartItems(deleteAllCartItems());
  };

  const handlePlaceOrder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCheckoutError(null);

    if (!authToken || !userProfile) {
      setCheckoutError("Please sign in before placing an order.");
      return;
    }

    if (cartItems.length === 0) {
      setCheckoutError("Your cart is empty.");
      return;
    }

    if (!customerName.trim() || !customerPhone.trim() || !shippingAddress.trim()) {
      setCheckoutError("Please fill in full name, phone number, and shipping address.");
      return;
    }

    setIsSubmitting(true);
    const response = await createOrder(
      {
        userId: userProfile.id,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim() || null,
        customerPhone: customerPhone.trim(),
        shippingAddress: shippingAddress.trim(),
        paymentMethod,
        notes: notes.trim() || null,
        items: cartItems.map((item) => ({
          productId: item.productId,
          productName: item.name,
          productSku: item.sku,
          productImageUrl: item.imageUrl || DEFAULT_PRODUCT_IMAGE,
          unitPrice: item.price,
          quantity: item.quantity,
        })),
      },
      authToken,
    );
    setIsSubmitting(false);

    if ((response.status === 201 || response.status === 200) && response.data) {
      setPlacedOrder(response.data);
      setCartItems(deleteAllCartItems());
      setNotes("");
      void loadOrderHistory(userProfile.id, authToken);
      return;
    }

    if (response.status === 401) {
      deleteAuthTokens();
      setAuthToken(null);
      setUserProfile(null);
      setCheckoutError("Your session expired. Please sign in again to place your order.");
      return;
    }

    setCheckoutError(response.message || "Unable to place order right now.");
  };

  return (
    <div className="space-y-10">
      <div
        className="flex flex-wrap items-end justify-between gap-4 border-b border-[#EAE3DB]
          pb-5"
      >
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8B5E3C]">
            Shopping Bag &amp; Checkout
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#1F1916]">
            Your Order Selection ({totalUnits})
          </h1>
        </div>
        <Link
          href="/"
          className="text-xs font-medium text-[#8B5E3C] hover:text-[#3E2723] underline
            underline-offset-4"
        >
          ← Continue Shopping
        </Link>
      </div>

      {/* Order Confirmation Banner */}
      {placedOrder && (
        <section
          className="rounded-3xl bg-[#ECFDF3] border border-[#ABEFC6] p-6 sm:p-8
            space-y-4 text-[#067647]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest">
                Order Confirmed • {placedOrder.status}
              </p>
              <h2 className="font-serif text-2xl font-medium text-[#1F1916]">
                Thank you! Order {placedOrder.orderCode} has been created.
              </h2>
            </div>
            <span
              className="rounded-full bg-white border border-[#ABEFC6] px-4 py-1.5
                text-sm font-semibold text-[#3E2723]"
            >
              {formatVndCurrency(placedOrder.totalAmount)}
            </span>
          </div>
          <p className="text-xs leading-relaxed">
            Payment Method: {placedOrder.paymentMethod} • Deliver to: {placedOrder.shippingAddress}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href="/"
              className="rounded-full bg-[#3E2723] hover:bg-[#5C4033] px-5 py-2
                text-xs font-medium text-white transition-colors"
            >
              Browse More Products
            </Link>
          </div>
        </section>
      )}

      {/* Main 2-Column Cart + Checkout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Cart Items */}
        <div className="lg:col-span-7 space-y-5">
          {cartItems.length === 0 ? (
            <div
              className="rounded-3xl border border-dashed border-[#D8CFC4]
                bg-[#FAF8F5] p-12 text-center space-y-4"
            >
              <p className="font-serif text-xl text-[#1F1916]">Your shopping bag is empty.</p>
              <p className="text-xs text-[#6E6259] max-w-md mx-auto">
                Explore curated home appliances and electronics from the storefront and add items to
                test checkout and order tracking.
              </p>
              <Link
                href="/"
                className="inline-block rounded-full bg-[#3E2723] hover:bg-[#5C4033]
                  px-6 py-2.5 text-xs font-medium text-white transition-colors"
              >
                Explore Products
              </Link>
            </div>
          ) : (
            <div className="rounded-3xl border border-[#EAE3DB] bg-white p-6 space-y-4">
              <div
                className="flex items-center justify-between gap-2 border-b border-[#EAE3DB]
                  pb-3"
              >
                <h2 className="font-serif text-lg font-medium text-[#1F1916]">
                  Bag Items ({cartItems.length} SKUs)
                </h2>
                <button
                  type="button"
                  onClick={() => handleClearCart()}
                  className="text-xs font-medium text-[#B42318] hover:underline"
                >
                  Clear All
                </button>
              </div>

              <div className="divide-y divide-[#F3EFEA]">
                {cartItems.map((item) => (
                  <div
                    key={item.productId}
                    className="py-4 flex flex-col sm:flex-row sm:items-center
                      justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <Link
                        href={`/products/${item.productId}`}
                        className="relative w-20 h-20 rounded-2xl bg-[#FAF8F5]
                          border border-[#EAE3DB] shrink-0 overflow-hidden"
                      >
                        <Image
                          src={item.imageUrl || DEFAULT_PRODUCT_IMAGE}
                          alt={item.name}
                          fill
                          sizes="80px"
                          className="object-contain p-2"
                        />
                      </Link>
                      <div className="min-w-0 space-y-1">
                        <p
                          className="text-[10px] font-semibold uppercase tracking-widest
                            text-[#8B5E3C]"
                        >
                          {item.brandName || "eSupermarket"} • {item.sku}
                        </p>
                        <Link
                          href={`/products/${item.productId}`}
                          className="block text-sm font-medium text-[#1F1916]
                            hover:text-[#5C4033] line-clamp-2"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-[#6E6259]">
                          Unit Price: {formatVndCurrency(item.price)}
                          {item.packageSpec ? ` • ${item.packageSpec}` : ""}
                        </p>
                      </div>
                    </div>

                    <div
                      className="flex sm:flex-col items-center sm:items-end justify-between
                        gap-2"
                    >
                      <p className="text-sm font-semibold text-[#3E2723] whitespace-nowrap">
                        {formatVndCurrency(item.price * item.quantity)}
                      </p>
                      <div className="flex items-center gap-2">
                        <div
                          className="inline-flex items-center rounded-full border border-[#D8CFC4]
                            bg-[#FAF8F5] p-0.5"
                        >
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${item.name}`}
                            onClick={() => handleQuantityChange(item.productId, item.quantity - 1)}
                            className="w-7 h-7 rounded-full text-xs font-medium text-[#3E2723]
                              hover:bg-white transition-colors"
                          >
                            −
                          </button>
                          <span className="w-8 text-center text-xs font-semibold text-[#1F1916]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${item.name}`}
                            onClick={() => handleQuantityChange(item.productId, item.quantity + 1)}
                            className="w-7 h-7 rounded-full text-xs font-medium text-[#3E2723]
                              hover:bg-white transition-colors"
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.productId)}
                          className="text-[11px] text-[#6E6259] hover:text-[#B42318] px-1"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Customer Recent Order History */}
          {userProfile && orderHistory.length > 0 && (
            <div className="rounded-3xl border border-[#EAE3DB] bg-white p-6 space-y-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-[#8B5E3C]">
                  Order History • {userProfile.fullName}
                </p>
                <h2 className="font-serif text-lg font-medium text-[#1F1916]">
                  Your Recent Orders ({orderHistory.length})
                </h2>
              </div>

              <div className="divide-y divide-[#F3EFEA] text-xs">
                {orderHistory.slice(0, 5).map((order) => (
                  <div
                    key={order.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-semibold text-[#3E2723]">{order.orderCode}</p>
                      <p className="text-[11px] text-[#6E6259]">
                        {formatDateTimeLabel(order.createdAt)} • {order.items.length} item(s)
                      </p>
                    </div>
                    <div className="text-right space-y-1">
                      <span
                        className="inline-block rounded-full bg-[#F5F1EC] border border-[#EAE3DB]
                          px-2.5 py-0.5 text-[10px] font-semibold text-[#5C4033]"
                      >
                        {order.status}
                      </span>
                      <p className="font-semibold text-[#1F1916]">
                        {formatVndCurrency(order.totalAmount)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Order Summary & Checkout Form */}
        <div className="lg:col-span-5">
          <div
            className="lg:sticky lg:top-28 rounded-3xl border border-[#EAE3DB]
              bg-[#FAF8F5] p-6 sm:p-7 space-y-5"
          >
            <h2 className="font-serif text-xl font-medium text-[#1F1916]">Order Summary</h2>

            <div className="space-y-2 text-xs border-b border-[#EAE3DB] pb-4">
              <div className="flex justify-between text-[#6E6259]">
                <span>Items ({totalUnits})</span>
                <span className="font-medium text-[#1F1916]">
                  {formatVndCurrency(subtotalAmount)}
                </span>
              </div>
              <div className="flex justify-between text-[#6E6259]">
                <span>Same-Day Delivery</span>
                <span className="font-medium text-[#067647]">Complimentary</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#3E2723] pt-2">
                <span>Total</span>
                <span>{formatVndCurrency(subtotalAmount)}</span>
              </div>
            </div>

            {!userProfile ? (
              <div
                className="rounded-2xl bg-white border border-[#EAE3DB] p-5 space-y-3
                  text-center"
              >
                <p className="text-xs font-medium text-[#1F1916]">Sign in required to checkout</p>
                <p className="text-[11px] text-[#6E6259] leading-relaxed">
                  API Gateway protects /api/v1/orders with Bearer JWT authentication. Sign in with
                  your customer account to submit orders to Order Service.
                </p>
                <Link
                  href="/login?redirect=/cart"
                  className="inline-block rounded-full bg-[#3E2723] hover:bg-[#5C4033]
                    px-6 py-2.5 text-xs font-medium text-white transition-colors"
                >
                  Sign In to Checkout
                </Link>
              </div>
            ) : (
              <form onSubmit={(e) => handlePlaceOrder(e)} className="space-y-3.5">
                {checkoutError && (
                  <div
                    className="rounded-xl border border-red-200 bg-[#FEF3F2]
                      p-3 text-xs text-[#B42318] font-medium"
                  >
                    {checkoutError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-[#5C4033] mb-1">
                    Recipient Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs bg-white border border-[#E5DDD3]
                      rounded-xl text-[#1F1916] focus:outline-none focus:border-[#5C4033]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#5C4033] mb-1">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs bg-white border border-[#E5DDD3]
                        rounded-xl text-[#1F1916] focus:outline-none focus:border-[#5C4033]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5C4033] mb-1">Email</label>
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs bg-white border border-[#E5DDD3]
                        rounded-xl text-[#1F1916] focus:outline-none focus:border-[#5C4033]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5C4033] mb-1">
                    Shipping Address
                  </label>
                  <input
                    type="text"
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs bg-white border border-[#E5DDD3]
                      rounded-xl text-[#1F1916] focus:outline-none focus:border-[#5C4033]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5C4033] mb-1">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(["COD", "CASH"] as const).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`py-2 px-3 rounded-xl border text-xs font-medium
                          transition-colors ${
                            paymentMethod === method
                              ? "bg-[#3E2723] border-[#3E2723] text-white"
                              : "bg-white border-[#E5DDD3] text-[#5C4033] hover:border-[#8B5E3C]"
                          }`}
                      >
                        {method === "COD" ? "Cash on Delivery" : "In-Store Cash"}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5C4033] mb-1">
                    Delivery Notes (Optional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Preferred delivery window or instructions..."
                    className="w-full px-3.5 py-2 text-xs bg-white border border-[#E5DDD3]
                      rounded-xl text-[#1F1916] focus:outline-none focus:border-[#5C4033]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || cartItems.length === 0}
                  className="w-full rounded-full bg-[#3E2723] hover:bg-[#5C4033]
                    disabled:bg-[#C4B8AD] py-3 text-xs font-medium tracking-wide
                    text-white transition-colors"
                >
                  {isSubmitting
                    ? "Placing Order..."
                    : `Place Order • ${formatVndCurrency(subtotalAmount)}`}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
