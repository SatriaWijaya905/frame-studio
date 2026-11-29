import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { DP_PERCENTAGE } from "@/constants/payment";
import { SERVICE_BY_SLUG } from "@/data/layanan";
import { resolveBookingDuration } from "@/utils/bookingDuration";
import {
  isStaffCapacityAvailable,
  resolveStaffRequirement,
} from "@/utils/staffCapacity";
import {
  getOperatingHoursForDate,
  getOperatingTimeSlots,
  isWithinOperatingWindow,
  parseOperatingHours,
} from "@/utils/operatingHours";
import { hasBookingTimeConflict } from "@/utils/bookingTimeAvailability";
import {
  calculateBookingPrice,
  resolveBookingAddons,
} from "@/utils/bookingPricing";
import { getSubjectLabel } from "@/utils/packageDetails";
import { ADDITIONAL_PERSON_PRICE } from "@/data/bookingAddons";
import {
  isMissingBookingDetailsColumn,
  type BookingDetailsSnapshot,
} from "@/utils/bookingDetails";

function createAuthenticatedClient(token: string) {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: { autoRefreshToken: false, persistSession: false },
      global: { headers: { Authorization: `Bearer ${token}` } },
    },
  );
}

const LOCATION_OPTIONS: Record<string, string[]> = {
  wisuda: ["Studio", "Outdoor"],
  prewedding: ["Studio", "Outdoor"],
  wedding: ["Venue pilihan Anda"],
  keluarga: ["Studio", "Outdoor"],
  "personal-branding": ["Studio", "Outdoor"],
  "produk-umkm": ["Studio"],
  korporat: ["Studio", "Kantor"],
  event: ["Lokasi Acara"],
  "pas-foto": ["Studio"],
};

function validDate(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function validTime(value: unknown): value is string {
  return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export async function POST(request: NextRequest) {
  const authorization = request.headers.get("Authorization");
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : "";
  if (!token) {
    return NextResponse.json({ error: "Anda harus login terlebih dahulu." }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body tidak valid." }, { status: 400 });
  }

  const supabase = createAuthenticatedClient(token);
  const { data: authData, error: authError } = await supabase.auth.getUser(token);
  if (authError || !authData.user) {
    return NextResponse.json({ error: "Sesi login tidak valid." }, { status: 401 });
  }

  const serviceType = typeof body.service_type === "string" ? body.service_type : "";
  const locationType = typeof body.location_type === "string" ? body.location_type : "";
  const bookingDate = body.booking_date;
  const bookingTime = body.booking_time;
  const packageId = typeof body.package_id === "string" ? body.package_id : "";
  const paymentMethod = body.payment_method;
  const subjectCount = body.subject_count === undefined ? 1 : body.subject_count;
  if (!Number.isSafeInteger(subjectCount) || (subjectCount as number) < 1) {
    return NextResponse.json({ error: "Jumlah orang atau produk tidak valid." }, { status: 422 });
  }
  const addonSelections = body.addon_selections === undefined ? [] : body.addon_selections;

  const isCashHomeService = locationType === "Home Service" && paymentMethod === "Cash";
  if (
    !SERVICE_BY_SLUG[serviceType] ||
    (serviceType === "pas-foto" && locationType !== "Studio") ||
    (!LOCATION_OPTIONS[serviceType]?.includes(locationType) && !isCashHomeService)
  ) {
    return NextResponse.json({ error: "Layanan atau lokasi tidak valid." }, { status: 422 });
  }
  if (!validDate(bookingDate) || !packageId) {
    return NextResponse.json({ error: "Tanggal dan paket wajib dipilih." }, { status: 422 });
  }
  if (paymentMethod !== "Cash" && paymentMethod !== "Pembayaran Online") {
    return NextResponse.json({ error: "Metode pembayaran tidak valid." }, { status: 422 });
  }

  const customerName = typeof body.customer_name === "string" ? body.customer_name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  if (!customerName || !email || !phone) {
    return NextResponse.json({ error: "Nama, email, dan nomor WhatsApp wajib diisi." }, { status: 422 });
  }

  const locationName = typeof body.location_name === "string" ? body.location_name.trim() : "";
  const locationAddress = typeof body.location_address === "string" ? body.location_address.trim() : "";
  const locationNote = typeof body.location_note === "string" ? body.location_note.trim() : "";
  const hasLocationDetails = ["Outdoor", "Venue pilihan Anda", "Kantor", "Lokasi Acara", "Home Service"].includes(locationType);
  if (hasLocationDetails && (!locationName || !locationAddress)) {
    return NextResponse.json({ error: "Nama dan alamat lokasi wajib diisi." }, { status: 422 });
  }

  const { data: packageData, error: packageError } = await supabase
    .from("packages")
    .select("id, title, price, duration, features, is_active")
    .eq("id", packageId)
    .eq("is_active", true)
    .maybeSingle();
  if (packageError || !packageData) {
    console.error("[Booking API] Gagal memvalidasi paket:", packageError);
    return NextResponse.json({ error: "Paket tidak tersedia." }, { status: 422 });
  }
  const packageFeatures = Array.isArray(packageData.features)
    ? packageData.features.filter((feature: unknown): feature is string => typeof feature === "string")
    : [];
  const addonResolution = resolveBookingAddons(serviceType, packageId, addonSelections, {
    packageFeatures,
    subjectCount: subjectCount as number,
  });
  if (!addonResolution.ok) {
    return NextResponse.json({ error: addonResolution.error }, { status: 422 });
  }

  const { data: servicePackage, error: relationError } = await supabase
    .from("service_staff_requirements")
    .select("required_staff")
    .eq("service_type", serviceType)
    .eq("package_id", packageId)
    .maybeSingle();
  if (relationError) {
    console.error("[Booking API] Gagal mengambil kebutuhan staf paket:", relationError);
  }
  const staffRequirement = resolveStaffRequirement(
    serviceType,
    servicePackage?.required_staff,
    relationError,
  );
  if (!relationError && !servicePackage) {
    return NextResponse.json({ error: "Paket tidak terhubung dengan layanan yang dipilih." }, { status: 422 });
  }
  if (staffRequirement.requiredStaff === null) {
    console.error("[Booking API] Kebutuhan staf tidak dapat dipastikan:", staffRequirement.reason);
    return NextResponse.json(
      { error: "Kebutuhan staf layanan tidak dapat diverifikasi. Silakan coba lagi." },
      { status: 503 },
    );
  }

  const service = SERVICE_BY_SLUG[serviceType];
  if (!service) {
    return NextResponse.json({ error: "Layanan tidak valid." }, { status: 422 });
  }

  const duration = resolveBookingDuration(service, { duration: packageData.duration });
  if (!duration) {
    return NextResponse.json({ error: "Durasi paket belum dikonfigurasi." }, { status: 422 });
  }
  const isWisudaBasic = serviceType === "wisuda" && packageData.title === "Basic";
  const isOutdoor = locationType === "Outdoor";
  const isDaily = duration.unit === "day";
  if (!isDaily && !validTime(bookingTime)) {
    return NextResponse.json({ error: "Jam pemotretan tidak valid." }, { status: 422 });
  }

  if (locationType === "Studio" && !isDaily) {
    if (!validTime(bookingTime)) {
      return NextResponse.json({ error: "Jam pemotretan tidak valid." }, { status: 422 });
    }
    const { data: settings, error: settingsError } = await supabase
      .from("website_settings")
      .select("operating_hours")
      .eq("is_singleton", true)
      .maybeSingle();
    if (settingsError || !settings) {
      console.error("[Booking API] Gagal memuat jam operasional:", settingsError);
      return NextResponse.json({ error: "Jam operasional studio tidak dapat diverifikasi." }, { status: 503 });
    }

    const hours = parseOperatingHours(settings.operating_hours);
    const operatingDay = getOperatingHoursForDate(bookingDate, hours);
    if (!operatingDay || !isWithinOperatingWindow(bookingTime, duration.value, operatingDay)) {
      return NextResponse.json({ error: "Jadwal studio berada di luar jam operasional atau melewati jam tutup." }, { status: 422 });
    }
    if (
      isWisudaBasic &&
      !getOperatingTimeSlots(duration.hours, operatingDay, duration.minutes).includes(bookingTime)
    ) {
      return NextResponse.json({ error: "Wisuda Basic hanya dapat dimulai pada interval 30 menit." }, { status: 422 });
    }
    if (
      serviceType === "pas-foto" &&
      !getOperatingTimeSlots(duration.hours, operatingDay, duration.minutes).includes(bookingTime)
    ) {
      return NextResponse.json({ error: "Pas Foto hanya dapat dimulai pada interval 20 menit." }, { status: 422 });
    }
  }

  if (!isOutdoor) {
    const { data: existingBookings, error: availabilityError } = await supabase.rpc(
      "get_booked_slot_availability_v2",
      { p_date: bookingDate },
    );
    if (availabilityError) {
      console.error("[Booking API] Gagal memeriksa kapasitas staf:", availabilityError);
      return NextResponse.json({ error: "Kapasitas staf tidak dapat diverifikasi." }, { status: 503 });
    }

    if (!isStaffCapacityAvailable({
      date: bookingDate,
      requiredStaff: staffRequirement.requiredStaff,
      existingBookings: existingBookings ?? [],
    })) {
      return NextResponse.json({ error: "Kapasitas staf pada tanggal ini sudah penuh." }, { status: 409 });
    }
    if (
      (isWisudaBasic || serviceType === "pas-foto") &&
      typeof bookingTime === "string" &&
      hasBookingTimeConflict(bookingTime, duration.minutes, existingBookings ?? [])
    ) {
      return NextResponse.json({ error: "Slot waktu bertabrakan dengan booking lain." }, { status: 409 });
    }
  }

  const priceBreakdown = calculateBookingPrice(
    Number(packageData.price),
    addonResolution.subtotal,
  );
  if (!priceBreakdown) {
    return NextResponse.json({ error: "Harga paket tidak valid." }, { status: 422 });
  }
  const totalPrice = priceBreakdown.totalAmount;
  const isPricePending =
    addonResolution.subjectPricing.status === "admin_confirmation";
  const dpAmount = isPricePending ? 0 : priceBreakdown.dpAmount;
  const remainingAmount = isPricePending ? 0 : priceBreakdown.remainingAmount;

  const bookingDetails: BookingDetailsSnapshot = {
    version: 1,
    subjectCount: subjectCount as number,
    subjectLabel: getSubjectLabel(serviceType),
    includedSubjectCount: addonResolution.subjectPricing.includedCount ?? 1,
    additionalSubjectCount: addonResolution.subjectPricing.extraCount,
    additionalSubjectUnitPrice: ADDITIONAL_PERSON_PRICE,
    additionalSubjectSubtotal: addonResolution.subjectPricing.extraSubtotal,
    subjectPricingStatus: addonResolution.subjectPricing.status,
    subjectPricingNote: addonResolution.subjectPricing.note,
    adminConfirmedSubjectAmount: 0,
    package: {
      id: packageId,
      name: packageData.title,
      price: Number(packageData.price),
      duration: packageData.duration ?? null,
      features: packageFeatures,
    },
    addons: addonResolution.addons,
    packageSubtotal: priceBreakdown.packageSubtotal,
    addonSubtotal: priceBreakdown.addonSubtotal,
    total: priceBreakdown.totalAmount,
    dpAmount,
    remainingAmount,
  };

  const today = new Date();
  const bookingCode = `BK-${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, "0")}${String(today.getDate()).padStart(2, "0")}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`;
  const bookingPayload = {
    booking_code: bookingCode,
    user_id: authData.user.id,
    customer_name: customerName,
    email,
    phone,
    package_id: packageId,
    service_type: serviceType,
    location_type: locationType,
    location_name: hasLocationDetails ? locationName : null,
    location_address: hasLocationDetails ? locationAddress : null,
    location_note: hasLocationDetails ? locationNote || null : null,
    booking_date: bookingDate,
    booking_time: isDaily ? null : bookingTime,
    total_price: totalPrice,
    payment_method: paymentMethod,
    dp_percentage: DP_PERCENTAGE,
    dp_amount: dpAmount,
    remaining_amount: remainingAmount,
    booking_status: "Menunggu",
    payment_status: "Belum Bayar",
    notes: typeof body.notes === "string" ? body.notes.trim() || null : null,
    payment_deadline: isOutdoor || isPricePending
      ? null
      : new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    schedule_status: isOutdoor ? "pending" : null,
    schedule_note: null,
  };

  let { data: booking, error: insertError } = await supabase
    .from("bookings")
    .insert({ ...bookingPayload, booking_details: bookingDetails })
    .select("id")
    .single();
  if (isMissingBookingDetailsColumn(insertError)) {
    if (
      (subjectCount as number) !== 1 ||
      addonResolution.addons.length > 0 ||
      addonResolution.subjectPricing.status === "admin_confirmation"
    ) {
      return NextResponse.json(
        { error: "Penyimpanan detail paket belum tersedia. Admin perlu menerapkan migration booking terlebih dahulu." },
        { status: 503 },
      );
    }
    ({ data: booking, error: insertError } = await supabase
      .from("bookings")
      .insert(bookingPayload)
      .select("id")
      .single());
  }
  if (insertError || !booking) {
    console.error("[Booking API] Gagal menyimpan booking:", insertError);
    if (insertError?.message.includes("Kapasitas staf")) {
      return NextResponse.json({ error: "Kapasitas staf pada tanggal ini sudah penuh." }, { status: 409 });
    }
    return NextResponse.json({ error: "Booking gagal disimpan. Silakan coba lagi." }, { status: 500 });
  }

  return NextResponse.json({ success: true, bookingId: booking.id, bookingCode });
}
