import { Noto_Sans_Arabic } from "next/font/google";
const font = Noto_Sans_Arabic({ subsets: ["arabic", "latin"], display: "swap" });
export const fontClassName = font.className;
