const SUBJECT_LABELS: Record<string, string> = {
  wedding: "Orang/Peserta",
  prewedding: "Orang/Peserta",
  wisuda: "Orang/Peserta",
  keluarga: "Anggota Keluarga",
  "personal-branding": "Orang",
  korporat: "Peserta",
  event: "Peserta",
  "produk-umkm": "Produk",
  "pas-foto": "Orang",
};

export function getSubjectLabel(serviceSlug: string): string {
  return SUBJECT_LABELS[serviceSlug] ?? "Orang/Peserta";
}

export function getPackageSubjectLimit(
  features: readonly string[] | null | undefined,
  serviceSlug: string,
): number | null {
  if (!Array.isArray(features)) return 1;

  const subjectPattern =
    serviceSlug === "produk-umkm"
      ? /jenis\s+produk/i
      : /(?:orang|peserta)/i;
  for (const feature of features) {
    const match = feature.match(/maksimal\s+(\d+)\s+(.+)/i);
    if (!match || !subjectPattern.test(match[2])) continue;
    const limit = Number(match[1]);
    if (Number.isSafeInteger(limit) && limit > 0) return limit;
  }
  if (
    serviceSlug === "pas-foto" &&
    features.some((feature) => /\bsesi\s+pemotretan\s+satu\s+orang\b/i.test(feature))
  ) {
    return 1;
  }
  return 1;
}
