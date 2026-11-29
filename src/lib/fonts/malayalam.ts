import { Noto_Sans_Malayalam } from "next/font/google";
const font = Noto_Sans_Malayalam({ subsets: ["malayalam", "latin"], display: "swap" });
export const fontClassName = font.className;
