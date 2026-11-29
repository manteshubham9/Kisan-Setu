import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LOCALES_META = {
  as: { native: "অসমীয়া", script: "Bengali" },
  bn: { native: "বাংলা", script: "Bengali" },
  brx: { native: "बड़ो", script: "Devanagari" },
  doi: { native: "डोगरी", script: "Devanagari" },
  gu: { native: "ગુજરાતી", script: "Gujarati" },
  hi: { native: "हिन्दी", script: "Devanagari" },
  kn: { native: "ಕನ್ನಡ", script: "Kannada" },
  ks: { native: "کٲشُر", script: "Arabic" },
  kok: { native: "कोंकणी", script: "Devanagari" },
  mai: { native: "मैथिली", script: "Devanagari" },
  ml: { native: "മലയാളം", script: "Malayalam" },
  mni: { native: "ꯃꯤꯇꯩ ꯂꯣꯟ", script: "Meetei Mayek" },
  mr: { native: "मराठी", script: "Devanagari" },
  ne: { native: "नेपाली", script: "Devanagari" },
  or: { native: "ଓଡ଼ିଆ", script: "Oriya" },
  pa: { native: "ਪੰਜਾਬੀ", script: "Gurmukhi" },
  sa: { native: "संस्कृतम्", script: "Devanagari" },
  sat: { native: "ᱥᱟᱱᱛᱟᱲᱤ", script: "Ol Chiki" },
  sd: { native: "سنڌي", script: "Arabic" },
  ta: { native: "தமிழ்", script: "Tamil" },
  te: { native: "తెలుగు", script: "Telugu" },
  ur: { native: "اردو", script: "Arabic" },
};

// Reviewed/overridden UI updates that replace older dev-jargon keys safely in existing draft locales
const PATCHED_EN_KEYS = new Set([
  "common.sampleModeBanner",
  "common.draftBadge",
  "common.draftTranslation",
  "wizard.steps.districtCode.hint",
  "results.rulesetMeta",
]);

function mergeMessages(enObj, existingObj, prefix = "") {
  const out = {};
  for (const [k, enVal] of Object.entries(enObj)) {
    if (k === "_meta") continue;
    const keyPath = prefix ? `${prefix}.${k}` : k;
    const existingVal = existingObj?.[k];

    if (typeof enVal === "string") {
      if (PATCHED_EN_KEYS.has(keyPath)) {
        out[k] = typeof existingVal === "string" && k === "sampleModeBanner" && keyPath === "common.sampleModeBanner"
          ? existingVal.replace(/NEXT_PUBLIC_API_MODE=http/g, "").replace(/\s+/g, " ").trim()
          : enVal;
      } else {
        out[k] = typeof existingVal === "string" ? existingVal : enVal;
      }
    } else if (enVal && typeof enVal === "object") {
      out[k] = mergeMessages(
        enVal,
        existingVal && typeof existingVal === "object" ? existingVal : {},
        keyPath,
      );
    }
  }
  return out;
}

const enMessages = JSON.parse(readFileSync(join("messages", "en.json"), "utf8"));
mkdirSync("messages", { recursive: true });

for (const [code, meta] of Object.entries(LOCALES_META)) {
  const path = join("messages", `${code}.json`);
  const existing = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : {};
  const mergedBody = mergeMessages(enMessages, existing);

  // Clean sample banner wording for hi & mr if inherited old dev text
  if (code === "hi") {
    mergedBody.common.sampleModeBanner = "नमूना डेटा के साथ डेमो — दिखाई गई योजनाएं वास्तविक नहीं हैं।";
    mergedBody.common.draftBadge = "Draft translation";
    mergedBody.results.rulesetMeta = "जांच तिथि: {date}";
    mergedBody.wizard.steps.districtCode.hint =
      "वैकल्पिक — जिले की सूची अभी अधूरी है। जिला न दिखे तो आगे बढ़ें।";
  } else if (code === "mr") {
    mergedBody.common.sampleModeBanner = "नमुना डेटासह डेमो — दाखवलेल्या योजना खऱ्या नाहीत.";
    mergedBody.common.draftBadge = "Draft translation";
    mergedBody.results.rulesetMeta = "तपासणी तारीख: {date}";
    mergedBody.wizard.steps.districtCode.hint =
      "ऐच्छिक — जिल्ह्यांची यादी सध्या अपुरी आहे. जिल्हा नसल्यास पुढे जा.";
  }

  // NEVER mark draft locales reviewed
  const payload = {
    _meta: {
      status: "DRAFT - NEEDS REVIEW",
      locale: code,
      nativeName: meta.native,
      script: meta.script,
      note: "Unreviewed draft locale file — awaiting native-speaker review before removing Draft translation label.",
    },
    ...mergedBody,
  };
  writeFileSync(path, JSON.stringify(payload, null, 2) + "\n", "utf8");
}

console.log(`Generated/updated ${Object.keys(LOCALES_META).length} draft locale files (all marked DRAFT - NEEDS REVIEW).`);
