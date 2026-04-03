"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useCart } from "@/hooks/useCart";
import type { Cart } from "@/types";

const PRODUCT_DATA = {
  id: "1",
  name: "Vòng Tay Ngọc Cẩm Thạch Imperial Cao Cấp",
  subtitle: "Bộ Sưu Tập Di Sản Loại A",
  price: 30000000,
  description:
    "Một tuyệt tác từ thiên nhiên, khối ngọc Imperial này đại diện cho đỉnh cao của sự thuần khiết \"Loại A\". Trong truyền thống phương Đông, ngọc cẩm thạch có độ trong suốt này được tin rằng sẽ hài hòa năng lượng của người đeo, mang lại sự bình an và thịnh vượng. Mỗi viên đá đều được tuyển chọn kỹ lưỡng vì sắc xanh rực rỡ và kết cấu tinh xảo.",
  material: "Ngọc cẩm thạch Loại A",
  sizes: ["S", "M", "L"],
  images: [
    "https://lh3.googleusercontent.com/aida-public/AB6AXuDdPc7li-GkUZkPiC-GigpSVFQL12e4kuuIqsBLYDZYuyrGx27oEKCokoOWMoyHJIoOAxgmSCfqlLewvQH3NIETEOSWZ-rvWVEXsPvPZpvCk1pjRYidmlNtKmRCEXbIFwj8ooIiKTfN2DE4oRRZIoLLjITu_geOsg1yTcKbUPFgnoh396oT3eKuk9_nU44D_QbHkHzghGbfjCMHqcWv1E1LOKb6QbzDuw4Bqp2XD0WIQz0CRiGdRPz64JX3os0vRoziMLsHCM0mH3M",
    "https://lh3.googleusercontent.com/aida-public/AB6AXuAWpN_XUBFw-umI58VZNZMLCsC7QoUoP3RROMetkin4bJsNl7GpeAGNXI9E49ZHsFzqjY1UNAVZtTDtHQZRziNxggo_JsFsUJwfwKrM0m1gf9UV7uTrosPn7WwZydrd6xOA7vh9oCNdijTrA0EtDFnx2FhgXbIvphNVDZvj9HizP4vPohn6sD03qitQ2DFkIhQxCrYSd5aaan5Awd7T8Lw9d1JwHyJVBB2sRpqjXyFavEWY6K7bLj0Ez-5IBncvTncG9Si-249838Q",
    "https://lh3.googleusercontent.com/aida-public/AB6AXuAoEUk34M2tKL_N0_n0GvLTtKJeJVqAuELDA_Jo0TBune9Jlquhr8drmdX2amsQ-lDX9Nj8-rqlvxVnnK7n6M2NE-LAKxeg8kO_cdKjshZj1mJz-63RHK7aw_kFGQW3wGKaZw6DtqkhjHKiUBrVMUfZUlW3Y6VX9Hfm-ZditDSRdzA-hb1Eymw7p4k4DKqJ9oRt55WI5NSRxGoJmXN5phRrwYklvm1S37lNJ-MWS7DLeC-3E0ZAo6qlUM5nPc1OEDSDMkrUbslwzrE",
  ],
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("vi-VN").format(price) + " ₫";
}

export default function ProductDetailPage() {
  useParams(); // slug available for data fetching
  const { addItem } = useCart();

  const product = PRODUCT_DATA;
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [mainImage, setMainImage] = useState(0);
  const [added, setAdded] = useState(false);

  const handleAddToCart = () => {
    addItem({
      product_id: product.id,
      product_name: product.name,
      product_image: product.images[0],
      price: product.price,
      size: selectedSize ?? undefined,
      quantity,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    const item = {
      product_id: product.id,
      product_name: product.name,
      product_image: product.images[0],
      price: product.price,
      size: selectedSize ?? undefined,
      quantity,
    };
    const tempCart: Cart = {
      items: [item],
      total: product.price * quantity,
      item_count: quantity,
    };
    sessionStorage.setItem("jade_narrative_buynow", JSON.stringify(tempCart));
    window.location.href = "/checkout";
  };

  return (
    <>
      <Navbar />

      <main className="max-w-[1440px] mx-auto px-6 md:px-12 py-12 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
          {/* Product Gallery */}
          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2 overflow-hidden bg-surface-container cursor-pointer">
              <img
                alt={product.name}
                className="w-full aspect-[4/5] object-cover hover:scale-105 transition-transform duration-700"
                src={product.images[mainImage]}
              />
            </div>
            {product.images.slice(1).map((img, idx) => (
              <div
                key={idx}
                className={`overflow-hidden bg-surface-container cursor-pointer ${
                  mainImage === idx + 1 ? "ring-2 ring-primary" : ""
                }`}
                onClick={() => setMainImage(idx + 1)}
              >
                <img
                  alt={`${product.name} view ${idx + 2}`}
                  className="w-full aspect-square object-cover hover:scale-105 transition-transform duration-700"
                  src={img}
                />
              </div>
            ))}
          </div>

          {/* Product Info */}
          <div className="lg:col-span-5 lg:sticky lg:top-32">
            <div className="space-y-8">
              <div className="space-y-2">
                <span className="font-label text-xs tracking-[0.2em] uppercase text-tertiary">
                  {product.subtitle}
                </span>
                <h1
                  className="text-4xl md:text-5xl font-bold text-on-surface leading-tight"
                  style={{ fontFamily: "var(--font-headline)" }}
                >
                  {product.name}
                </h1>
                <p
                  className="text-2xl text-primary font-medium"
                  style={{ fontFamily: "var(--font-headline)" }}
                >
                  {formatPrice(product.price)}
                </p>
              </div>

              <div className="space-y-4 border-t border-outline-variant/20 pt-8">
                <p className="text-on-surface-variant leading-relaxed">
                  {product.description}
                </p>
                <div className="flex gap-4 items-center flex-wrap">
                  <div className="bg-surface-container-high px-3 py-1 text-[10px] font-bold tracking-widest uppercase text-on-surface-variant">
                    Chất liệu: {product.material}
                  </div>
                  <div className="bg-tertiary-container/20 px-3 py-1 text-[10px] font-bold tracking-widest uppercase text-tertiary">
                    Tiêu chuẩn vàng
                  </div>
                </div>
              </div>

              {/* Size Selection */}
              <div className="space-y-6">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="font-label text-xs font-bold uppercase tracking-widest text-on-surface">
                      Chọn đường kính trong
                    </label>
                    <a
                      className="font-label text-[10px] uppercase tracking-widest text-secondary underline underline-offset-4 hover:text-primary transition-colors"
                      href="#"
                    >
                      Hướng dẫn chọn size
                    </a>
                  </div>
                  <div className="flex gap-3">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`w-12 h-12 flex items-center justify-center border font-medium text-sm transition-all duration-300 ${
                          selectedSize === size
                            ? "border-primary text-primary bg-primary/5"
                            : "border-outline-variant/30 text-stone-400 hover:border-outline"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quantity */}
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-4 border-b border-outline-variant/30 w-fit pb-2">
                    <span className="font-label text-xs uppercase tracking-widest text-on-surface-variant">
                      Số lượng
                    </span>
                    <div className="flex items-center gap-4 px-4">
                      <button
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="material-symbols-outlined text-sm hover:text-primary transition-colors"
                      >
                        remove
                      </button>
                      <span className="font-medium w-6 text-center">{quantity}</span>
                      <button
                        onClick={() => setQuantity((q) => q + 1)}
                        className="material-symbols-outlined text-sm hover:text-primary transition-colors"
                      >
                        add
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 pt-4">
                    <button
                      onClick={handleAddToCart}
                      className={`signature-gradient text-on-primary font-label font-bold py-4 tracking-widest uppercase text-sm shadow-xl shadow-primary/10 hover:opacity-90 transition-all duration-300 ${
                        added ? "opacity-80" : ""
                      }`}
                    >
                      {added ? "✓ Đã thêm vào giỏ!" : "Thêm vào giỏ hàng"}
                    </button>
                    <button
                      onClick={handleBuyNow}
                      className="w-full text-center bg-on-surface text-surface font-label font-bold py-4 tracking-widest uppercase text-sm hover:bg-stone-800 transition-all"
                    >
                      Mua ngay
                    </button>
                  </div>
                </div>
              </div>

              {/* Accordion Info */}
              <div className="space-y-0 border-t border-outline-variant/20 pt-4">
                <details className="group py-4 border-b border-outline-variant/10 cursor-pointer">
                  <summary className="flex justify-between items-center list-none">
                    <span className="font-label text-xs font-bold uppercase tracking-widest">
                      Chi tiết kiểm định
                    </span>
                    <span className="material-symbols-outlined group-open:rotate-180 transition-transform">
                      expand_more
                    </span>
                  </summary>
                  <p className="pt-4 text-sm text-on-surface-variant leading-relaxed">
                    Đi kèm với giấy chứng nhận tính xác thực từ Phòng Nghiên cứu Đá quý. Đảm bảo ngọc cẩm thạch tự nhiên Loại A chưa qua xử lý.
                  </p>
                </details>
                <details className="group py-4 border-b border-outline-variant/10 cursor-pointer">
                  <summary className="flex justify-between items-center list-none">
                    <span className="font-label text-xs font-bold uppercase tracking-widest">
                      Giao hàng &amp; Đổi trả
                    </span>
                    <span className="material-symbols-outlined group-open:rotate-180 transition-transform">
                      expand_more
                    </span>
                  </summary>
                  <p className="pt-4 text-sm text-on-surface-variant leading-relaxed">
                    Có dịch vụ giao hàng quốc tế bảo đảm. Do giá trị cao và ý nghĩa tinh thần của các tác phẩm, chúng tôi chấp nhận đổi trả trong vòng 7 ngày kể từ khi nhận hàng trong tình trạng nguyên vẹn, chưa qua sử dụng và còn nguyên tem niêm phong.
                  </p>
                </details>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Quote Section */}
      <section className="bg-surface-container-low py-24 relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-12 text-center space-y-8 relative z-10">
          <h2
            className="text-3xl italic text-emerald-900"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            &ldquo;Ngọc là vẻ đẹp ẩn trong một viên đá tĩnh lặng với ngũ đức.&rdquo;
          </h2>
          <p className="text-on-surface-variant leading-loose">
            Khổng Tử đã mô tả ngọc là sự phản chiếu đức hạnh của con người: độ sáng đại diện cho sự thuần khiết, độ cứng đại diện cho trí tuệ, và ánh hào quang bên trong đại diện cho sự chân thành. Jade Narrative tiếp nối di sản này, chỉ lựa chọn những viên đá mang trong mình những chân lý cổ xưa đó.
          </p>
        </div>
      </section>

      <Footer />
    </>
  );
}
