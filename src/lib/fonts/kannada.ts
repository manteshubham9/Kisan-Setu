import { Noto_Sans_Kannada } from "next/font/google";
const font = Noto_Sans_Kannada({ subsets: ["kannada", "latin"], display: "swap" });
export const fontClassName = font.className;
