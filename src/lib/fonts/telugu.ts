import { Noto_Sans_Telugu } from "next/font/google";
const font = Noto_Sans_Telugu({ subsets: ["telugu", "latin"], display: "swap" });
export const fontClassName = font.className;
