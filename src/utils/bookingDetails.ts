import type { PricedBookingAddon } from "@/utils/bookingPricing";

export type BookingSubjectPricingStatus =
  | "included"
  | "priced"
  | "admin_confirmation"
  | "confirmed";

export interface BookingDetailsSnapshot {
  version: 1;
  subjectCount: number;
  subjectLabel: string;
  includedSubjectCount?: number;
  additionalSubjectCount?: number;
  additionalSubjectUnitPrice?: number;
  additionalSubjectSubtotal?: number;
  subjectPricingStatus?: BookingSubjectPricingStatus;
  subjectPricingNote?: string;
  adminConfirmedSubjectAmount?: number;
  package: {
    id: string;
    name: string;
    price: number;
    duration: string | null;
    features: string[];
  };
  addons: PricedBookingAddon[];
  packageSubtotal: number;
  addonSubtotal: number;
  total: number;
  dpAmount: number;
  remainingAmount: number;
}

export function isBookingDetailsSnapshot(value: unknown): value is BookingDetailsSnapshot {
  if (!value || typeof value !== "object") return false;
  const details = value as Partial<BookingDetailsSnapshot>;
  const packageDetails = details.package;
  const validPackage =
    packageDetails !== undefined &&
    packageDetails !== null &&
    typeof packageDetails === "object" &&
    typeof packageDetails.id === "string" &&
    typeof packageDetails.name === "string" &&
    Number.isSafeInteger(packageDetails.price) &&
    (typeof packageDetails.duration === "string" || packageDetails.duration === null) &&
    Array.isArray(packageDetails.features) &&
    packageDetails.features.every((feature) => typeof feature === "string");
  const validAddons = Array.isArray(details.addons) && details.addons.every((addon) =>
    Boolean(addon) &&
    typeof addon.id === "string" &&
    typeof addon.label === "string" &&
    typeof addon.unitLabel === "string" &&
    Number.isSafeInteger(addon.quantity) &&
    addon.quantity > 0 &&
    Number.isSafeInteger(addon.unitPrice) &&
    addon.unitPrice >= 0 &&
    Number.isSafeInteger(addon.subtotal) &&
    addon.subtotal >= 0
  );
  const validSubjectPricing =
    (details.subjectPricingStatus === undefined && details.subjectPricingNote === undefined) ||
    (["included", "priced", "admin_confirmation", "confirmed"].includes(
      details.subjectPricingStatus ?? "",
    ) && typeof details.subjectPricingNote === "string" && details.subjectPricingNote.length > 0);
  const validAdminConfirmedAmount =
    details.adminConfirmedSubjectAmount === undefined ||
    (Number.isSafeInteger(details.adminConfirmedSubjectAmount) &&
      details.adminConfirmedSubjectAmount >= 0);
  const additionalSubjectPricingFields = [
    details.includedSubjectCount,
    details.additionalSubjectCount,
    details.additionalSubjectUnitPrice,
    details.additionalSubjectSubtotal,
  ];
  const validAdditionalSubjectPricing =
    additionalSubjectPricingFields.every((field) => field === undefined) ||
    (Number.isSafeInteger(details.includedSubjectCount) &&
      (details.includedSubjectCount ?? 0) >= 0 &&
      Number.isSafeInteger(details.additionalSubjectCount) &&
      (details.additionalSubjectCount ?? 0) >= 0 &&
      Number.isSafeInteger(details.additionalSubjectUnitPrice) &&
      (details.additionalSubjectUnitPrice ?? 0) >= 0 &&
      Number.isSafeInteger(details.additionalSubjectSubtotal) &&
      (details.additionalSubjectSubtotal ?? 0) >= 0);
  return (
    details.version === 1 &&
    Number.isSafeInteger(details.subjectCount) &&
    (details.subjectCount ?? 0) > 0 &&
    typeof details.subjectLabel === "string" &&
    validSubjectPricing &&
    validAdminConfirmedAmount &&
    validAdditionalSubjectPricing &&
    validPackage &&
    validAddons &&
    Number.isSafeInteger(details.packageSubtotal) &&
    Number.isSafeInteger(details.addonSubtotal) &&
    Number.isSafeInteger(details.total) &&
    Number.isSafeInteger(details.dpAmount) &&
    Number.isSafeInteger(details.remainingAmount)
  );
}

export function isMissingBookingDetailsColumn(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const candidate = error as { code?: unknown; message?: unknown };
  return (
    candidate.code === "42703" ||
    candidate.code === "PGRST204" ||
    (typeof candidate.message === "string" &&
      candidate.message.includes("booking_details"))
  );
}
