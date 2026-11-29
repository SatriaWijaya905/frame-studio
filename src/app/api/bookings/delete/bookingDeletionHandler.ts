import type { SupabaseClient } from "@supabase/supabase-js";
import {
  COMPLETED_BOOKING_DELETE_ERROR,
  isBookingProtectedFromDeletion,
} from "@/utils/bookingDeletion";

const ALLOWED_ADMIN_ROLES = new Set(["admin_transaksi", "super_admin"]);

function getTrustedAdminRoles(user: {
  app_metadata?: Record<string, unknown> | null;
}): string[] {
  const appMetadata = user.app_metadata;
  if (!appMetadata || typeof appMetadata !== "object") return [];

  const roles: string[] = [];
  if (
    typeof appMetadata.role === "string" &&
    ALLOWED_ADMIN_ROLES.has(appMetadata.role)
  ) {
    roles.push(appMetadata.role);
  }
  if (Array.isArray(appMetadata.roles)) {
    for (const role of appMetadata.roles) {
      if (
        typeof role === "string" &&
        ALLOWED_ADMIN_ROLES.has(role) &&
        !roles.includes(role)
      ) {
        roles.push(role);
      }
    }
  }
  return roles;
}

type SupabaseClientFactory = (token: string) => SupabaseClient;

export function createBookingDeletionHandler(
  createSupabaseClient: SupabaseClientFactory,
) {
  return async function POST(request: Request) {
    const authorization = request.headers.get("Authorization");
    const token = authorization?.startsWith("Bearer ")
      ? authorization.slice("Bearer ".length).trim()
      : "";
    if (!token) {
      return Response.json({ error: "Anda harus login terlebih dahulu." }, { status: 401 });
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return Response.json({ error: "Request body tidak valid." }, { status: 400 });
    }
    if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
      return Response.json({ error: "Request body tidak valid." }, { status: 400 });
    }
    const bookingId =
      typeof (rawBody as Record<string, unknown>).bookingId === "string"
        ? ((rawBody as Record<string, string>).bookingId).trim()
        : "";
    if (!bookingId) {
      return Response.json({ error: "Booking yang valid wajib dipilih." }, { status: 422 });
    }

    const supabase = createSupabaseClient(token);
    const { data: authData, error: authError } = await supabase.auth.getUser(token);
    if (authError || !authData.user) {
      return Response.json({ error: "Sesi login tidak valid." }, { status: 401 });
    }

    const trustedAdminRoles = getTrustedAdminRoles(authData.user);
    let isAdmin = false;
    if (trustedAdminRoles.length > 0) {
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", authData.user.id)
        .maybeSingle();
      const profileRole = typeof profile?.role === "string" ? profile.role : "";
      if (profileError) {
        console.error("[Delete Booking] Gagal memverifikasi role admin:", profileError);
        return Response.json(
          { error: "Gagal memverifikasi hak akses pengguna." },
          { status: 500 },
        );
      }
      if (!ALLOWED_ADMIN_ROLES.has(profileRole) || !trustedAdminRoles.includes(profileRole)) {
        return Response.json({ error: "Akses admin tidak valid." }, { status: 403 });
      }
      isAdmin = true;
    }

    const { data: booking, error: bookingError } = await supabase
      .from("bookings")
      .select("id, user_id, booking_status, payment_status")
      .eq("id", bookingId)
      .maybeSingle();
    if (bookingError) {
      console.error("[Delete Booking] Gagal membaca booking:", bookingError);
      return Response.json({ error: "Gagal membaca booking. Silakan coba lagi." }, { status: 500 });
    }
    if (!booking) {
      return Response.json({ error: "Booking tidak ditemukan." }, { status: 404 });
    }
    if (!isAdmin && booking.user_id !== authData.user.id) {
      return Response.json(
        { error: "Anda hanya boleh menghapus booking milik sendiri." },
        { status: 403 },
      );
    }
    if (isBookingProtectedFromDeletion(booking.booking_status, booking.payment_status)) {
      return Response.json(
        { error: COMPLETED_BOOKING_DELETE_ERROR },
        { status: 409 },
      );
    }

    const { error: paymentDeleteError } = await supabase
      .from("payments")
      .delete()
      .eq("booking_id", bookingId);
    if (paymentDeleteError) {
      console.error("[Delete Booking] Gagal menghapus data pembayaran:", paymentDeleteError);
      return Response.json(
        { error: "Gagal menghapus transaksi terkait. Silakan coba lagi." },
        { status: 500 },
      );
    }

    let bookingDeleteQuery = supabase
      .from("bookings")
      .delete()
      .eq("id", bookingId);
    bookingDeleteQuery =
      booking.booking_status === null
        ? bookingDeleteQuery.is("booking_status", null)
        : bookingDeleteQuery.eq("booking_status", booking.booking_status);
    bookingDeleteQuery =
      booking.payment_status === null
        ? bookingDeleteQuery.is("payment_status", null)
        : bookingDeleteQuery.eq("payment_status", booking.payment_status);
    const { data: deletedBooking, error: bookingDeleteError } = await bookingDeleteQuery
      .select("id")
      .maybeSingle();

    if (bookingDeleteError) {
      console.error("[Delete Booking] Gagal menghapus booking:", bookingDeleteError);
      return Response.json({ error: "Gagal menghapus booking. Silakan coba lagi." }, { status: 500 });
    }
    if (!deletedBooking) {
      const { data: currentBooking, error: currentBookingError } = await supabase
        .from("bookings")
        .select("booking_status, payment_status")
        .eq("id", bookingId)
        .maybeSingle();
      if (currentBookingError) {
        console.error("[Delete Booking] Gagal memeriksa status terbaru:", currentBookingError);
        return Response.json({ error: "Gagal memeriksa status booking." }, { status: 500 });
      }
      if (isBookingProtectedFromDeletion(currentBooking?.booking_status, currentBooking?.payment_status)) {
        return Response.json(
          { error: COMPLETED_BOOKING_DELETE_ERROR },
          { status: 409 },
        );
      }
      return Response.json(
        { error: "Status booking berubah. Muat ulang data sebelum menghapus." },
        { status: 409 },
      );
    }

    return Response.json({ success: true });
  };
}
