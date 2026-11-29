export interface BookingAddon {
  id: string;
  label: string;
  description: string;
  serviceSlugs: readonly string[];
  packageIds?: readonly string[];
  price: number;
  unitLabel: string;
  isActive: boolean;
  quantityAllowed: boolean;
  maxQuantity?: number;
  maxQuantityPerSubject?: boolean;
  pricingMode?: "per_extra_subject";
  requiresIncludedSubjectCount?: boolean;
  includedFeatureGroups?: readonly (readonly string[])[];
  exclusiveGroup?: string;
}

export interface ConsultationAddon {
  id: string;
  label: string;
  description: string;
  serviceSlugs: readonly string[];
  isActive: boolean;
}

const ALL_SERVICES = [
  "wedding",
  "prewedding",
  "wisuda",
  "keluarga",
  "personal-branding",
  "produk-umkm",
  "pas-foto",
  "korporat",
  "event",
] as const;

export const ADDITIONAL_PERSON_PRICE = 20000;

export const BOOKING_ADDONS: readonly BookingAddon[] = [
  {
    id: "additional_person",
    label: "Tambahan Orang",
    description: "Dikenakan hanya untuk orang di atas jumlah yang sudah termasuk dalam paket.",
    serviceSlugs: ALL_SERVICES,
    price: ADDITIONAL_PERSON_PRICE,
    unitLabel: "per orang",
    isActive: true,
    quantityAllowed: true,
    pricingMode: "per_extra_subject",
  },
  {
    id: "extra_edited_photo",
    label: "Foto Edit / Digital Tambahan",
    description: "Foto tambahan yang diedit di luar jumlah fasilitas paket.",
    serviceSlugs: ALL_SERVICES,
    price: 50000,
    unitLabel: "per file",
    isActive: true,
    quantityAllowed: true,
  },
  {
    id: "regular_makeup",
    label: "Makeup Reguler",
    description: "Layanan makeup reguler untuk peserta yang belum mendapatkannya dari paket.",
    serviceSlugs: [
      "wedding",
      "prewedding",
      "wisuda",
      "keluarga",
      "personal-branding",
      "korporat",
    ],
    price: 250000,
    unitLabel: "per orang",
    isActive: true,
    quantityAllowed: true,
    maxQuantityPerSubject: true,
    includedFeatureGroups: [["makeup"]],
    exclusiveGroup: "makeup",
  },
  {
    id: "passport_makeup",
    label: "Makeup Pas Foto",
    description: "Makeup khusus untuk sesi pas foto.",
    serviceSlugs: ["pas-foto"],
    price: 110000,
    unitLabel: "per orang",
    isActive: true,
    quantityAllowed: true,
    maxQuantityPerSubject: true,
    exclusiveGroup: "makeup",
  },
  {
    id: "hairdo_hijabdo",
    label: "Hairdo / Hijabdo",
    description: "Penataan rambut atau hijab untuk peserta yang memerlukannya.",
    serviceSlugs: [
      "wedding",
      "prewedding",
      "wisuda",
      "keluarga",
      "personal-branding",
      "pas-foto",
    ],
    price: 50000,
    unitLabel: "per orang",
    isActive: true,
    quantityAllowed: true,
    maxQuantityPerSubject: true,
    includedFeatureGroups: [["hairdo"], ["hijabdo"]],
  },
  {
    id: "print_16r_frame",
    label: "Cetak 16R + Frame",
    description: "Satu cetakan foto ukuran 16R beserta frame.",
    serviceSlugs: ["wedding", "prewedding", "wisuda", "keluarga", "korporat"],
    price: 300000,
    unitLabel: "per buah",
    isActive: true,
    quantityAllowed: true,
    includedFeatureGroups: [["16r"]],
  },
  {
    id: "canvas_20r",
    label: "Cetak Canvas 20R",
    description: "Satu foto dicetak pada canvas ukuran 20R.",
    serviceSlugs: ["wedding", "prewedding", "wisuda", "keluarga"],
    price: 200000,
    unitLabel: "per foto",
    isActive: true,
    quantityAllowed: true,
    includedFeatureGroups: [["canvas", "20r"]],
  },
];

export const CONSULTATION_ADDONS: readonly ConsultationAddon[] = [
  {
    id: "additional_background",
    label: "Tambahan background",
    description: "Pemilihan dan kebutuhan background tambahan.",
    serviceSlugs: [
      "wedding",
      "prewedding",
      "wisuda",
      "keluarga",
      "personal-branding",
      "produk-umkm",
    ],
    isActive: true,
  },
  {
    id: "extra_duration",
    label: "Tambahan durasi sesi",
    description: "Kebutuhan waktu pemotretan melebihi durasi paket.",
    serviceSlugs: ["wedding", "prewedding", "produk-umkm", "korporat", "event"],
    isActive: true,
  },
  {
    id: "extra_outfit",
    label: "Tambahan outfit",
    description: "Kebutuhan outfit di luar fasilitas paket.",
    serviceSlugs: ["wedding", "prewedding", "personal-branding"],
    isActive: true,
  },
  {
    id: "outdoor_transport",
    label: "Transportasi Outdoor",
    description: "Transportasi untuk sesi di lokasi Outdoor.",
    serviceSlugs: ["wedding", "prewedding", "wisuda", "keluarga", "personal-branding", "event"],
    isActive: true,
  },
  {
    id: "location_entry_permit",
    label: "Tiket masuk atau izin lokasi",
    description: "Tiket, izin, atau biaya lokasi yang perlu dikonfirmasi.",
    serviceSlugs: ["wedding", "prewedding", "wisuda", "keluarga", "personal-branding", "event"],
    isActive: true,
  },
  {
    id: "additional_photographer",
    label: "Tambahan fotografer",
    description: "Kebutuhan fotografer di luar yang tercantum dalam paket.",
    serviceSlugs: ["wedding", "prewedding", "korporat", "event"],
    isActive: true,
  },
  {
    id: "additional_products",
    label: "Tambahan jenis produk",
    description: "Kebutuhan pemotretan produk di luar jumlah yang dicantumkan paket.",
    serviceSlugs: ["produk-umkm"],
    isActive: true,
  },
  {
    id: "special_photo_requirements",
    label: "Kebutuhan khusus fotografi lainnya",
    description: "Kebutuhan khusus lain yang belum tercantum pada paket.",
    serviceSlugs: ALL_SERVICES,
    isActive: true,
  },
];
