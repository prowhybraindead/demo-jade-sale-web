"use client";

import Image from "next/image";
import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/hooks/useCart";
import CartDrawer from "@/components/storefront/CartDrawer";

interface NavbarProps {
  activeItem?: "jade" | "bracelets" | "fengshui";
}

export default function Navbar({ activeItem }: NavbarProps) {
  const { cart, removeItem, updateQuantity } = useCart();
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <>
      <nav className="sticky top-0 w-full z-40 bg-white/80 backdrop-blur-xl shadow-sm px-12 py-4 flex justify-between items-center max-w-[1920px] mx-auto">
        <Link
          href="/"
          className="flex items-center gap-3 text-2xl font-bold tracking-tighter text-emerald-900"
          style={{ fontFamily: "var(--font-headline)" }}
        >
          <Image
            src="/jade-logo.svg"
            alt="The Jade Narrative logo"
            width={40}
            height={40}
            priority
            className="h-10 w-10 rounded-full shadow-sm shadow-emerald-900/15"
          />
          <span className="hidden sm:inline">Jade Narrative</span>
        </Link>

        <div className="hidden md:flex items-center gap-10 text-sm tracking-widest uppercase font-label">
          <Link
            href="/"
            className={`transition-all duration-300 pb-1 ${
              activeItem === "jade"
                ? "text-emerald-700 border-b border-emerald-700"
                : "text-stone-600 hover:text-emerald-800"
            }`}
          >
            Ngọc Cẩm Thạch
          </Link>
          <Link
            href="/products"
            className={`transition-all duration-300 pb-1 ${
              activeItem === "bracelets"
                ? "text-emerald-700 border-b border-emerald-700"
                : "text-stone-600 hover:text-emerald-800"
            }`}
          >
            Vòng Tay Theo Mệnh
          </Link>
          <Link
            href="/products?category=vat-pham-phong-thuy"
            className={`transition-all duration-300 pb-1 ${
              activeItem === "fengshui"
                ? "text-emerald-700 border-b border-emerald-700"
                : "text-stone-600 hover:text-emerald-800"
            }`}
          >
            Vật Phẩm Phong Thủy
          </Link>
        </div>

        <div className="flex items-center gap-6 text-emerald-800">
          <Link href="/account" className="hover:opacity-80 transition-opacity">
            <span className="material-symbols-outlined">person</span>
          </Link>

          {/* Cart icon — opens drawer */}
          <button
            onClick={() => setCartOpen(true)}
            className="hover:opacity-80 transition-opacity relative"
            aria-label="Mở giỏ hàng"
          >
            <span className="material-symbols-outlined">shopping_bag</span>
            {cart.item_count > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#e0a935] text-[#5b4000] text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {cart.item_count > 9 ? "9+" : cart.item_count}
              </span>
            )}
          </button>
        </div>
      </nav>

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onRemoveItem={removeItem}
        onUpdateQuantity={updateQuantity}
      />
    </>
  );
}
