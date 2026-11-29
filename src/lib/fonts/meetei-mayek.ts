import { Noto_Sans_Meetei_Mayek } from "next/font/google";
const font = Noto_Sans_Meetei_Mayek({ subsets: ["meetei-mayek", "latin"], display: "swap" });
export const fontClassName = font.className;
