import type {
  ConsentRecord,
  ReminderItem,
  SavedProfile,
  SavedSchemeEntry,
  TrackedApplication,
  UserAccount,
} from "@/lib/api/types";

export const FIXTURES_ARE_NOT_REAL = true as const;

export const FIXTURE_USER: UserAccount = {
  id: "usr-sample-1",
  maskedPhone: "******4321",
  language: "en",
  notificationChannels: {
    inApp: true,
    sms: false,
    push: false,
  },
  createdAt: "2026-11-01T08:00:00.000Z",
};

export const FIXTURE_PROFILES: SavedProfile[] = [
  {
    id: "prof-ramesh-sample",
    label: "[SAMPLE] Ramesh (Main Farm)",
    stateCode: "MH",
    districtCode: "MH-PUN",
    farmerType: "CROP",
    tenure: "OWNER",
    landRange: "UP_TO_1_HA",
    activities: ["crop"],
    crops: ["cotton", "jowar"],
    gender: "MALE",
    hasBankAccount: "YES",
    isHelperManaged: false,
    consentRecorded: true,
    updatedAt: "2026-11-05T10:00:00.000Z",
  },
];

export const FIXTURE_SAVED_SCHEMES: SavedSchemeEntry[] = [
  {
    schemeId: "sch-sample-mh-drip",
    slug: "sample-mh-drip-irrigation",
    title: {
      en: "[SAMPLE] Maharashtra Cotton & Horticulture Drip Support",
      hi: "[SAMPLE] महाराष्ट्र कपास व बागवानी ड्रिप सिंचाई अनुदान",
      mr: "[SAMPLE] महाराष्ट्र कापूस व फलोत्पादन ठिबक सिंचन अनुदान",
    },
    savedAt: "2026-11-10T09:00:00.000Z",
    trust: {
      class: "VERIFIED",
      verificationState: "VERIFIED",
      verifiedAt: "2026-11-02",
      sources: [
        {
          id: "src-mh-drip",
          title: "[SAMPLE] Maharashtra Micro-Irrigation GR",
          publisher: "Sample MahaDBT Desk",
          url: "https://mahadbt.maharashtra.gov.in",
          retrievedAt: "2026-11-02",
        },
      ],
    },
  },
];

export const FIXTURE_APPLICATIONS: TrackedApplication[] = [
  {
    id: "app-sample-1",
    profileId: "prof-ramesh-sample",
    schemeId: "sch-sample-income",
    schemeSlug: "sample-income-support",
    schemeTitle: {
      en: "[SAMPLE] National Smallholder Income Support",
      hi: "[SAMPLE] राष्ट्रीय लघु किसान आय सहायता",
      mr: "[SAMPLE] राष्ट्रीय अल्पभूधारक शेतकरी उत्पन्न सहाय्य",
    },
    stage: "UNDER_PROCESS",
    referenceNo: "SAMPLE-REF-2026-0091",
    appliedOn: "2026-10-01",
    notes: "Submitted at Pimpri-Chinchwad CSC; awaiting block officer check.",
    proofPhotoNames: ["csc-receipt-sample.jpg"],
    events: [
      {
        id: "ev-1",
        fromStage: "PREPARING",
        toStage: "APPLIED",
        note: "Applied online via official portal.",
        createdAt: "2026-10-01T11:30:00.000Z",
      },
      {
        id: "ev-2",
        fromStage: "APPLIED",
        toStage: "UNDER_PROCESS",
        note: "Marked under process after 15 days.",
        createdAt: "2026-10-16T11:30:00.000Z",
      },
    ],
    updatedAt: "2026-10-16T11:30:00.000Z",
    trust: {
      class: "SELF_REPORTED",
      verificationState: "VERIFIED",
      sources: [],
    },
  },
];

export const FIXTURE_REMINDERS: ReminderItem[] = [
  {
    id: "rem-sample-1",
    schemeSlug: "sample-mh-drip-irrigation",
    title: "[SAMPLE] Check 7/12 extract validity before drip deadline",
    dueAt: "2026-12-10",
    channel: "IN_APP",
    status: "PENDING",
  },
];

export const FIXTURE_CONSENTS: ConsentRecord[] = [
  {
    purpose: "PROFILE_SYNC",
    textVersion: "v1.0-dpdp",
    granted: true,
    updatedAt: "2026-11-01T08:00:00.000Z",
  },
  {
    purpose: "REMINDERS_SMS",
    textVersion: "v1.0-dpdp",
    granted: false,
    updatedAt: "2026-11-01T08:00:00.000Z",
  },
  {
    purpose: "HELPER_ASSISTANCE",
    textVersion: "v1.0-dpdp",
    granted: false,
    updatedAt: "2026-11-01T08:00:00.000Z",
  },
];
