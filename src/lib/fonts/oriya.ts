import { Noto_Sans_Oriya } from "next/font/google";
const font = Noto_Sans_Oriya({ subsets: ["oriya", "latin"], display: "swap" });
export const fontClassName = font.className;
