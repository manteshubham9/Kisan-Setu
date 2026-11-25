import type { ContactHelpline, OfficeItem, StateSummary } from "@/lib/api/types";

export const FIXTURES_ARE_NOT_REAL = true as const;

export const FIXTURE_STATE_COVERAGE: Record<
  string,
  Pick<
    StateSummary,
    "coverageStatus" | "verifiedCount" | "staleCount" | "underReviewCount" | "totalInventoryCount" | "lastReviewedAt"
  >
> = {
  MH: {
    coverageStatus: "PARTIALLY_VERIFIED",
    verifiedCount: 2,
    staleCount: 0,
    underReviewCount: 1,
    totalInventoryCount: 12,
    lastReviewedAt: "2026-11-05",
  },
  PB: {
    coverageStatus: "INVENTORY_COMPLETE",
    verifiedCount: 0,
    staleCount: 0,
    underReviewCount: 1,
    totalInventoryCount: 8,
    lastReviewedAt: "2026-11-10",
  },
  UP: {
    coverageStatus: "INVENTORY_COMPLETE",
    verifiedCount: 0,
    staleCount: 0,
    underReviewCount: 0,
    totalInventoryCount: 14,
    lastReviewedAt: "2026-11-01",
  },
};

export const FIXTURE_OFFICES: OfficeItem[] = [
  {
    id: "off-mh-pune-kvk",
    name: "[SAMPLE] Krishi Vigyan Kendra, Baramati / Pune",
    kind: "KVK",
    stateCode: "MH",
    districtCode: "MH-PUN",
    address: "Sample Agricultural Campus, Pune District, Maharashtra",
    phone: "020-0000-0001",
    trust: {
      class: "VERIFIED",
      verificationState: "VERIFIED",
      verifiedAt: "2026-11-02",
      sources: [
        {
          id: "src-off-1",
          title: "[SAMPLE] KVK Directory",
          publisher: "Sample ICAR Directory",
          url: "https://agricoop.nic.in",
          retrievedAt: "2026-11-02",
        },
      ],
    },
  },
  {
    id: "off-mh-pune-csc",
    name: "[SAMPLE] Aaple Sarkar / CSC Facilitation Point, Pimpri-Chinchwad",
    kind: "CSC",
    stateCode: "MH",
    districtCode: "MH-PUN",
    address: "Sample Taluka Kendra, Pimpri-Chinchwad, Pune",
    phone: "020-0000-0002",
    trust: {
      class: "VERIFIED",
      verificationState: "VERIFIED",
      verifiedAt: "2026-11-02",
      sources: [
        {
          id: "src-off-2",
          title: "[SAMPLE] CSC Locator",
          publisher: "Sample CSC Network",
          url: "https://csc.gov.in",
          retrievedAt: "2026-11-02",
        },
      ],
    },
  },
];

export const FIXTURE_CONTACTS: ContactHelpline[] = [
  {
    id: "cnt-kcc",
    name: {
      en: "[SAMPLE] National Kisan Call Centre (Toll-Free)",
      hi: "[SAMPLE] राष्ट्रीय किसान कॉल सेंटर",
      mr: "[SAMPLE] राष्ट्रीय किसान कॉल सेंटर",
    },
    scope: "NATIONAL",
    phone: "1800-180-1551",
    hours: {
      en: "6:00 AM – 10:00 PM (all days)",
      hi: "सुबह 6:00 – रात 10:00",
      mr: "सकाळी ६:०० – रात्री १०:००",
    },
    trust: {
      class: "VERIFIED",
      verificationState: "VERIFIED",
      verifiedAt: "2026-11-01",
      sources: [
        {
          id: "src-cnt-1",
          title: "[SAMPLE] KCC Helpline Directory",
          publisher: "Sample Agriculture Portal",
          url: "https://agricoop.nic.in",
          retrievedAt: "2026-11-01",
        },
      ],
    },
  },
  {
    id: "cnt-mh",
    name: {
      en: "[SAMPLE] Maharashtra Agriculture Helpline",
      hi: "[SAMPLE] महाराष्ट्र कृषि हेल्पलाइन",
      mr: "[SAMPLE] महाराष्ट्र कृषी हेल्पलाइन",
    },
    scope: "STATE",
    stateCode: "MH",
    phone: "1800-233-4000",
    hours: {
      en: "9:30 AM – 6:00 PM (Mon–Sat)",
      hi: "सुबह 9:30 – शाम 6:00 (सोम–शनि)",
      mr: "सकाळी ९:३० – सायं. ६:०० (सोम–शनि)",
    },
    trust: {
      class: "VERIFIED",
      verificationState: "VERIFIED",
      verifiedAt: "2026-11-02",
      sources: [
        {
          id: "src-cnt-2",
          title: "[SAMPLE] State Helpline Page",
          publisher: "Sample MahaDBT Desk",
          url: "https://mahadbt.maharashtra.gov.in",
          retrievedAt: "2026-11-02",
        },
      ],
    },
  },
];
