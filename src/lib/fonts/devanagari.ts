import { Noto_Sans_Devanagari } from "next/font/google";
const font = Noto_Sans_Devanagari({ subsets: ["devanagari", "latin"], display: "swap" });
export const fontClassName = font.className;
