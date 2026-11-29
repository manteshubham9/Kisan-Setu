import { Noto_Sans_Tamil } from "next/font/google";
const font = Noto_Sans_Tamil({ subsets: ["tamil", "latin"], display: "swap" });
export const fontClassName = font.className;
