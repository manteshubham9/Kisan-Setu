import { Noto_Sans_Bengali } from "next/font/google";
const font = Noto_Sans_Bengali({ subsets: ["bengali", "latin"], display: "swap" });
export const fontClassName = font.className;
