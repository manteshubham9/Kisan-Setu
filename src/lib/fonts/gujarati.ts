import { Noto_Sans_Gujarati } from "next/font/google";
const font = Noto_Sans_Gujarati({ subsets: ["gujarati", "latin"], display: "swap" });
export const fontClassName = font.className;
