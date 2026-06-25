"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { configApi } from "@/lib/api";

const ThemeContext = createContext<{
  config: any;
  refreshConfig: () => void;
}>({
  config: {},
  refreshConfig: () => {},
});

export const useTheme = () => useContext(ThemeContext);

// Helper to convert HEX to RGB string
function hexToRgb(hex: string): string {
  if (!hex) return "245, 158, 11";
  let cleanHex = hex.replace("#", "");
  if (cleanHex.length === 3) {
    cleanHex = cleanHex.split("").map(c => c + c).join("");
  }
  const num = parseInt(cleanHex, 16);
  if (isNaN(num)) return "245, 158, 11";
  return `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
}

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<any>({
    websiteName: "ธรรศศรัณย์ฟาร์ม",
    footerText: "Copyright 2026 @ ธรรศศรัณย์ฟาร์ม",
    logoUrl: "",
    themeColor: "#f59e0b",
    themeColorHover: "#d97706",
    backgroundColor: "#0a0b0d",
    backgroundImageUrl: "",
    cardColor: "#12141c",
  });

  const loadConfig = () => {
    configApi.get()
      .then((data) => {
        setConfig({
          websiteName: data.websiteName || "ธรรศศรัณย์ฟาร์ม",
          footerText: data.footerText || "Copyright 2026 @ ธรรศศรัณย์ฟาร์ม",
          logoUrl: data.logoUrl || "",
          themeColor: data.themeColor || "#f59e0b",
          themeColorHover: data.themeColorHover || "#d97706",
          backgroundColor: data.backgroundColor || "#0a0b0d",
          backgroundImageUrl: data.backgroundImageUrl || "",
          cardColor: data.cardColor || "#12141c",
        });
      })
      .catch((err) => console.error("Error loading config:", err));
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const rgbAccent = hexToRgb(config.themeColor);

  return (
    <ThemeContext.Provider value={{ config, refreshConfig: loadConfig }}>
      <style dangerouslySetInnerHTML={{ __html: `
        :root {
          --bg-primary: ${config.backgroundColor} !important;
          --bg-secondary: ${config.cardColor} !important;
          
          --accent: ${config.themeColor} !important;
          --accent-gradient: linear-gradient(135deg, ${config.themeColor} 0%, ${config.themeColorHover} 100%) !important;
          --accent-light: rgba(${rgbAccent}, 0.1) !important;
          --accent-glow: rgba(${rgbAccent}, 0.4) !important;
          --border-hover: rgba(${rgbAccent}, 0.3) !important;
          
          --glass-bg: rgba(${hexToRgb(config.cardColor)}, 0.75) !important;
        }

        ${config.backgroundImageUrl ? `
          body {
            background-image: url('${config.backgroundImageUrl}') !important;
            background-size: cover !important;
            background-position: center !important;
            background-attachment: fixed !important;
            background-repeat: no-repeat !important;
          }
        ` : ""}
      ` }} />
      {children}
    </ThemeContext.Provider>
  );
}
