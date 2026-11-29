export const COMPLETED_BOOKING_DELETE_ERROR =
  "Booking yang sudah lunas atau selesai tidak dapat dihapus karena merupakan riwayat transaksi.";

export function isCompletedBookingStatus(status: unknown): boolean {
  return typeof status === "string" && status.trim().toLowerCase() === "selesai";
}

export function isPaidBookingStatus(paymentStatus: unknown): boolean {
  return typeof paymentStatus === "string" && paymentStatus.trim().toLowerCase() === "lunas";
}

export function isBookingProtectedFromDeletion(
  bookingStatus: unknown,
  paymentStatus: unknown,
): boolean {
  return isCompletedBookingStatus(bookingStatus) || isPaidBookingStatus(paymentStatus);
}
