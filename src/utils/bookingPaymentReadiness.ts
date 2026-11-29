import {
  isBookingDetailsSnapshot,
  type BookingDetailsSnapshot,
} from "./bookingDetails";

type BookingPaymentFields = {
  booking_details?: unknown;
  total_price?: unknown;
  dp_amount?: unknown;
  remaining_amount?: unknown;
  payment_deadline?: unknown;
};

export type BookingPaymentReadiness =
  | { ready: true }
  | { ready: false; reason: string; waitingForPriceConfirmation: boolean };

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function amountMatches(value: unknown, expected: number): boolean {
  return Number.isSafeInteger(Number(value)) && Number(value) === expected;
}

export function resolveBookingPaymentReadiness(
  booking: BookingPaymentFields,
): BookingPaymentReadiness {
  const rawDetails = booking.booking_details;
  if (rawDetails === null || rawDetails === undefined) {
    return { ready: true };
  }

  if (!isRecord(rawDetails)) {
    return {
      ready: false,
      reason: "Rincian harga booking tidak valid. Hubungi admin.",
      waitingForPriceConfirmation: false,
    };
  }

  if (rawDetails.subjectPricingStatus === "admin_confirmation") {
    return {
      ready: false,
      reason: "Menunggu Konfirmasi Harga. Admin akan menghubungi pelanggan untuk mengonfirmasi total biaya.",
      waitingForPriceConfirmation: true,
    };
  }

  if (!isBookingDetailsSnapshot(rawDetails)) {
    return {
      ready: false,
      reason: "Rincian harga booking tidak valid. Hubungi admin.",
      waitingForPriceConfirmation: false,
    };
  }

  const snapshot: BookingDetailsSnapshot = rawDetails;
  const hasPricingStatus = snapshot.subjectPricingStatus !== undefined;
  if (
    hasPricingStatus &&
    (!amountMatches(booking.total_price, snapshot.total) ||
      !amountMatches(booking.dp_amount, snapshot.dpAmount) ||
      !amountMatches(booking.remaining_amount, snapshot.remainingAmount))
  ) {
    return {
      ready: false,
      reason: "Nominal pembayaran belum konsisten dengan rincian booking. Hubungi admin.",
      waitingForPriceConfirmation: false,
    };
  }

  if (
    snapshot.subjectPricingStatus === "confirmed" &&
    (typeof booking.payment_deadline !== "string" ||
      !Number.isFinite(new Date(booking.payment_deadline).getTime()))
  ) {
    return {
      ready: false,
      reason: "Batas waktu pembayaran belum tersedia. Hubungi admin.",
      waitingForPriceConfirmation: false,
    };
  }

  return { ready: true };
}
