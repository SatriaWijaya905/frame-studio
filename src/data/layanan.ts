import {
  Briefcase,
  CalendarDays,
  Church,
  GraduationCap,
  Heart,
  IdCard,
  Package,
  UserCircle,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface ServiceItem {
  slug: string;
  icon: LucideIcon;
  title: string;
  description: string;
  duration: string;
  location: string;
  results: string;
  image: string;
  longDescription?: string;
  highlights?: string[];
  backgroundOptions?: string[];
  photoSizes?: string[];
  packages?: ServicePackage[];
  bookingConfig?: ServiceBookingConfig;
}

export interface ServicePackage {
  name: string;
  price: number;
  features: string[];
}

export type BookingUnit = "hour" | "half_day" | "day";

export interface ServiceBookingConfig {
  unit: BookingUnit;
  duration?: number;
  capacity?: number;
  fixedDurationMinutes?: number;
}

export const SERVICES: ServiceItem[] = [
  {
    slug: "wisuda",
    icon: GraduationCap,
    title: "Wisuda",
    description:
      "Abadikan momen kelulusan yang penuh kebanggaan dengan foto elegan, baik di dalam maupun luar ruangan.",
    duration: "1–2 jam",
    location: "Studio & outdoor",
    results: "10–25 foto",
    image:
      "/images/images_unsplash_com/27360925b3244ea2.jpg",
    bookingConfig: { unit: "hour" },
    longDescription:
      "Sesi wisuda dirancang untuk menampilkan kebanggaan dan semangat baru Anda. Dari pose formal hingga detail momen khas kelulusan, kami hadirkan hasil yang rapi, elegan, dan penuh makna.",
  },
  {
    slug: "prewedding",
    icon: Heart,
    title: "Prewedding",
    description:
      "Ceritakan kisah cinta Anda melalui rangkaian foto artistik yang romantis dan penuh makna.",
    duration: "2–4 jam",
    location: "Studio & outdoor",
    results: "20–40 foto",
    image:
      "/images/images_unsplash_com/27360925b3244ea2.jpg",
    bookingConfig: { unit: "hour" },
    longDescription:
      "Prewedding adalah momen yang mengekspresikan perjalanan cinta Anda dengan visual yang memikat. Setiap foto dibuat dengan style editorial yang membuat cerita Anda terasa hidup dan berkesan.",
  },
  {
    slug: "wedding",
    icon: Church,
    title: "Wedding",
    description:
      "Dokumentasikan setiap detail hari pernikahan Anda dengan kualitas sinematik yang tak terlupakan.",
    duration: "Seharian penuh",
    location: "Venue pilihan Anda",
    results: "50–100 foto",
    image:
      "/images/images_unsplash_com/f072dbd016bb3b99.jpg",
    bookingConfig: { unit: "day", duration: 1, capacity: 1 },
    longDescription:
      "Kami mendokumentasikan setiap detik pernikahan Anda, mulai dari persiapan, ritual, hingga momen kebersamaan di akhir acara. Hasilnya dibuat dengan sentuhan sinematik yang menggambarkan cerita cinta Anda secara utuh.",
  },
  {
    slug: "keluarga",
    icon: Users,
    title: "Keluarga",
    description:
      "Ciptakan kenangan bersama orang-orang tercinta dalam sesi foto hangat yang penuh kebersamaan.",
    duration: "1–2 jam",
    location: "Studio & outdoor",
    results: "15–30 foto",
    image:
      "/images/images_unsplash_com/b42f8e7b7562515f.jpg",
    bookingConfig: { unit: "hour" },
    longDescription:
      "Sesi keluarga dibuat untuk menangkap kebersamaan, kehangatan, dan ekspresi natural setiap anggota keluarga. Hasilnya terasa personal, hangat, dan cocok menjadi kenangan jangka panjang.",
  },
  {
    slug: "personal-branding",
    icon: UserCircle,
    title: "Personal Branding",
    description:
      "Tampilkan sisi terbaik diri Anda dengan foto profesional yang membangun kepercayaan dan citra personal.",
    duration: "1,5–3 jam",
    location: "Studio & outdoor",
    results: "15–30 foto",
    image:
      "/images/images_unsplash_com/1657bbb2189c09f2.jpg",
    bookingConfig: { unit: "hour" },
    longDescription:
      "Untuk individu yang ingin menonjol secara profesional, sesi personal branding kami fokus pada aspek kepercayaan diri, identitas, dan visual yang konsisten dengan karakter Anda.",
  },
  {
    slug: "produk-umkm",
    icon: Package,
    title: "Produk & UMKM",
    description:
      "Tampilkan produk Anda dengan visual yang menarik dan berkelas untuk meningkatkan daya tarik di pasar.",
    duration: "2–4 jam",
    location: "Studio",
    results: "20–50 foto",
    image:
      "/images/images_unsplash_com/f159efdb2cbbefd2.jpg",
    bookingConfig: { unit: "hour" },
    longDescription:
      "Kami membantu brand dan UMKM menampilkan produk dengan komposisi visual yang kuat, detail produk yang jelas, dan style yang sesuai dengan target pasar Anda.",
  },
  {
    slug: "pas-foto",
    icon: IdCard,
    title: "Pas Foto",
    description:
      "Layanan fotografi pas foto profesional untuk berbagai kebutuhan administrasi, seperti KTP, SIM, ijazah, lamaran kerja, sertifikat, dan dokumen resmi lainnya. Dilengkapi pencahayaan studio, pengaturan background, editing foto, serta pilihan hasil digital dan cetak.",
    duration: "20 menit",
    location: "Studio",
    results: "Digital & cetak",
    image: "/images/pas-foto-placeholder.svg",
    bookingConfig: { unit: "hour", fixedDurationMinutes: 20 },
    longDescription:
      "Layanan fotografi pas foto profesional untuk berbagai kebutuhan administrasi, seperti KTP, SIM, ijazah, lamaran kerja, sertifikat, dan dokumen resmi lainnya. Dilengkapi pencahayaan studio, pengaturan background, editing foto, serta pilihan hasil digital dan cetak.",
    highlights: [
      "Pencahayaan studio untuk hasil yang rapi dan konsisten.",
      "Editing foto serta penyesuaian background sesuai kebutuhan dokumen.",
      "Pilihan hasil digital resolusi tinggi maupun cetak.",
    ],
    backgroundOptions: ["Merah", "Biru", "Putih"],
    photoSizes: ["2x3", "3x4", "4x6"],
    packages: [
      {
        name: "Pas Foto Digital",
        price: 45000,
        features: [
          "Sesi pemotretan satu orang.",
          "Editing foto dan penyesuaian background.",
          "Pilihan background merah, biru, atau putih.",
          "File digital resolusi tinggi.",
          "Pilihan ukuran 2x3, 3x4, dan 4x6.",
        ],
      },
      {
        name: "Pas Foto Cetak",
        price: 60000,
        features: [
          "Sesi pemotretan satu orang.",
          "Editing foto dan pilihan background.",
          "Satu file digital.",
          "Empat lembar hasil cetak.",
          "Pilihan ukuran cetak 2x3, 3x4, atau 4x6.",
        ],
      },
      {
        name: "Pas Foto Lengkap",
        price: 80000,
        features: [
          "Sesi pemotretan satu orang.",
          "Editing foto profesional dan pilihan background.",
          "Satu file digital resolusi tinggi.",
          "Delapan lembar hasil cetak.",
          "Pilihan ukuran cetak 2x3, 3x4, dan 4x6.",
        ],
      },
    ],
  },
  {
    slug: "korporat",
    icon: Briefcase,
    title: "Korporat",
    description:
      "Dari foto tim hingga dokumentasi perusahaan, kami menghadirkan visual profesional yang mencerminkan identitas bisnis Anda.",
    duration: "2–6 jam",
    location: "Kantor atau studio",
    results: "30–80 foto",
    image:
      "/images/images_unsplash_com/55e30ad7fb6bbd6c.jpg",
    bookingConfig: { unit: "hour" },
    longDescription:
      "Layanan korporat kami cocok untuk kebutuhan foto tim, dokumentasi acara perusahaan, branding internal, dan kebutuhan komersial lainnya yang menuntut tampilan profesional.",
  },
  {
    slug: "event",
    icon: CalendarDays,
    title: "Event",
    description:
      "Dokumentasikan setiap momen penting acara Anda, dari seminar, pameran, hingga perayaan spesial.",
    duration: "Sesuai durasi acara",
    location: "Lokasi acara",
    results: "50–200+ foto",
    image:
      "/images/images_unsplash_com/0342e74e8be9e10d.jpg",
    bookingConfig: { unit: "hour" },
    longDescription:
      "Dari acara formal hingga gathering keluarga, kami membantu menangkap atmosfer, interaksi, dan momen berharga tanpa kehilangan detail penting dari setiap event Anda.",
  },
];

export const SERVICE_BY_SLUG = Object.fromEntries(
  SERVICES.map((service) => [service.slug, service])
) as Record<string, ServiceItem>;
