import { supabase } from '@/lib/supabase';

export const CONTACT_REGULAR_SERVICES = [
  'Wedding',
  'Prewedding',
  'Wisuda',
  'Keluarga',
  'Personal Branding',
  'Produk & UMKM',
  'Pas Foto',
  'Korporat',
  'Event',
] as const;

export const CUSTOM_SERVICE_OPTION_VALUE = 'Lainnya / Layanan Khusus' as const;
export const CUSTOM_SERVICE_STORED_LABEL = 'Layanan Khusus' as const;

export const CONTACT_SERVICE_OPTIONS = [
  ...CONTACT_REGULAR_SERVICES,
  CUSTOM_SERVICE_OPTION_VALUE,
] as const;

export type ContactServiceOption = (typeof CONTACT_SERVICE_OPTIONS)[number];

export interface ContactMessageInsertPayload {
  name: string;
  email: string;
  whatsapp: string | null;
  shooting_date: string | null;
  service: string | null;
  message: string;
  status: 'Baru';
}

export interface ContactFormInput {
  name: string;
  email: string;
  whatsapp: string;
  service: string;
  customServiceType: string;
  date: string;
  message: string;
}

export interface CustomConsultationInput {
  name: string;
  email: string;
  whatsapp: string;
  date: string;
  customServiceType: string;
  description: string;
}

const EMAIL_REGEX = /\S+@\S+\.\S+/;

export function isCustomServiceSelection(service: string): boolean {
  return (
    service === CUSTOM_SERVICE_OPTION_VALUE ||
    service === CUSTOM_SERVICE_STORED_LABEL
  );
}

export function validateContactForm(
  input: ContactFormInput,
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!input.name.trim()) {
    errors.name = 'Nama lengkap wajib diisi';
  }
  if (!input.email.trim()) {
    errors.email = 'Email wajib diisi';
  } else if (!EMAIL_REGEX.test(input.email.trim())) {
    errors.email = 'Format email tidak valid';
  }
  if (!input.whatsapp.trim()) {
    errors.whatsapp = 'Nomor WhatsApp wajib diisi';
  }
  if (!input.service.trim()) {
    errors.service = 'Pilih jenis layanan';
  }
  if (
    isCustomServiceSelection(input.service) &&
    !input.customServiceType.trim()
  ) {
    errors.customServiceType = 'Jenis fotografi yang dibutuhkan wajib diisi';
  }
  if (!input.date.trim()) {
    errors.date = 'Tanggal pemotretan wajib diisi';
  }
  if (!input.message.trim()) {
    errors.message = isCustomServiceSelection(input.service)
      ? 'Deskripsi kebutuhan wajib diisi'
      : 'Pesan wajib diisi';
  }

  return errors;
}

export function validateCustomConsultationForm(
  input: CustomConsultationInput,
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!input.name.trim()) {
    errors.name = 'Nama lengkap wajib diisi';
  }
  if (!input.email.trim()) {
    errors.email = 'Email wajib diisi';
  } else if (!EMAIL_REGEX.test(input.email.trim())) {
    errors.email = 'Format email tidak valid';
  }
  if (!input.whatsapp.trim()) {
    errors.whatsapp = 'Nomor WhatsApp wajib diisi';
  }
  if (!input.customServiceType.trim()) {
    errors.customServiceType = 'Jenis atau kebutuhan fotografi khusus wajib diisi';
  }
  if (!input.description.trim()) {
    errors.description = 'Deskripsi kebutuhan wajib diisi';
  }

  return errors;
}

export function buildContactMessagePayload(params: {
  name: string;
  email: string;
  whatsapp: string;
  date?: string;
  service: string;
  customServiceType?: string;
  message: string;
  source: 'contact_page' | 'booking_modal';
}): ContactMessageInsertPayload {
  const isCustom =
    params.source === 'booking_modal' || isCustomServiceSelection(params.service);
  const customType = params.customServiceType?.trim() || '';
  const body = params.message.trim();

  const resolvedService = isCustom
    ? customType
      ? `${CUSTOM_SERVICE_STORED_LABEL} — ${customType}`
      : CUSTOM_SERVICE_STORED_LABEL
    : params.service.trim() || null;

  const resolvedMessage = isCustom
    ? [
        params.source === 'booking_modal'
          ? '[Konsultasi Layanan Khusus — Halaman Booking]'
          : '[Konsultasi Layanan Khusus — Halaman Kontak]',
        customType ? `Jenis Fotografi: ${customType}` : null,
        '',
        body,
      ]
        .filter((line) => line !== null)
        .join('\n')
    : body;

  return {
    name: params.name.trim(),
    email: params.email.trim(),
    whatsapp: params.whatsapp.trim() || null,
    shooting_date: params.date?.trim() || null,
    service: resolvedService,
    message: resolvedMessage,
    status: 'Baru',
  };
}

export async function submitContactMessage(
  payload: ContactMessageInsertPayload,
  client: typeof supabase = supabase,
): Promise<{ error: Error | null }> {
  const { error } = await client.from('contact_messages').insert(payload);

  if (error) {
    const errMsg =
      typeof error === 'object' && error !== null && 'message' in error
        ? String(
            (error as { message?: unknown }).message ||
              'Gagal mengirim pesan kontak.',
          )
        : 'Gagal mengirim pesan kontak.';
    return {
      error: error instanceof Error ? error : new Error(errMsg),
    };
  }

  return { error: null };
}

export function isSpecialServiceMessage(service: string | null | undefined): boolean {
  if (!service) return false;
  return service.startsWith(CUSTOM_SERVICE_STORED_LABEL);
}

export function parseSpecialServiceDisplay(service: string | null | undefined): {
  isSpecial: boolean;
  label: string;
  detail: string | null;
} {
  if (!service) {
    return { isSpecial: false, label: '-', detail: null };
  }
  if (!isSpecialServiceMessage(service)) {
    return { isSpecial: false, label: service, detail: null };
  }
  const separator = ' — ';
  const idx = service.indexOf(separator);
  if (idx === -1) {
    return { isSpecial: true, label: CUSTOM_SERVICE_STORED_LABEL, detail: null };
  }
  const detail = service.slice(idx + separator.length).trim();
  return {
    isSpecial: true,
    label: CUSTOM_SERVICE_STORED_LABEL,
    detail: detail || null,
  };
}
