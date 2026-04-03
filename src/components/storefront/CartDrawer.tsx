"use client";

import Link from "next/link";
import type { Cart } from "@/types";
import { formatPrice } from "@/lib/utils";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: Cart;
  onRemoveItem: (product_id: string, size?: string) => void;
  onUpdateQuantity: (
    product_id: string,
    size: string | undefined,
    quantity: number
  ) => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  onRemoveItem,
  onUpdateQuantity,
}: CartDrawerProps) {
  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-50 transition-opacity duration-300 ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      {/* Drawer panel */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-[420px] bg-white z-50 shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-outline-variant/20 flex-shrink-0">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary">
              shopping_bag
            </span>
            <h2
              className="text-lg font-bold"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              Giỏ hàng
            </h2>
            {cart.item_count > 0 && (
              <span className="bg-primary text-on-primary text-[10px] font-bold px-2 py-0.5 rounded-sm">
                {cart.item_count}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="material-symbols-outlined text-outline hover:text-on-surface transition-colors"
            aria-label="Đóng giỏ hàng"
          >
            close
          </button>
        </div>

        {/* Items list */}
        <div className="flex-1 overflow-y-auto px-8 py-6 space-y-3">
          {cart.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center pb-16">
              <span className="material-symbols-outlined text-6xl mb-4 text-outline opacity-20">
                shopping_bag
              </span>
              <p className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-8">
                Giỏ hàng đang trống
              </p>
              <Link
                href="/products"
                onClick={onClose}
                className="px-8 py-3 bg-primary text-on-primary font-label font-bold text-xs tracking-widest uppercase hover:opacity-90 transition-opacity"
              >
                Khám phá sản phẩm
              </Link>
            </div>
          ) : (
            cart.items.map((item, idx) => (
              <div
                key={`${item.product_id}-${item.size}-${idx}`}
                className="flex gap-4 bg-surface-container-lowest p-4 group"
              >
                {/* Image */}
                <div className="w-20 h-20 bg-surface-container flex-shrink-0 overflow-hidden">
                  {item.product_image ? (
                    <img
                      src={item.product_image}
                      alt={item.product_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="material-symbols-outlined text-outline opacity-30">
                        image
                      </span>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p
                    className="font-bold text-sm leading-tight line-clamp-2"
                    style={{ fontFamily: "var(--font-headline)" }}
                  >
                    {item.product_name}
                  </p>
                  {item.size && (
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      Size: {item.size}
                    </p>
                  )}
                  <p className="text-sm font-bold text-primary mt-1">
                    {formatPrice(item.price * item.quantity)}
                  </p>

                  {/* Quantity controls */}
                  <div className="flex items-center gap-3 mt-2">
                    <button
                      onClick={() =>
                        onUpdateQuantity(
                          item.product_id,
                          item.size,
                          item.quantity - 1
                        )
                      }
                      className="w-6 h-6 flex items-center justify-center border border-outline-variant/40 hover:border-primary hover:text-primary transition-colors text-outline"
                      aria-label="Giảm"
                    >
                      <span className="material-symbols-outlined text-sm">
                        remove
                      </span>
                    </button>
                    <span className="text-sm font-medium w-5 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        onUpdateQuantity(
                          item.product_id,
                          item.size,
                          item.quantity + 1
                        )
                      }
                      className="w-6 h-6 flex items-center justify-center border border-outline-variant/40 hover:border-primary hover:text-primary transition-colors text-outline"
                      aria-label="Tăng"
                    >
                      <span className="material-symbols-outlined text-sm">
                        add
                      </span>
                    </button>
                  </div>
                </div>

                {/* Remove button */}
                <button
                  onClick={() => onRemoveItem(item.product_id, item.size)}
                  className="material-symbols-outlined text-sm text-outline hover:text-error transition-colors self-start mt-0.5 opacity-0 group-hover:opacity-100"
                  aria-label="Xóa sản phẩm"
                >
                  delete
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer — only when cart has items */}
        {cart.items.length > 0 && (
          <div className="border-t border-outline-variant/20 px-8 py-6 space-y-4 flex-shrink-0 bg-white">
            <div className="flex justify-between items-center">
              <span className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">
                Tạm tính ({cart.item_count} sản phẩm)
              </span>
              <span
                className="font-bold text-xl text-primary"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                {formatPrice(cart.total)}
              </span>
            </div>
            <p className="text-[10px] text-on-surface-variant text-right -mt-2">
              Chưa bao gồm phí vận chuyển
            </p>
            <Link
              href="/checkout"
              onClick={onClose}
              className="block w-full text-center signature-gradient text-on-primary font-label font-bold py-4 tracking-widest uppercase text-sm hover:opacity-90 transition-opacity"
            >
              Tiến hành thanh toán
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
