import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isBookingDetailsSnapshot } from "@/utils/bookingDetails";

export async function POST(request: NextRequest) {
  const authorization = request.headers.get("Authorization");
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : "";
  if (!token) {
    return NextResponse.json({ error: "Sesi admin tidak ditemukan." }, { status: 401 });
  }

  let body: { bookingId?: string; decision?: string; note?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body tidak valid." }, { status: 400 });
  }
  if (
    typeof body.bookingId !== "string" ||
    !body.bookingId ||
    !["approve", "reject"].includes(body.decision ?? "")
  ) {
    return NextResponse.json({ error: "Pengajuan jadwal atau keputusan tidak valid." }, { status: 422 });
  }
  const rejectionNote = typeof body.note === "string" ? body.note.trim() : "";
  if (body.decision === "reject" && !rejectionNote) {
    return NextResponse.json({ error: "Alasan penolakan wajib diisi." }, { status: 422 });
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

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userData.user.id)
    .maybeSingle();
  if (profileError || !["admin_transaksi", "super_admin"].includes(profile?.role ?? "")) {
    return NextResponse.json({ error: "Akses Admin Transaksi diperlukan." }, { status: 403 });
  }

  const { data, error } = await supabase.rpc("review_outdoor_booking_schedule", {
    p_booking_id: body.bookingId,
    p_approved: body.decision === "approve",
    p_note: body.decision === "reject" ? rejectionNote : null,
  });
  if (error) {
    const message = error.message.includes("Kapasitas staf")
      ? error.message
      : error.message.includes("Minggu")
        ? error.message
        : "Jadwal tidak dapat diperbarui. Muat ulang booking dan coba lagi.";
    console.error("[Outdoor schedule review] RPC failed:", error);
    return NextResponse.json({ error: message }, { status: 409 });
  }

  const { data: reviewedBooking, error: bookingReadError } = await supabase
    .from("bookings")
    .select("*")
    .eq("id", body.bookingId)
    .maybeSingle();
  if (bookingReadError) {
    console.error("[Outdoor schedule review] Gagal memeriksa tenggat booking:", bookingReadError);
    return NextResponse.json(
      { error: "Jadwal diperbarui, tetapi tenggat pembayaran tidak dapat diverifikasi." },
      { status: 500 },
    );
  }
  if (
    isBookingDetailsSnapshot(reviewedBooking?.booking_details) &&
    reviewedBooking.booking_details.subjectPricingStatus === "admin_confirmation" &&
    reviewedBooking.payment_deadline
  ) {
    const { error: deadlineError } = await supabase
      .from("bookings")
      .update({ payment_deadline: null })
      .eq("id", body.bookingId)
      .contains("booking_details", { subjectPricingStatus: "admin_confirmation" });
    if (deadlineError) {
      console.error("[Outdoor schedule review] Gagal menahan tenggat harga pending:", deadlineError);
      return NextResponse.json(
        { error: "Jadwal diperbarui, tetapi tenggat pembayaran belum dapat ditahan." },
        { status: 500 },
      );
    }
  }

  return NextResponse.json({ success: Boolean(data) });
}
