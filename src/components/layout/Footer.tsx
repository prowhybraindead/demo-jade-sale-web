import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="w-full border-t border-stone-100 bg-stone-50 text-stone-500 py-16 px-12">
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="col-span-2 md:col-span-1">
          <div className="flex items-center gap-3 mb-6">
            <Image
              src="/jade-logo.svg"
              alt="The Jade Narrative logo"
              width={42}
              height={42}
              className="h-10 w-10 rounded-full shadow-sm shadow-emerald-900/15"
            />
            <div
              className="italic text-emerald-800 text-xl"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              The Jade Narrative
            </div>
          </div>
          <p className="text-xs leading-relaxed max-w-xs">
            Nâng tầm tâm hồn thông qua vẻ đẹp vĩnh cửu của Cẩm thạch Myanmar
            tự nhiên. Một người giám hộ hiện đại cho những truyền thống cổ xưa.
          </p>
        </div>

        <div className="flex flex-col gap-3 text-xs tracking-tight">
          <h4 className="text-emerald-900 font-bold mb-2 uppercase tracking-widest">
            Khám phá
          </h4>
          <Link className="text-stone-400 hover:text-emerald-700 transition-colors" href="/">
            Ngọc Cẩm Thạch Tự Nhiên
          </Link>
          <Link className="text-stone-400 hover:text-emerald-700 transition-colors" href="/products">
            Đá Quý Được Kiểm Định
          </Link>
          <Link className="text-stone-400 hover:text-emerald-700 transition-colors" href="#">
            Thông Tin Giao Hàng
          </Link>
        </div>

        <div className="flex flex-col gap-3 text-xs tracking-tight">
          <h4 className="text-emerald-900 font-bold mb-2 uppercase tracking-widest">
            Kết nối
          </h4>
          <a className="text-stone-400 hover:text-emerald-700 transition-colors" href="#">
            Facebook
          </a>
          <a className="text-stone-400 hover:text-emerald-700 transition-colors" href="#">
            Instagram
          </a>
          <a className="text-stone-400 hover:text-emerald-700 transition-colors" href="#">
            Bản tin định kỳ
          </a>
        </div>

        <div className="flex flex-col gap-3 text-xs tracking-tight">
          <h4 className="text-emerald-900 font-bold mb-2 uppercase tracking-widest">
            Pháp lý
          </h4>
          <a className="text-stone-400 hover:text-emerald-700 transition-colors" href="#">
            Chính sách Bảo mật
          </a>
          <a className="text-stone-400 hover:text-emerald-700 transition-colors" href="#">
            Điều khoản Dịch vụ
          </a>
          <a className="text-stone-400 hover:text-emerald-700 transition-colors" href="#">
            Liên hệ với chúng tôi
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-stone-200/50 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-[10px] tracking-widest uppercase">
          © 2024 The Jade Narrative. Bảo lưu mọi quyền.
        </p>
        <div className="flex gap-4 text-stone-400">
          <span className="material-symbols-outlined text-lg">payments</span>
          <span className="material-symbols-outlined text-lg">diamond</span>
          <span className="material-symbols-outlined text-lg">shield_with_heart</span>
        </div>
      </div>
    </footer>
  );
}
