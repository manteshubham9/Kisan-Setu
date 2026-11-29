import { Noto_Sans_Gurmukhi } from "next/font/google";
const font = Noto_Sans_Gurmukhi({ subsets: ["gurmukhi", "latin"], display: "swap" });
export const fontClassName = font.className;
