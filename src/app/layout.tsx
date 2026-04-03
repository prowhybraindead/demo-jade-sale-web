import type { Metadata } from "next";
import { Noto_Serif, Manrope } from "next/font/google";
import "./globals.css";

const notoSerif = Noto_Serif({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "700"],
  style: ["normal", "italic"],
  variable: "--font-headline",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "The Jade Narrative | Ngọc Cẩm Thạch Tự Nhiên & Vẻ Đẹp Vĩnh Cửu",
  description:
    "Vẻ đẹp vĩnh cửu kết tinh trong từng phiến đá. Những tuyệt tác cẩm thạch được tuyển chọn, mang hơi thở của trí tuệ cổ xưa và sự sang trọng hiện đại.",
  keywords: ["ngọc cẩm thạch", "trang sức phong thủy", "vòng tay theo mệnh", "jade", "phong thủy"],
  icons: {
    icon: "/icon.svg",
    apple: "/apple-icon.svg",
  },
  openGraph: {
    title: "The Jade Narrative",
    description: "Ngọc Cẩm Thạch Tự Nhiên & Vẻ Đẹp Vĩnh Cửu",
    locale: "vi_VN",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${notoSerif.variable} ${manrope.variable}`}
    >
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
        />
      </head>
      <body className="bg-surface text-on-surface font-body antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
