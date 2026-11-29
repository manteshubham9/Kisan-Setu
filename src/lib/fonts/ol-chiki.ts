import { Noto_Sans_Ol_Chiki } from "next/font/google";
const font = Noto_Sans_Ol_Chiki({ subsets: ["ol-chiki", "latin"], display: "swap" });
export const fontClassName = font.className;
