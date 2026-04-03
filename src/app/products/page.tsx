"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

type FengShuiElement = "Moc" | "Hoa" | "Tho" | "Kim" | "Thuy";
type ColorKey = "Xanh Lục" | "Đỏ" | "Trắng" | "Tím";

interface ProductItem {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  element: FengShuiElement;
  color: ColorKey;
  image: string;
  slug: string;
}

const ALL_PRODUCTS: ProductItem[] = [
  {
    id: "1",
    name: "Vòng Ngọc Cẩm Thạch - Mệnh Mộc",
    subtitle: "Ngọc Cẩm Thạch Loại A",
    price: 12500000,
    element: "Moc",
    color: "Xanh Lục",
    slug: "vong-ngoc-cam-thach-menh-moc",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCbLEehBNiVcMc7py_DoQz7bgwRPzhqRkr_eCTEtB6qRgYgfUgleTcnnuEhwgtZAvkDSmUrZGFKstF1cQIJmM2muwt85H35LcYjo2j3ywmKPPKUA5gbdMyeaI1CVU4YaRC_BGGyAZK4Tx006MiUFjvHOETs-NYdCfwFJT6cV1QNYDIzRTXjmiTxKDjM1PKGaDsI9-4EHkW3lK6BSoaiIgM5Wjt4y80dOYOCBb2CgAjhSD-NEWgcaD1R0htkJnXWg5WpdgUUvdKh0Bc",
  },
  {
    id: "2",
    name: "Vòng Mã Não Đỏ - Mệnh Hỏa",
    subtitle: "Đá Mã Não Đỏ Cao Cấp",
    price: 8800000,
    element: "Hoa",
    color: "Đỏ",
    slug: "vong-ma-nao-do-menh-hoa",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuC9LvfqzEpsi-OBWmYw7aPOEZ3Dp0LIoEuQR_SofEvmOYrJ0UHm7ztLt6U5d128x8cw2MK1vMlJuJ9ikDQKIEHTIt7_ZMlhc0jOuqjjyf-FhU_M-MxyfOnVdB96FNGhjAqEZYKDBoadQNvYb6YQAqB4kB402LFdd-yxydBQmiELJoO6PkvsQtGCuKnlfvWOrcsie_dfLN_7S4ZhsdbN-VxsS7IPbbGj7qAiPBONBGgPzB3jmbdN4h0VDD7omki1YcRksGLijdtihcs",
  },
  {
    id: "3",
    name: "Bạch Ngọc Tuyết Sơn - Mệnh Kim",
    subtitle: "Bạch Ngọc Tự Nhiên",
    price: 15200000,
    element: "Kim",
    color: "Trắng",
    slug: "bach-ngoc-tuyet-son-menh-kim",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAzLT-e3cEiBOB4XU__WcN5d111NBzqlWBF9QAdmS8TT02fGRZql-BWb6z0jm8m_bP3F9wOR8CIKvzRFcwyYgo18-oQXdiaObF3k9x5hlaXbD6p5WC4PHq5XRrjjqj1jD9Hnr2c9YTUI75pYiowXxSTJC6_XRsNDlXyqafUBCGsmnEfr3ZPvx2tSGF0KYiY7n1PC0N4CSgprFndCzRGxDrCwkYcA4aFRS-WPtXBBPuGf-yWlUG1y1Mskz8fGysi3ZfrqC2st9AXupE",
  },
  {
    id: "4",
    name: "Vòng Đá Thiên Thanh - Mệnh Thủy",
    subtitle: "Đá Lapis Lazuli Tự Nhiên",
    price: 9500000,
    element: "Thuy",
    color: "Xanh Lục",
    slug: "vong-da-thien-thanh-menh-thuy",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuARY-blKqbBTL21DMiYShE9NWwEA6_GgrQeqOqwUaahLhXgomQ8C96QpAikVRb4b2v4Pnezmy4X3Q5HKVjNTl6B7-Axy8jldVt95ZxlDP-YyTNFtuJGREsnpTeUuO8M7icS2JX-cC8GoC2o_WRUR9z2QKEpGs-IUTINaKlc30smPEWB-VvNYCyCcJnu3aakvxgQ5NrhckQd4HhnJlkBPXJFhuLryV2ul5eQbgskkwwDeZe9SnNEOIXMtPVu9k5-li_85xYNR4i30Z0",
  },
  {
    id: "5",
    name: "Thạch Anh Tóc Vàng - Mệnh Thổ",
    subtitle: "Tinh Thể Tự Nhiên",
    price: 18000000,
    element: "Tho",
    color: "Xanh Lục",
    slug: "thach-anh-toc-vang-menh-tho",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBhxgI8Qk_1u2oQH0xtH63Ja4fzX62s2d4E7C201YgBpehMD53Kcvbk3DBrl3AQi7jwY-TdvvGRM8JNtNYKrdioThbk7kN4g38Xxr0ZbE_xnt4dopdIYOWKu6rqwBWQjy5H_X5AlwqOE5TZGFIIrjgj40j-r64eXc7TXRn6RzdcAl4NeodppQgNzmFWuJPCqG8_BvzGLIgAaw9LG3ga_6_wSv0St8c7V0XB7I47IKnt8ni2SjA2kA02YiYnZpZsqolpECqKeRSl-oU",
  },
  {
    id: "6",
    name: "Ngọc Tử La Lan - Bộ Sưu Tập Bình An",
    subtitle: "Ngọc Cẩm Thạch Tím",
    price: 22000000,
    element: "Hoa",
    color: "Tím",
    slug: "ngoc-tu-la-lan-binh-an",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCCY4Wyw36zJQHyLamQmn1LCemA8qTs6Xr2_iYq3MUWPa8aoRqAjLZpCey6LDPYGXGy5ZBi9GaNv2f6hSnUNIBuyocnNYxXAR8fQdYxAe92wMEdUc4u8jFyO-tZKykoZ3EGU4Bx2W_FD2Bziwn7uuFzrSPPs1zS0XILCMnYMhcmuTHNUEH5gPWTsdxA4iNdF5-fddMka8hIXSowOWp_Jiycf2adodSzV3ovnNQklKQi3m28vY37LS4kC9dnHS5_v8QgOkfb25NPyCY",
  },
];

const ELEMENT_LABELS: Record<FengShuiElement, string> = {
  Moc: "Mệnh Mộc",
  Hoa: "Mệnh Hỏa",
  Tho: "Mệnh Thổ",
  Kim: "Mệnh Kim",
  Thuy: "Mệnh Thủy",
};

const ELEMENT_COLORS: Record<FengShuiElement, string> = {
  Moc: "text-primary border-primary/10 bg-white/90",
  Hoa: "text-red-700 border-red-700/10 bg-white/90",
  Tho: "text-tertiary border-tertiary/10 bg-white/90",
  Kim: "text-secondary border-secondary/10 bg-white/90",
  Thuy: "text-blue-800 border-blue-800/10 bg-white/90",
};

const COLOR_SWATCHES: { label: ColorKey; hex: string }[] = [
  { label: "Xanh Lục", hex: "#006d36" },
  { label: "Đỏ", hex: "#ba1a1a" },
  { label: "Trắng", hex: "#ffffff" },
  { label: "Tím", hex: "#4a148c" },
];

function formatPrice(price: number) {
  return new Intl.NumberFormat("vi-VN").format(price) + "đ";
}

type SortOption = "popular" | "price_asc" | "price_desc" | "newest";

export default function ProductsPage() {
  const [selectedColors, setSelectedColors] = useState<ColorKey[]>([]);
  const [selectedElements, setSelectedElements] = useState<FengShuiElement[]>([]);
  const [maxPrice, setMaxPrice] = useState(50000000);
  const [sort, setSort] = useState<SortOption>("popular");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 6;

  const toggleColor = (c: ColorKey) =>
    setSelectedColors((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );

  const toggleElement = (e: FengShuiElement) =>
    setSelectedElements((prev) =>
      prev.includes(e) ? prev.filter((x) => x !== e) : [...prev, e]
    );

  const filtered = useMemo(() => {
    let list = ALL_PRODUCTS.filter((p) => {
      if (selectedColors.length > 0 && !selectedColors.includes(p.color as ColorKey))
        return false;
      if (selectedElements.length > 0 && !selectedElements.includes(p.element))
        return false;
      if (p.price > maxPrice) return false;
      return true;
    });

    if (sort === "price_asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price_desc") list = [...list].sort((a, b) => b.price - a.price);

    return list;
  }, [selectedColors, selectedElements, maxPrice, sort]);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  const applyFilters = () => setPage(1);

  return (
    <>
      <Navbar activeItem="bracelets" />

      <main className="max-w-[1920px] mx-auto flex flex-col md:flex-row px-6 md:px-12 py-12 gap-12">
        {/* Sidebar Filters */}
        <aside className="w-full md:w-72 flex-shrink-0 space-y-12">
          <div className="space-y-8 sticky top-24">
            <h2
              className="text-lg uppercase tracking-widest text-on-surface-variant border-b border-outline-variant pb-2"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              Bộ Lọc
            </h2>

            {/* Color Filter */}
            <section>
              <h3
                className="text-sm uppercase tracking-widest text-on-surface-variant mb-6"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                Màu Sắc
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {COLOR_SWATCHES.map(({ label, hex }) => (
                  <label
                    key={label}
                    className="flex items-center space-x-3 cursor-pointer group"
                    onClick={() => toggleColor(label)}
                  >
                    <div
                      className="w-4 h-4 rounded-full border border-outline-variant transition-transform group-hover:scale-110"
                      style={{ backgroundColor: hex }}
                    />
                    <span
                      className={`text-sm font-medium transition-colors ${
                        selectedColors.includes(label)
                          ? "text-primary"
                          : "text-on-surface-variant group-hover:text-primary"
                      }`}
                    >
                      {label}
                    </span>
                  </label>
                ))}
              </div>
            </section>

            {/* Element Filter */}
            <section>
              <h3
                className="text-sm uppercase tracking-widest text-on-surface-variant mb-6"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                Ngũ Hành
              </h3>
              <div className="space-y-4">
                {(Object.keys(ELEMENT_LABELS) as FengShuiElement[]).map((el) => (
                  <label
                    key={el}
                    className="flex items-center justify-between group cursor-pointer"
                    onClick={() => toggleElement(el)}
                  >
                    <span
                      className={`text-sm font-medium transition-colors ${
                        selectedElements.includes(el)
                          ? "text-primary"
                          : "text-on-surface-variant group-hover:text-primary"
                      }`}
                    >
                      {ELEMENT_LABELS[el]}
                    </span>
                    <div
                      className={`w-4 h-4 border rounded-sm flex items-center justify-center transition-colors ${
                        selectedElements.includes(el)
                          ? "border-primary bg-primary"
                          : "border-outline-variant group-hover:border-primary"
                      }`}
                    >
                      {selectedElements.includes(el) && (
                        <span className="material-symbols-outlined text-white text-xs">
                          check
                        </span>
                      )}
                    </div>
                  </label>
                ))}
              </div>
            </section>

            {/* Price Filter */}
            <section>
              <h3
                className="text-sm uppercase tracking-widest text-on-surface-variant mb-6"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                Tầm Giá
              </h3>
              <div className="space-y-4">
                <input
                  className="w-full h-1 bg-surface-variant rounded-lg appearance-none cursor-pointer accent-primary"
                  max={50000000}
                  min={1000000}
                  step={500000}
                  type="range"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                />
                <div className="flex justify-between text-xs font-label text-outline uppercase tracking-wider">
                  <span>1.000.000đ</span>
                  <span className="text-primary font-bold">{formatPrice(maxPrice)}</span>
                </div>
              </div>
            </section>

            <button
              onClick={applyFilters}
              className="w-full py-4 bg-primary text-white text-xs uppercase tracking-[0.2em] font-label hover:opacity-90 transition-opacity duration-300"
            >
              Áp Dụng Bộ Lọc
            </button>
          </div>
        </aside>

        {/* Main Product Grid */}
        <div className="flex-1 p-0 md:p-8">
          <header className="mb-16">
            <h1
              className="text-5xl md:text-6xl text-on-primary-fixed-variant mb-6 leading-tight"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              Vòng Tay Theo Mệnh
            </h1>
            <p className="max-w-2xl text-on-surface-variant leading-relaxed">
              Khám phá bộ sưu tập vòng tay phong thủy được chế tác tinh xảo từ ngọc
              cẩm thạch và đá quý tự nhiên. Mỗi tác phẩm là một sự kết hợp hoàn mỹ
              giữa nghệ thuật trang sức và năng lượng ngũ hành, mang lại bình an, may
              mắn và tài lộc cho chủ nhân.
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between mt-12 gap-6">
              <span className="text-xs font-label uppercase tracking-widest text-outline">
                Hiển thị {paginated.length} trên {filtered.length} sản phẩm
              </span>
              <div className="flex items-center space-x-4">
                <span className="text-xs font-label uppercase tracking-widest text-outline">
                  Sắp xếp theo:
                </span>
                <select
                  className="bg-transparent border-none text-xs font-label uppercase tracking-widest text-on-surface focus:ring-0 cursor-pointer outline-none"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortOption)}
                >
                  <option value="popular">Phổ Biến Nhất</option>
                  <option value="price_asc">Giá: Thấp đến Cao</option>
                  <option value="price_desc">Giá: Cao đến Thấp</option>
                  <option value="newest">Mới Nhất</option>
                </select>
              </div>
            </div>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
            {paginated.map((product) => (
              <article key={product.id} className="group relative space-y-4">
                <Link href={`/products/${product.slug}`}>
                  <div className="aspect-[4/5] overflow-hidden bg-surface-container-low relative">
                    <img
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      src={product.image}
                      alt={product.name}
                    />
                    <div className="absolute top-4 left-4">
                      <span
                        className={`px-3 py-1 backdrop-blur text-[10px] font-label uppercase tracking-widest border ${ELEMENT_COLORS[product.element]}`}
                      >
                        {ELEMENT_LABELS[product.element]}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <h3
                      className="text-lg text-on-surface group-hover:text-primary transition-colors"
                      style={{ fontFamily: "var(--font-headline)" }}
                    >
                      {product.name}
                    </h3>
                    <p className="text-sm font-label uppercase tracking-widest text-outline">
                      {product.subtitle}
                    </p>
                    <p
                      className="text-lg text-primary mt-4"
                      style={{ fontFamily: "var(--font-headline)" }}
                    >
                      {formatPrice(product.price)}
                    </p>
                  </div>
                </Link>
              </article>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-24 text-on-surface-variant">
              <span className="material-symbols-outlined text-6xl mb-4 block opacity-30">
                search_off
              </span>
              <p className="font-label text-sm uppercase tracking-widest">
                Không có sản phẩm phù hợp với bộ lọc của bạn.
              </p>
            </div>
          )}

          {/* Pagination */}
          <nav className="mt-24 flex items-center justify-center space-x-8 border-t border-stone-100 pt-12">
            <button
              className="flex items-center text-xs font-label uppercase tracking-[0.2em] text-outline hover:text-primary transition-colors disabled:opacity-30"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              <span className="material-symbols-outlined mr-2 text-base">arrow_back</span>
              Trước
            </button>

            <div className="flex items-center space-x-6 text-xs font-label uppercase tracking-widest">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`transition-colors ${
                    p === page
                      ? "text-primary font-bold"
                      : "text-outline hover:text-on-surface"
                  }`}
                >
                  {String(p).padStart(2, "0")}
                </button>
              ))}
            </div>

            <button
              className="flex items-center text-xs font-label uppercase tracking-[0.2em] text-on-surface hover:text-primary transition-colors disabled:opacity-30"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              Sau{" "}
              <span className="material-symbols-outlined ml-2 text-base">
                arrow_forward
              </span>
            </button>
          </nav>
        </div>
      </main>

      <Footer />
    </>
  );
}
