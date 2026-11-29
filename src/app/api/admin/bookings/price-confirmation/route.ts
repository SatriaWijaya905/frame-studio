import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

import { calculatePaymentBreakdown } from "@/constants/payment";
import {
  isBookingDetailsSnapshot,
  isMissingBookingDetailsColumn,
} from "@/utils/bookingDetails";

const BLOCKING_BOOKING_PAYMENT_STATUSES = new Set([
  "pending",
  "dp dibayar",
  "dp 50%",
  "lunas",
  "capture",
  "settlement",
]);
const BLOCKING_PAYMENT_STATUSES = new Set([
  ...BLOCKING_BOOKING_PAYMENT_STATUSES,
  "belum bayar",
]);
const CLOSED_BOOKING_STATUSES = new Set([
  "Dibatalkan",
  "dibatalkan",
  "Ditolak",
  "Selesai",
  "expired",
]);

const ALLOWED_ADMIN_ROLES = new Set(["admin_transaksi", "super_admin"]);

function getTrustedAdminRolesFromUser(user: {
  app_metadata?: Record<string, unknown> | null;
}): string[] {
  const appMetadata = user.app_metadata;
  if (!appMetadata || typeof appMetadata !== "object") {
    return [];
  }

  const roles: string[] = [];
  if (
    typeof appMetadata.role === "string" &&
    ALLOWED_ADMIN_ROLES.has(appMetadata.role)
  ) {
    roles.push(appMetadata.role);
  }
  if (Array.isArray(appMetadata.roles)) {
    for (const entry of appMetadata.roles) {
      if (
        typeof entry === "string" &&
        ALLOWED_ADMIN_ROLES.has(entry) &&
        !roles.includes(entry)
      ) {
        roles.push(entry);
      }
    }
  }
  return roles;
}

function createPrivilegedBookingClient(userToken: string) {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (serviceRoleKey) {
    return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: { autoRefreshToken: false, persistSession: false },
      global: { headers: { Authorization: `Bearer ${userToken}` } },
    },
  );
}

export async function POST(request: NextRequest) {
  const authorization = request.headers.get("Authorization");
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length).trim()
    : "";
  if (!token) {
    return NextResponse.json({ error: "Sesi admin tidak ditemukan." }, { status: 401 });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body tidak valid." }, { status: 400 });
  }
  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return NextResponse.json({ error: "Request body tidak valid." }, { status: 400 });
  }
  const body = rawBody as { bookingId?: unknown; finalTotal?: unknown };
  const bookingId = typeof body.bookingId === "string" ? body.bookingId.trim() : "";

  if (
    !bookingId ||
    typeof body.finalTotal !== "number" ||
    !Number.isSafeInteger(body.finalTotal) ||
    body.finalTotal <= 0
  ) {
    return NextResponse.json(
      { error: "Booking dan total harga final yang valid wajib diisi." },
      { status: 422 },
    );
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: { autoRefreshToken: false, persistSession: false },
      global: { headers: { Authorization: `Bearer ${token}` } },
    },
  );
  const { data: userData, error: authError } = await supabase.auth.getUser(token);
  if (authError || !userData.user) {
    return NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401 });
  }

  // Fail-closed: role admin wajib terverifikasi dari app_metadata (server-managed)
  // dan konsisten dengan profiles.role agar self-escalation pada profiles atau user_metadata ditolak.
  const trustedAdminRoles = getTrustedAdminRolesFromUser(userData.user);
  if (trustedAdminRoles.length === 0) {
    return NextResponse.json(
      { error: "Otorisasi admin terverifikasi diperlukan." },
      { status: 403 },
    );
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userData.user.id)
    .maybeSingle();
  const profileRole = typeof profile?.role === "string" ? profile.role : "";
  if (
    profileError ||
    !ALLOWED_ADMIN_ROLES.has(profileRole) ||
    !trustedAdminRoles.includes(profileRole)
  ) {
    return NextResponse.json({ error: "Akses Admin Transaksi diperlukan." }, { status: 403 });
  }

  // Gunakan client berhak istimewa (server-only SUPABASE_SERVICE_ROLE_KEY jika tersedia)
  // hanya SETELAH identitas dan otorisasi admin terverifikasi di atas.
  const bookingClient = createPrivilegedBookingClient(token);

  const { data: booking, error: bookingError } = await bookingClient
    .from("bookings")
    .select("*")
    .eq("id", bookingId)
    .maybeSingle();
  if (bookingError) {
    console.error("[Price confirmation] Gagal membaca booking:", bookingError);
    return NextResponse.json(
      { error: "Gagal membaca booking. Silakan coba kembali." },
      { status: 500 },
    );
  }
  if (!booking) {
    return NextResponse.json({ error: "Booking tidak ditemukan." }, { status: 404 });
  }

  if (!isBookingDetailsSnapshot(booking.booking_details)) {
    return NextResponse.json(
      {
        error:
          "Konfirmasi harga tidak dapat disimpan dengan aman karena detail booking belum tersedia.",
      },
      { status: 503 },
    );
  }
  const details = booking.booking_details;
  if (details.subjectPricingStatus !== "admin_confirmation") {
    return NextResponse.json(
      { error: "Booking ini tidak sedang menunggu konfirmasi harga." },
      { status: 409 },
    );
  }

  if (
    CLOSED_BOOKING_STATUSES.has(booking.booking_status) ||
    BLOCKING_BOOKING_PAYMENT_STATUSES.has(
      String(booking.payment_status ?? "").toLowerCase(),
    )
  ) {
    return NextResponse.json(
      { error: "Booking sudah ditutup atau pembayaran sudah dimulai." },
      { status: 409 },
    );
  }

  const { data: payments, error: paymentsError } = await bookingClient
    .from("payments")
    .select("payment_status")
    .eq("booking_id", bookingId);
  if (paymentsError) {
    console.error("[Price confirmation] Gagal memeriksa pembayaran:", paymentsError);
    return NextResponse.json(
      { error: "Gagal memeriksa pembayaran booking. Silakan coba kembali." },
      { status: 500 },
    );
  }
  if (
    payments?.some((payment) =>
      BLOCKING_PAYMENT_STATUSES.has(String(payment.payment_status ?? "").toLowerCase()),
    )
  ) {
    return NextResponse.json(
      { error: "Booking sudah memiliki pembayaran aktif dan tidak dapat diubah." },
      { status: 409 },
    );
  }

  const minimumTotal =
    details.packageSubtotal +
    details.addonSubtotal +
    (details.adminConfirmedSubjectAmount ?? 0);
  if (
    !Number.isSafeInteger(minimumTotal) ||
    minimumTotal < 0 ||
    body.finalTotal < minimumTotal
  ) {
    return NextResponse.json(
      { error: "Total final tidak boleh lebih rendah dari subtotal paket dan add-on." },
      { status: 422 },
    );
  }

  const breakdown = calculatePaymentBreakdown(body.finalTotal);
  const bookingDetails = {
    ...details,
    subjectPricingStatus: "confirmed" as const,
    subjectPricingNote: "Harga final telah dikonfirmasi oleh admin.",
    adminConfirmedSubjectAmount: body.finalTotal - minimumTotal,
    total: breakdown.totalAmount,
    dpAmount: breakdown.dpAmount,
    remainingAmount: breakdown.remainingAmount,
  };
  const scheduleStillPending =
    booking.location_type === "Outdoor" && booking.schedule_status !== "approved";
  const paymentDeadline = scheduleStillPending
    ? null
    : new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

  const { data: updatedBooking, error: updateError } = await bookingClient
    .from("bookings")
    .update({
      total_price: breakdown.totalAmount,
      dp_amount: breakdown.dpAmount,
      remaining_amount: breakdown.remainingAmount,
      payment_deadline: paymentDeadline,
      booking_details: bookingDetails,
      updated_at: new Date().toISOString(),
    })
    .eq("id", bookingId)
    .contains("booking_details", { subjectPricingStatus: "admin_confirmation" })
    .select("id")
    .maybeSingle();

  if (updateError) {
    console.error("[Price confirmation] Gagal menyimpan harga final:", updateError);
    if (isMissingBookingDetailsColumn(updateError)) {
      return NextResponse.json(
        {
          error:
            "Kolom database untuk menyimpan snapshot harga final atau tenggat pembayaran belum tersedia. Harga tidak diubah; admin perlu menyiapkan dukungan database terlebih dahulu.",
        },
        { status: 503 },
      );
    }
    return NextResponse.json(
      { error: "Harga final gagal disimpan. Silakan coba kembali." },
      { status: 500 },
    );
  }
  if (!updatedBooking) {
    return NextResponse.json(
      { error: "Status booking berubah. Muat ulang data sebelum mengonfirmasi harga." },
      { status: 409 },
    );
  }

  return NextResponse.json({
    success: true,
    totalPrice: breakdown.totalAmount,
    dpAmount: breakdown.dpAmount,
    remainingAmount: breakdown.remainingAmount,
    paymentDeadline,
    bookingDetails,
  });
}
