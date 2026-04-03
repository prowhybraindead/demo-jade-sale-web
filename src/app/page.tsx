import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

const featuredProducts = [
  {
    id: "1",
    name: "Vòng Tay Lục Bảo Đế Vương",
    subtitle: "Chứng nhận Cẩm thạch Loại A",
    price: 31250000,
    badge: "Mới",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuC0NjsLExkNxEov_Ea1s8oatwWdSgaz3eZ4VmTqkoctxLh4zbvf3QA9QrJJgpbPyyfnFcwCHOE4nJFOZJja7mV64w1Z7FvJbUfKXVNfPMDNNr7SY7SmrZ77KmKo9QKrQmFufuFl8IrqksvQMdWveBLfFxfIHtvI9V8KHEx0aOOrCP_QT0usMz2sY5IIOgNZJEjpo3tRmjvDdsAWp7H6DUZvG0hiPcnR0Ag44950RUqqOq2A1xJDsKjWmIum58MXntRYXLj6c-Hy7jo",
    slug: "vong-tay-luc-bao-de-vuong",
  },
  {
    id: "2",
    name: "Chuỗi Ngọc Tuyết Liên Kim",
    subtitle: "Cẩm thạch Mỡ Cừu Tuyển Chọn",
    price: 22250000,
    badge: null,
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDecKq4mhwJvHNKvjdBt6RObIbSdWHUj04a2iSIw1w6qrrus1TwRY24gX-PJg4OppU-JHPS6qlvECHz-4IBhr9q3RBfPjVZ_EqAnnPquYzMBcH-IaFi5D5awlZPYAeJScXUg75hcx0nc_Wc4xZL21_MSB1iDLRI5ckEUJeusvzNfFTk_5EUKU-AiPoHX4qPOchSKzB_4_lVQ9HYWAri2WEyCwuZhZdzOwxitZQ2OzokkXI92bTR_gOb72AjBhae5xadHLr9ylq1-hs",
    slug: "chuoi-ngoc-tuyet-lien-kim",
  },
  {
    id: "3",
    name: "Chuỗi Hạt Mộng Tử La Lan",
    subtitle: "Ngọc Đa Sắc Phân Hạng",
    price: 39500000,
    badge: null,
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCGSzaBxbsDgeg-RJ_UvmfIW1uXAtLcceAZt5tYxtCBC7Js2vFb6HU6F8zfulWWCpUcQZgrqqSHM_K758LQFlQeq4GUWWUwGHX546o49dJSq9Lb_lKvY4X4uqKy-F4den756Jy-5K60qdxLPekGC6PbBdVtUlJu9abx9w_RxYIkly8oazVnaI6RVwYKhCYrO2NDm_awTfygEHK6mhXL-JBhlqNQtIhU2oGg4pb6rzgpih3twxLOcpR4rA7b_CqXpXWHXkOn9gcfPBE",
    slug: "chuoi-hat-mong-tu-la-lan",
  },
  {
    id: "4",
    name: "Vòng Tay Xuân Vĩnh Cửu",
    subtitle: "Cẩm thạch Băng Chủng Myanmar",
    price: 52500000,
    badge: null,
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBdbtZtM3NsbC1uOy6KTZiJZRf2tDQdpDK5ZqVeK37IX2GEK8NpiOfy6buDLQ76ZwMqIsvIENf6Ss_ykZ5ypyuCCG0WShWI0WyQ8b43n7U0wuMKMi6Pr969p1B1zvOJgltrF8dOIHCvQLf70tPoqdMNKXh_SzevrWMPfGg-Oh0GVEU3vGHbr8i2SOmFsFLB1_BdAeHuVSLdDrsBHFryt_e7x6cgULAAfvNqU6OEeuOAUQkbDY4Fo966Wovxftu_brV5lSD39BF_KFU",
    slug: "vong-tay-xuan-vinh-cuu",
  },
];

function formatPrice(price: number) {
  return new Intl.NumberFormat("vi-VN").format(price) + "₫";
}

export default function HomePage() {
  return (
    <>
      <Navbar activeItem="jade" />
      <main>
        {/* Hero Section */}
        <section className="relative min-h-[921px] flex items-center overflow-hidden bg-surface-container-low">
          <div className="lingwen-pattern absolute inset-0 pointer-events-none" />
          <div className="container mx-auto px-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10">
            <div className="md:col-span-6 lg:col-span-5 order-2 md:order-1">
              <span className="inline-block text-secondary tracking-[0.2em] uppercase mb-6 text-sm font-semibold font-label">
                Di sản tinh hoa
              </span>
              <h1
                className="text-5xl md:text-7xl lg:text-8xl text-on-surface leading-[1.1] mb-8 tracking-tight"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                Ngọc Cẩm Thạch{" "}
                <span className="italic text-primary block">Tự Nhiên</span>
              </h1>
              <p className="text-on-surface-variant text-lg md:text-xl max-w-md mb-12 leading-relaxed">
                Vẻ đẹp vĩnh cửu kết tinh trong từng phiến đá. Những tuyệt tác
                cẩm thạch được tuyển chọn, mang hơi thở của trí tuệ cổ xưa và
                sự sang trọng hiện đại.
              </p>
              <Link
                href="/products"
                className="inline-block px-10 py-5 bg-gradient-to-r from-primary to-primary-container text-on-primary font-label font-bold tracking-widest uppercase text-sm shadow-xl hover:scale-105 transition-transform duration-300"
              >
                Khám phá bộ sưu tập
              </Link>
            </div>

            <div className="md:col-span-6 lg:col-span-7 relative order-1 md:order-2">
              <div className="relative w-full aspect-[4/5] md:aspect-square">
                <img
                  alt="Trang sức Ngọc Cao Cấp"
                  className="w-full h-full object-cover shadow-2xl"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAEydAyQRmF_jTa7iAuDRPxiLjAxEiCTcDYIQsKr1iGdpuPXF00O8ZmAto0I51pZPQy2vqwy9VBrn92n5TZuKWxlq48_ErV40WuX5R1eIxH7_YZBWQXpBYY0k6-1NsPw0r6zG0At4GCpuwvwWud6rY49oir2B5gp2vsVHWdOWx2Fs3xBhvV4tr204e97AYLWRJf5hrMoSN8rReoyNimfgbM8EqxLPMOGDmp9pQKzB6GuDeevMru0wRBRIbT2wUQ3xtm01-QJTtpFd0"
                />
                <div className="absolute -bottom-8 -left-8 md:-bottom-12 md:-left-12 bg-white p-8 shadow-xl hidden lg:block max-w-xs">
                  <p
                    className="italic text-primary text-xl mb-2"
                    style={{ fontFamily: "var(--font-headline)" }}
                  >
                    &ldquo;Báu vật của Trời&rdquo;
                  </p>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    Suốt hàng thiên niên kỷ, Cẩm Thạch luôn được tôn kính như
                    một biểu tượng của may mắn, sức khỏe và sự bảo hộ tâm linh.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Categories */}
        <section className="py-28 px-12 max-w-[1920px] mx-auto bg-surface">
          <div className="flex justify-between items-end mb-16">
            <div>
              <h2
                className="text-4xl md:text-5xl text-on-surface"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                Bộ sưu tập tuyển chọn
              </h2>
              <div className="h-1 w-20 bg-tertiary-container mt-4" />
            </div>
            <Link
              href="/products"
              className="font-label text-primary font-bold tracking-widest uppercase text-sm hover:underline decoration-2 underline-offset-8"
            >
              Xem tất cả
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 group relative overflow-hidden bg-surface-container-highest min-h-[400px] flex flex-col justify-end p-10">
              <img
                alt="Ngọc Phỉ Thúy"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 ease-out"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBTSNrPPaEL_4mc6mhLNaaIA28zzU2SkBO-8cX-iRPFfd_H1jWE2BsVd46vEnoMWdQGjrjMlQyMgNmFKgtsDBk5vBg57-yBun7wQTUnZACls4HuELnn8USKRvpOn87-lVP5i3_0ZCrxP7x2NUttEahdQhrgf-NP_Kdwu_NZo21gSyAc-FmpeyI9OZhoH0oCP9xsRRBex2mdL1zCNwJo95L38OFLQCdJoXswx54l3L6IgJs5GsoCwERDibzTLxKzX7xP4sff3bTpSAs"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/80 via-transparent to-transparent" />
              <div className="relative z-10 text-white">
                <h3
                  className="text-3xl mb-2"
                  style={{ fontFamily: "var(--font-headline)" }}
                >
                  Ngọc Phỉ Thúy
                </h3>
                <p className="text-white/80 font-light mb-6 max-w-xs">
                  Dòng ngọc quý hiếm nhất, nổi tiếng với độ trong suốt rực rỡ
                  và độ cứng huyền thoại.
                </p>
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 font-label text-sm font-bold tracking-widest uppercase"
                >
                  Khám phá{" "}
                  <span className="material-symbols-outlined text-sm">
                    arrow_forward
                  </span>
                </Link>
              </div>
            </div>

            <div className="group relative overflow-hidden bg-surface-container-highest min-h-[400px] flex flex-col justify-end p-10">
              <img
                alt="Vòng Tay Ngũ Hành"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 ease-out"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuA6lu_W8cRMsnOVsp7cWsYq-TzsVwoGR-l0LW8NNbRyJy9nTcmGSRPwcJIA9UyryTVL3P1Wzv26BUMZZwZU814iuD1oZwg5bRHjtk0vy5p8_kaBxRDN1KZyUYpEYExV2XoKWh2f5b2RR_uqXw4m6vfdalzafpVIXaogvq3Q3IlSe_b0TfvEnYxKmsHijqioUXJ-jDu55G-c2oSx56_OrIvLobwyyltoAgVexMNGCsCKYkdaDiqe_jKi7ThSqarC7aIbI7qcoreE7Sg"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/80 via-transparent to-transparent" />
              <div className="relative z-10 text-white">
                <h3
                  className="text-3xl mb-2"
                  style={{ fontFamily: "var(--font-headline)" }}
                >
                  Vòng Tay Ngũ Hành
                </h3>
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 font-label text-sm font-bold tracking-widest uppercase"
                >
                  Khám phá{" "}
                  <span className="material-symbols-outlined text-sm">
                    arrow_forward
                  </span>
                </Link>
              </div>
            </div>

            <div className="md:col-span-3 group relative overflow-hidden bg-surface-container-highest h-[300px] flex flex-col justify-center items-center p-10">
              <img
                alt="Vật phẩm Thiền định"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 ease-out"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuC0soUyAs584btul3dQipcdOle_RwaPzTfdxmX2elWxo-ewZChAypN5Vio66ByxA0Jd3oRm6qt7VVJ7TwM41biRHIFbsMhUicXWQqpuxLR5ZhHy1sRlKOSwUize2W0mFnjucNtfc7tJiE2xr6XGKs2IaoEatzbvHLg4f1LqTBHDQ4hAaU2g9LFKqDhSX229vTTMSSJitr0t54j8WDDygKqK_1I4KzuutVtISEbyPc6SO4X4dUJg_jhh96XY4G4cO2c16F1Fc9v0BI"
              />
              <div className="absolute inset-0 bg-emerald-900/40 backdrop-blur-[2px]" />
              <div className="relative z-10 text-center text-white">
                <h3
                  className="text-4xl mb-4"
                  style={{ fontFamily: "var(--font-headline)" }}
                >
                  Vật phẩm Thiền định
                </h3>
                <p className="mb-6 max-w-lg opacity-90">
                  Những tạo tác thiêng liêng được thiết kế để mang lại sự hài
                  hòa và cân bằng cho không gian sống của bạn.
                </p>
                <Link
                  href="/products?category=vat-pham-phong-thuy"
                  className="inline-block px-8 py-3 bg-white text-emerald-900 font-label font-bold tracking-widest uppercase text-xs hover:bg-emerald-50 transition-colors"
                >
                  Mua ngay
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* New Arrivals */}
        <section className="py-28 bg-surface-container-low relative">
          <div className="lingwen-pattern absolute inset-0 pointer-events-none" />
          <div className="container mx-auto px-12 relative z-10">
            <div className="text-center mb-20">
              <span className="font-label text-primary font-semibold tracking-widest uppercase text-xs mb-4 block">
                Mới ra mắt
              </span>
              <h2
                className="text-5xl text-on-surface"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                Báu vật hiện đại
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {featuredProducts.map((product) => (
                <div key={product.id} className="group">
                  <Link
                    href={`/products/${product.slug}`}
                    className="block bg-surface-container-lowest p-4 mb-4 relative overflow-hidden transition-all duration-500 group-hover:shadow-2xl group-hover:shadow-emerald-900/5"
                  >
                    {product.badge && (
                      <div className="absolute top-4 left-4 z-20">
                        <span className="bg-primary px-3 py-1 text-[10px] text-on-primary font-bold tracking-widest uppercase">
                          {product.badge}
                        </span>
                      </div>
                    )}
                    <img
                      alt={product.name}
                      className="w-full aspect-[4/5] object-cover group-hover:scale-105 transition-transform duration-700"
                      src={product.image}
                    />
                  </Link>
                  <h3
                    className="text-lg text-on-surface mb-1"
                    style={{ fontFamily: "var(--font-headline)" }}
                  >
                    {product.name}
                  </h3>
                  <p className="font-label text-xs text-stone-500 uppercase tracking-widest mb-4">
                    {product.subtitle}
                  </p>
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-emerald-800">
                      {formatPrice(product.price)}
                    </span>
                    <button className="text-primary hover:scale-110 transition-transform">
                      <span className="material-symbols-outlined">
                        shopping_bag
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Feng Shui Guide */}
        <section className="py-28 bg-surface">
          <div className="container mx-auto px-12">
            <div className="mb-16">
              <h2
                className="text-4xl text-on-surface mb-4"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                Sự Hài Hòa &amp; Trí Tuệ
              </h2>
              <p className="text-on-surface-variant max-w-lg">
                Thấu hiểu những đặc tính tâm linh và ý nghĩa cổ xưa ẩn sau sự
                lựa chọn quý giá của bạn.
              </p>
            </div>

            <div className="flex overflow-x-auto pb-12 gap-8 no-scrollbar snap-x snap-mandatory">
              {[
                {
                  icon: "self_improvement",
                  title: "Tìm Bản Mệnh Của Bạn",
                  desc: "Khám phá sắc màu Cẩm thạch nào tương sinh tốt nhất với bản mệnh và năng lượng sống của bạn để kiến tạo sự cân bằng.",
                  cta: "Bắt đầu hành trình",
                },
                {
                  icon: "book_2",
                  title: "Ý Nghĩa Của Ngọc",
                  desc: "Một cuốn cẩm nang toàn diện về giá trị lịch sử và những đặc tính siêu hình của Ngọc Cẩm Thạch tự nhiên.",
                  cta: "Đọc tuyển tập",
                },
                {
                  icon: "verified",
                  title: "Tiêu Chuẩn Kiểm Định",
                  desc: "Tìm hiểu lý do tại sao Cẩm thạch Loại A là tiêu chuẩn vàng toàn cầu về tính nguyên bản và cách chúng tôi xác thực từng món đồ.",
                  cta: "Tìm hiểu thêm",
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="flex-none w-full md:w-[450px] bg-surface-container-low p-10 snap-start group hover:bg-emerald-50 transition-colors duration-500"
                >
                  <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center mb-8 shadow-sm text-primary">
                    <span className="material-symbols-outlined text-4xl">
                      {card.icon}
                    </span>
                  </div>
                  <h3
                    className="text-2xl mb-4 text-emerald-900"
                    style={{ fontFamily: "var(--font-headline)" }}
                  >
                    {card.title}
                  </h3>
                  <p className="text-on-surface-variant leading-relaxed mb-8">
                    {card.desc}
                  </p>
                  <button className="font-label text-sm font-bold text-secondary uppercase tracking-[0.1em] border-b border-secondary/30 pb-1">
                    {card.cta}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Newsletter */}
        <section className="py-24 bg-surface-container-highest border-t border-stone-100">
          <div className="container mx-auto px-12 text-center">
            <div className="max-w-2xl mx-auto">
              <span className="font-label text-primary font-bold tracking-widest uppercase text-xs mb-4 block">
                Cộng đồng Tinh hoa
              </span>
              <h2
                className="text-4xl text-on-surface mb-6"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                Đồng hành cùng Jade Narrative
              </h2>
              <p className="text-on-surface-variant mb-12">
                Nhận quyền truy cập độc quyền vào những mẫu vật mới nhất, dịch
                vụ giám tuyển riêng biệt và những câu chuyện về vẻ đẹp cổ xưa
                gửi trực tiếp đến bạn.
              </p>
              <form className="flex flex-col md:flex-row gap-4 max-w-md mx-auto">
                <input
                  className="flex-1 bg-white/50 border-0 border-b border-outline-variant focus:ring-0 focus:border-primary px-4 py-3 placeholder:text-stone-400 font-label text-sm outline-none"
                  placeholder="Địa chỉ email của bạn"
                  type="email"
                />
                <button
                  className="px-8 py-3 bg-primary text-on-primary font-label font-bold tracking-widest uppercase text-xs transition-opacity hover:opacity-90"
                  type="submit"
                >
                  Đăng ký ngay
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
