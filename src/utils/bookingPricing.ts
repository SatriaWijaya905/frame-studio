import {
  BOOKING_ADDONS,
  type BookingAddon,
} from "@/data/bookingAddons";
import { calculatePaymentBreakdown } from "@/constants/payment";
import { getPackageSubjectLimit, getSubjectLabel } from "@/utils/packageDetails";

export interface BookingAddonSelection {
  id: string;
  quantity: number;
}

export interface PricedBookingAddon extends BookingAddonSelection {
  label: string;
  unitLabel: string;
  unitPrice: number;
  subtotal: number;
}

export type SubjectPricingStatus = "included" | "priced" | "admin_confirmation";

export interface SubjectPricingResolution {
  status: SubjectPricingStatus;
  requestedCount: number;
  includedCount: number | null;
  extraCount: number;
  extraSubtotal: number;
  note: string;
}

export type AddonResolution =
  | {
      ok: true;
      addons: PricedBookingAddon[];
      subtotal: number;
      subjectPricing: SubjectPricingResolution;
    }
  | { ok: false; error: string };

function isIncludedInPackage(
  addon: BookingAddon,
  packageFeatures: readonly string[],
): boolean {
  const normalizedFeatures = packageFeatures.map((feature) => feature.toLowerCase());
  return addon.includedFeatureGroups?.some((featureGroup) =>
    normalizedFeatures.some((feature) =>
      featureGroup.every((term) => feature.includes(term.toLowerCase())),
    ),
  ) ?? false;
}

export function getAvailableBookingAddons(
  serviceSlug: string,
  packageId: string,
  packageFeatures: readonly string[] = [],
  catalog: readonly BookingAddon[] = BOOKING_ADDONS,
): BookingAddon[] {
  const includedSubjectCount = getPackageSubjectLimit(packageFeatures, serviceSlug);
  return catalog.filter(
    (addon) =>
      addon.isActive &&
      addon.serviceSlugs.includes(serviceSlug) &&
      (!addon.packageIds || addon.packageIds.includes(packageId)) &&
      (!addon.requiresIncludedSubjectCount || includedSubjectCount !== null) &&
      !isIncludedInPackage(addon, packageFeatures),
  );
}

export function resolveSubjectPricing(
  serviceSlug: string,
  packageId: string,
  packageFeatures: readonly string[],
  subjectCount: number,
  catalog: readonly BookingAddon[] = BOOKING_ADDONS,
): { ok: true; pricing: SubjectPricingResolution } | { ok: false; error: string } {
  if (!Number.isSafeInteger(subjectCount) || subjectCount < 1) {
    return { ok: false, error: "Jumlah harus berupa bilangan bulat minimal 1." };
  }

  const includedCount = getPackageSubjectLimit(packageFeatures, serviceSlug);
  const extraSubjectAddon = getAvailableBookingAddons(
    serviceSlug,
    packageId,
    packageFeatures,
    catalog,
  ).find((addon) => addon.pricingMode === "per_extra_subject");
  if (extraSubjectAddon && (!Number.isSafeInteger(extraSubjectAddon.price) || extraSubjectAddon.price <= 0)) {
    return { ok: false, error: `Tarif tambahan "${extraSubjectAddon.label}" belum valid.` };
  }
  if (includedCount === null) {
    return {
      ok: true,
      pricing: {
        status: "admin_confirmation",
        requestedCount: subjectCount,
        includedCount: null,
        extraCount: 0,
        extraSubtotal: 0,
        note: `Jumlah ${getSubjectLabel(serviceSlug)} yang dimasukkan adalah permintaan pelanggan. Batas paket belum ditentukan; jumlah dan biaya akhir akan dikonfirmasi admin. Biaya tambahan belum dimasukkan ke perhitungan.`,
      },
    };
  }

  const extraCount = Math.max(0, subjectCount - includedCount);
  if (extraCount === 0) {
    const aboveLimitNote = extraSubjectAddon
      ? ` Jumlah di atas batas akan dihitung dengan tarif draft ${new Intl.NumberFormat("id-ID").format(extraSubjectAddon.price)} per orang.`
      : "";
    return {
      ok: true,
      pricing: {
        status: "included",
        requestedCount: subjectCount,
        includedCount,
        extraCount: 0,
        extraSubtotal: 0,
        note: `Paket mencakup hingga ${includedCount} ${getSubjectLabel(serviceSlug).toLowerCase()}.${aboveLimitNote}`,
      },
    };
  }

  if (!extraSubjectAddon) {
    return {
      ok: true,
      pricing: {
        status: "admin_confirmation",
        requestedCount: subjectCount,
        includedCount,
        extraCount,
        extraSubtotal: 0,
        note: `Paket mencakup hingga ${includedCount} ${getSubjectLabel(serviceSlug).toLowerCase()}. Jumlah ${extraCount} di atas batas adalah permintaan pelanggan dan perlu dikonfirmasi admin; tarif tambahan layanan ini belum dikonfigurasi, sehingga belum dimasukkan ke perhitungan.`,
      },
    };
  }
  const extraSubtotal = extraSubjectAddon.price * extraCount;
  if (!Number.isSafeInteger(extraSubtotal)) {
    return { ok: false, error: "Subtotal jumlah tambahan tidak valid." };
  }
  return {
    ok: true,
    pricing: {
      status: "priced",
      requestedCount: subjectCount,
      includedCount,
      extraCount,
      extraSubtotal,
      note: `Paket mencakup hingga ${includedCount} ${getSubjectLabel(serviceSlug).toLowerCase()}. ${extraCount} tambahan dihitung dengan tarif draft ${new Intl.NumberFormat("id-ID").format(extraSubjectAddon.price)} per orang.`,
    },
  };
}

function addPricedAddon(
  target: PricedBookingAddon[],
  addon: BookingAddon,
  quantity: number,
): string | null {
  if (!Number.isSafeInteger(addon.price) || addon.price < 0) {
    return `Harga add-on "${addon.label}" belum valid.`;
  }
  if (!Number.isSafeInteger(quantity) || quantity < 1) {
    return `Kuantitas add-on "${addon.label}" tidak valid.`;
  }
  const subtotal = addon.price * quantity;
  if (!Number.isSafeInteger(subtotal)) {
    return `Subtotal add-on "${addon.label}" tidak valid.`;
  }
  target.push({
    id: addon.id,
    label: addon.label,
    unitLabel: addon.unitLabel,
    unitPrice: addon.price,
    quantity,
    subtotal,
  });
  return null;
}

export function resolveBookingAddons(
  serviceSlug: string,
  packageId: string,
  selections: unknown,
  options: {
    packageFeatures?: readonly string[];
    subjectCount?: number;
    catalog?: readonly BookingAddon[];
  } = {},
): AddonResolution {
  if (!Array.isArray(selections)) {
    return { ok: false, error: "Pilihan add-on tidak valid." };
  }
  const packageFeatures = options.packageFeatures ?? [];
  const subjectCount = options.subjectCount ?? 1;
  if (!Number.isSafeInteger(subjectCount) || subjectCount < 1) {
    return { ok: false, error: "Jumlah orang atau produk tidak valid." };
  }
  const subjectPricingResult = resolveSubjectPricing(
    serviceSlug,
    packageId,
    packageFeatures,
    subjectCount,
    options.catalog ?? BOOKING_ADDONS,
  );
  if (!subjectPricingResult.ok) return subjectPricingResult;

  const availableAddons = getAvailableBookingAddons(
    serviceSlug,
    packageId,
    packageFeatures,
    options.catalog ?? BOOKING_ADDONS,
  );
  const addons: PricedBookingAddon[] = [];
  const selectedIds = new Set<string>();
  const exclusiveGroups = new Set<string>();

  for (const selection of selections) {
    if (
      !selection ||
      typeof selection !== "object" ||
      typeof selection.id !== "string" ||
      !Number.isSafeInteger(selection.quantity) ||
      selection.quantity < 1
    ) {
      return { ok: false, error: "Kuantitas add-on tidak valid." };
    }

    if (selectedIds.has(selection.id)) {
      return { ok: false, error: "Add-on yang sama tidak boleh dikirim berulang." };
    }
    selectedIds.add(selection.id);

    const addon = availableAddons.find((item) => item.id === selection.id);
    if (!addon) {
      return { ok: false, error: "Add-on tidak tersedia untuk layanan atau paket ini." };
    }
    if (addon.pricingMode === "per_extra_subject") {
      return {
        ok: false,
        error: "Jumlah tambahan orang dihitung otomatis dari jumlah peserta dan fasilitas paket.",
      };
    }
    if (!addon.quantityAllowed && selection.quantity !== 1) {
      return { ok: false, error: "Add-on ini hanya dapat dipilih satu kali." };
    }
    const quantityLimit = addon.maxQuantity ??
      (addon.maxQuantityPerSubject ? subjectCount : undefined);
    if (quantityLimit !== undefined && selection.quantity > quantityLimit) {
      return { ok: false, error: "Kuantitas add-on melebihi batas yang tersedia." };
    }
    if (addon.exclusiveGroup && exclusiveGroups.has(addon.exclusiveGroup)) {
      return { ok: false, error: "Pilihan add-on tersebut tidak dapat digabungkan." };
    }
    if (addon.exclusiveGroup) exclusiveGroups.add(addon.exclusiveGroup);

    const error = addPricedAddon(addons, addon, selection.quantity);
    if (error) return { ok: false, error };
  }

  const extraSubjectAddon = availableAddons.find(
    (addon) => addon.pricingMode === "per_extra_subject",
  );
  if (subjectPricingResult.pricing.status === "priced" && extraSubjectAddon) {
    if (
      extraSubjectAddon.maxQuantity !== undefined &&
      subjectPricingResult.pricing.extraCount > extraSubjectAddon.maxQuantity
    ) {
      return { ok: false, error: "Tambahan orang melebihi batas yang tersedia." };
    }
    const error = addPricedAddon(
      addons,
      extraSubjectAddon,
      subjectPricingResult.pricing.extraCount,
    );
    if (error) return { ok: false, error };
  }

  const subtotal = addons.reduce((total, addon) => total + addon.subtotal, 0);
  if (!Number.isSafeInteger(subtotal)) {
    return { ok: false, error: "Subtotal add-on tidak valid." };
  }
  return {
    ok: true,
    addons,
    subtotal,
    subjectPricing: subjectPricingResult.pricing,
  };
}

export function calculateBookingPrice(packagePrice: number, addonSubtotal: number) {
  if (
    !Number.isSafeInteger(packagePrice) ||
    packagePrice <= 0 ||
    !Number.isSafeInteger(addonSubtotal) ||
    addonSubtotal < 0
  ) {
    return null;
  }
  const total = packagePrice + addonSubtotal;
  if (!Number.isSafeInteger(total)) return null;
  return {
    packageSubtotal: packagePrice,
    addonSubtotal,
    ...calculatePaymentBreakdown(total),
  };
}
