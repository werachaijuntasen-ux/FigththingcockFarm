import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ThemeProvider from "@/components/ThemeProvider";

export const metadata: Metadata = {
  title: "ธรรศศรัณย์ฟาร์ม - ระบบบริหารจัดการฟาร์มไก่ชน",
  description: "ระบบหลังบ้านและหน้าบ้านสำหรับบริหารจัดการพ่อพันธุ์ แม่พันธุ์ กรงเลี้ยง คอกลูกไก่ และประวัติไก่ชนอย่างเป็นระบบ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body style={styles.body}>
        <ThemeProvider>
          <Navbar />
          <main style={styles.main}>
            {children}
          </main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}

const styles = {
  body: {
    display: "flex",
    flexDirection: "column" as const,
    minHeight: "100vh",
    background: "#0a0b0d",
    color: "#f3f4f6",
  },
  main: {
    flex: 1,
    display: "flex",
    flexDirection: "column" as const,
  },
};
