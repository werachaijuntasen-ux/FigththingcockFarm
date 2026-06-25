"use client";

import { useEffect, useState } from "react";
import { configApi } from "@/lib/api";

export default function Footer() {
  const [config, setConfig] = useState<any>({ footerText: "Copyright 2026 @ ธรรศศรัณย์ฟาร์ม" });

  useEffect(() => {
    configApi.get().then(setConfig).catch(() => {});
  }, []);

  return (
    <footer style={styles.footer}>
      <div className="container" style={styles.container}>
        <p>{config.footerText}</p>
        <p style={styles.mutedText}>ระบบบริหารจัดการฟาร์มไก่ชนระดับพรีเมียม</p>
      </div>
    </footer>
  );
}

const styles = {
  footer: {
    background: "#0a0b0d",
    borderTop: "1px solid rgba(255, 255, 255, 0.05)",
    padding: "2rem 0",
    marginTop: "auto",
    textAlign: "center" as const,
    fontSize: "0.9rem",
    color: "#6b7280",
  },
  container: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "0.5rem",
    alignItems: "center",
  },
  mutedText: {
    fontSize: "0.8rem",
    color: "#4b5563",
  },
};
