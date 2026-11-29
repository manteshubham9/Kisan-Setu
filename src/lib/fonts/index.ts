import { LOCALE_LABELS, type AppLocale, type LocaleScript } from "@/i18n/config";

export async function loadLocaleFontClass(locale: AppLocale): Promise<string> {
  const script: LocaleScript = LOCALE_LABELS[locale].script;
  switch (script) {
    case "devanagari":
      return (await import("./devanagari")).fontClassName;
    case "bengali":
      return (await import("./bengali")).fontClassName;
    case "gujarati":
      return (await import("./gujarati")).fontClassName;
    case "gurmukhi":
      return (await import("./gurmukhi")).fontClassName;
    case "kannada":
      return (await import("./kannada")).fontClassName;
    case "malayalam":
      return (await import("./malayalam")).fontClassName;
    case "oriya":
      return (await import("./oriya")).fontClassName;
    case "tamil":
      return (await import("./tamil")).fontClassName;
    case "telugu":
      return (await import("./telugu")).fontClassName;
    case "arabic":
      return (await import("./arabic")).fontClassName;
    case "ol-chiki":
      return (await import("./ol-chiki")).fontClassName;
    case "meetei-mayek":
      return (await import("./meetei-mayek")).fontClassName;
    default:
      return (await import("./latin")).fontClassName;
  }
}
