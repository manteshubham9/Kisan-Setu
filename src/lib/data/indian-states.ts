export const STATE_UT_COUNTS = {
  states: 28,
  unionTerritories: 8,
  total: 36,
} as const;

export const DISTRICT_LIST_STATUS =
  "incomplete, not official — sample subset pending official LGD import in /data/lgd/" as const;

export const DISTRICTS_COMPLETE = false as const;

export interface DistrictRef {
  code: string;
  name: string;
}

export interface IndianStateRef {
  code: string;
  lgdCode: string;
  name: string;
  nameHi: string;
  nameMr: string;
  type: "STATE" | "UT";
  districts: DistrictRef[];
}

export const INDIAN_STATES_AND_UTS: readonly IndianStateRef[] = [
  {
    code: "AP",
    lgdCode: "28",
    name: "Andhra Pradesh",
    nameHi: "आंध्र प्रदेश",
    nameMr: "आंध्र प्रदेश",
    type: "STATE",
    districts: [
      { code: "AP-GNT", name: "Guntur" },
      { code: "AP-KRI", name: "Krishna" },
      { code: "AP-ATP", name: "Anantapur" },
    ],
  },
  {
    code: "AR",
    lgdCode: "12",
    name: "Arunachal Pradesh",
    nameHi: "अरुणाचल प्रदेश",
    nameMr: "अरुणाचल प्रदेश",
    type: "STATE",
    districts: [{ code: "AR-PP", name: "Papum Pare" }],
  },
  {
    code: "AS",
    lgdCode: "18",
    name: "Assam",
    nameHi: "असम",
    nameMr: "आसाम",
    type: "STATE",
    districts: [
      { code: "AS-KMP", name: "Kamrup" },
      { code: "AS-JOR", name: "Jorhat" },
    ],
  },
  {
    code: "BR",
    lgdCode: "10",
    name: "Bihar",
    nameHi: "बिहार",
    nameMr: "बिहार",
    type: "STATE",
    districts: [
      { code: "BR-PAT", name: "Patna" },
      { code: "BR-MZF", name: "Muzaffarpur" },
      { code: "BR-GAY", name: "Gaya" },
    ],
  },
  {
    code: "CG",
    lgdCode: "22",
    name: "Chhattisgarh",
    nameHi: "छत्तीसगढ़",
    nameMr: "छत्तीसगड",
    type: "STATE",
    districts: [
      { code: "CG-RPR", name: "Raipur" },
      { code: "CG-DRG", name: "Durg" },
    ],
  },
  {
    code: "GA",
    lgdCode: "30",
    name: "Goa",
    nameHi: "गोवा",
    nameMr: "गोवा",
    type: "STATE",
    districts: [
      { code: "GA-N", name: "North Goa" },
      { code: "GA-S", name: "South Goa" },
    ],
  },
  {
    code: "GJ",
    lgdCode: "24",
    name: "Gujarat",
    nameHi: "गुजरात",
    nameMr: "गुजरात",
    type: "STATE",
    districts: [
      { code: "GJ-AMD", name: "Ahmedabad" },
      { code: "GJ-RJK", name: "Rajkot" },
      { code: "GJ-AND", name: "Anand" },
    ],
  },
  {
    code: "HR",
    lgdCode: "06",
    name: "Haryana",
    nameHi: "हरियाणा",
    nameMr: "हरियाणा",
    type: "STATE",
    districts: [
      { code: "HR-KNL", name: "Karnal" },
      { code: "HR-HSR", name: "Hisar" },
    ],
  },
  {
    code: "HP",
    lgdCode: "02",
    name: "Himachal Pradesh",
    nameHi: "हिमाचल प्रदेश",
    nameMr: "हिमाचल प्रदेश",
    type: "STATE",
    districts: [
      { code: "HP-SML", name: "Shimla" },
      { code: "HP-KGR", name: "Kangra" },
    ],
  },
  {
    code: "JH",
    lgdCode: "20",
    name: "Jharkhand",
    nameHi: "झारखंड",
    nameMr: "झारखंड",
    type: "STATE",
    districts: [
      { code: "JH-RNC", name: "Ranchi" },
      { code: "JH-HZB", name: "Hazaribagh" },
    ],
  },
  {
    code: "KA",
    lgdCode: "29",
    name: "Karnataka",
    nameHi: "कर्नाटक",
    nameMr: "कर्नाटक",
    type: "STATE",
    districts: [
      { code: "KA-BLR", name: "Bengaluru Rural" },
      { code: "KA-BGM", name: "Belagavi" },
      { code: "KA-MYS", name: "Mysuru" },
    ],
  },
  {
    code: "KL",
    lgdCode: "32",
    name: "Kerala",
    nameHi: "केरल",
    nameMr: "केरळ",
    type: "STATE",
    districts: [
      { code: "KL-PLK", name: "Palakkad" },
      { code: "KL-WYD", name: "Wayanad" },
    ],
  },
  {
    code: "MP",
    lgdCode: "23",
    name: "Madhya Pradesh",
    nameHi: "मध्य प्रदेश",
    nameMr: "मध्य प्रदेश",
    type: "STATE",
    districts: [
      { code: "MP-BPL", name: "Bhopal" },
      { code: "MP-IND", name: "Indore" },
      { code: "MP-SHR", name: "Sehore" },
    ],
  },
  {
    code: "MH",
    lgdCode: "27",
    name: "Maharashtra",
    nameHi: "महाराष्ट्र",
    nameMr: "महाराष्ट्र",
    type: "STATE",
    districts: [
      { code: "MH-PUN", name: "Pune" },
      { code: "MH-NSK", name: "Nashik" },
      { code: "MH-NGP", name: "Nagpur" },
      { code: "MH-STR", name: "Satara" },
      { code: "MH-AKL", name: "Akola" },
      { code: "MH-YVT", name: "Yavatmal" },
    ],
  },
  {
    code: "MN",
    lgdCode: "14",
    name: "Manipur",
    nameHi: "मणिपुर",
    nameMr: "मणिपूर",
    type: "STATE",
    districts: [{ code: "MN-IMP", name: "Imphal West" }],
  },
  {
    code: "ML",
    lgdCode: "17",
    name: "Meghalaya",
    nameHi: "मेघालय",
    nameMr: "मेघालय",
    type: "STATE",
    districts: [{ code: "ML-EKH", name: "East Khasi Hills" }],
  },
  {
    code: "MZ",
    lgdCode: "15",
    name: "Mizoram",
    nameHi: "मिजोरम",
    nameMr: "मिझोरम",
    type: "STATE",
    districts: [{ code: "MZ-AZL", name: "Aizawl" }],
  },
  {
    code: "NL",
    lgdCode: "13",
    name: "Nagaland",
    nameHi: "नागालैंड",
    nameMr: "नागालँड",
    type: "STATE",
    districts: [{ code: "NL-KHM", name: "Kohima" }],
  },
  {
    code: "OD",
    lgdCode: "21",
    name: "Odisha",
    nameHi: "ओडिशा",
    nameMr: "ओडिशा",
    type: "STATE",
    districts: [
      { code: "OD-CTK", name: "Cuttack" },
      { code: "OD-KHD", name: "Khordha" },
    ],
  },
  {
    code: "PB",
    lgdCode: "03",
    name: "Punjab",
    nameHi: "पंजाब",
    nameMr: "पंजाब",
    type: "STATE",
    districts: [
      { code: "PB-LDH", name: "Ludhiana" },
      { code: "PB-AMR", name: "Amritsar" },
      { code: "PB-PTL", name: "Patiala" },
    ],
  },
  {
    code: "RJ",
    lgdCode: "08",
    name: "Rajasthan",
    nameHi: "राजस्थान",
    nameMr: "राजस्थान",
    type: "STATE",
    districts: [
      { code: "RJ-JPR", name: "Jaipur" },
      { code: "RJ-JDP", name: "Jodhpur" },
      { code: "RJ-KOT", name: "Kota" },
    ],
  },
  {
    code: "SK",
    lgdCode: "11",
    name: "Sikkim",
    nameHi: "सिक्किम",
    nameMr: "सिक्कीम",
    type: "STATE",
    districts: [{ code: "SK-GNT", name: "Gangtok" }],
  },
  {
    code: "TN",
    lgdCode: "33",
    name: "Tamil Nadu",
    nameHi: "तमिलनाडु",
    nameMr: "तमिळनाडू",
    type: "STATE",
    districts: [
      { code: "TN-CBE", name: "Coimbatore" },
      { code: "TN-THJ", name: "Thanjavur" },
    ],
  },
  {
    code: "TS",
    lgdCode: "36",
    name: "Telangana",
    nameHi: "तेलंगाना",
    nameMr: "तेलंगणा",
    type: "STATE",
    districts: [
      { code: "TS-NZB", name: "Nizamabad" },
      { code: "TS-WGL", name: "Warangal" },
    ],
  },
  {
    code: "TR",
    lgdCode: "16",
    name: "Tripura",
    nameHi: "त्रिपुरा",
    nameMr: "त्रिपुरा",
    type: "STATE",
    districts: [{ code: "TR-WT", name: "West Tripura" }],
  },
  {
    code: "UP",
    lgdCode: "09",
    name: "Uttar Pradesh",
    nameHi: "उत्तर प्रदेश",
    nameMr: "उत्तर प्रदेश",
    type: "STATE",
    districts: [
      { code: "UP-LKO", name: "Lucknow" },
      { code: "UP-VNS", name: "Varanasi" },
      { code: "UP-MRT", name: "Meerut" },
    ],
  },
  {
    code: "UK",
    lgdCode: "05",
    name: "Uttarakhand",
    nameHi: "उत्तराखंड",
    nameMr: "उत्तराखंड",
    type: "STATE",
    districts: [
      { code: "UK-DDN", name: "Dehradun" },
      { code: "UK-USN", name: "Udham Singh Nagar" },
    ],
  },
  {
    code: "WB",
    lgdCode: "19",
    name: "West Bengal",
    nameHi: "पश्चिम बंगाल",
    nameMr: "पश्चिम बंगाल",
    type: "STATE",
    districts: [
      { code: "WB-BRD", name: "Purba Bardhaman" },
      { code: "WB-ND", name: "Nadia" },
    ],
  },
  {
    code: "AN",
    lgdCode: "35",
    name: "Andaman and Nicobar Islands",
    nameHi: "अंडमान और निकोबार द्वीप समूह",
    nameMr: "अंदमान आणि निकोबार बेटे",
    type: "UT",
    districts: [{ code: "AN-SA", name: "South Andaman" }],
  },
  {
    code: "CH",
    lgdCode: "04",
    name: "Chandigarh",
    nameHi: "चंडीगढ़",
    nameMr: "चंदीगड",
    type: "UT",
    districts: [{ code: "CH-CH", name: "Chandigarh" }],
  },
  {
    code: "DN",
    lgdCode: "38",
    name: "Dadra and Nagar Haveli and Daman and Diu",
    nameHi: "दादरा और नगर हवेली और दमन और दीव",
    nameMr: "दादरा आणि नगर हवेली आणि दमण आणि दीव",
    type: "UT",
    districts: [{ code: "DN-SLV", name: "Dadra and Nagar Haveli" }],
  },
  {
    code: "DL",
    lgdCode: "07",
    name: "Delhi",
    nameHi: "दिल्ली",
    nameMr: "दिल्ली",
    type: "UT",
    districts: [{ code: "DL-NW", name: "North West Delhi" }],
  },
  {
    code: "JK",
    lgdCode: "01",
    name: "Jammu and Kashmir",
    nameHi: "जम्मू और कश्मीर",
    nameMr: "जम्मू आणि काश्मीर",
    type: "UT",
    districts: [
      { code: "JK-SGR", name: "Srinagar" },
      { code: "JK-JMU", name: "Jammu" },
    ],
  },
  {
    code: "LA",
    lgdCode: "37",
    name: "Ladakh",
    nameHi: "लद्दाख",
    nameMr: "लडाख",
    type: "UT",
    districts: [{ code: "LA-LEH", name: "Leh" }],
  },
  {
    code: "LD",
    lgdCode: "31",
    name: "Lakshadweep",
    nameHi: "लक्षद्वीप",
    nameMr: "लक्षद्वीप",
    type: "UT",
    districts: [{ code: "LD-KVR", name: "Lakshadweep" }],
  },
  {
    code: "PY",
    lgdCode: "34",
    name: "Puducherry",
    nameHi: "पुडुचेरी",
    nameMr: "पुदुच्चेरी",
    type: "UT",
    districts: [{ code: "PY-PY", name: "Puducherry" }],
  },
];

export function findStateByCode(code: string): IndianStateRef | undefined {
  return INDIAN_STATES_AND_UTS.find((s) => s.code.toUpperCase() === code.toUpperCase());
}

export function getStateDisplayName(code: string | undefined | null): string {
  if (!code) return "All India";
  const match = findStateByCode(code);
  return match?.name ?? code;
}
