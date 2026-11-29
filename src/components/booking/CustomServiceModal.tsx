"use client";

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Loader2, MessageSquare, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  buildContactMessagePayload,
  submitContactMessage,
  validateCustomConsultationForm,
  type CustomConsultationInput,
} from '@/services/contactMessageService';

export interface CustomServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCustomerData?: {
    name?: string;
    email?: string;
    whatsapp?: string;
    date?: string;
  };
  initialConsultationData?: {
    customServiceType?: string;
    description?: string;
  };
}

export default function CustomServiceModal({
  isOpen,
  onClose,
  initialCustomerData,
  initialConsultationData,
}: CustomServiceModalProps) {
  const isAddonConsultation = Boolean(initialConsultationData?.customServiceType);
  const [formValues, setFormValues] = useState<CustomConsultationInput>(() => ({
    name: initialCustomerData?.name?.trim() || '',
    email: initialCustomerData?.email?.trim() || '',
    whatsapp: initialCustomerData?.whatsapp?.trim() || '',
    date: initialCustomerData?.date?.trim() || '',
    customServiceType: initialConsultationData?.customServiceType?.trim() || '',
    description: initialConsultationData?.description?.trim() || '',
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  const handleFieldChange = (
    field: keyof CustomConsultationInput,
    value: string,
  ) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (submitState?.type === 'error') {
      setSubmitState(null);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitState(null);

    const validationErrors = validateCustomConsultationForm(formValues);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const payload = buildContactMessagePayload({
        name: formValues.name,
        email: formValues.email,
        whatsapp: formValues.whatsapp,
        date: formValues.date,
        service: 'Layanan Khusus',
        customServiceType: formValues.customServiceType,
        message: formValues.description,
        source: 'booking_modal',
      });

      const { error } = await submitContactMessage(payload);
      if (error) {
        setSubmitState({
          type: 'error',
          message: 'Pesan gagal dikirim. Silakan periksa koneksi Anda dan coba lagi.',
        });
        return;
      }

      setSubmitState({
        type: 'success',
        message:
          'Permintaan konsultasi berhasil dikirim. Tim Frame Studio akan segera menghubungi Anda.',
      });
      setFormValues((prev) => ({
        ...prev,
        customServiceType: '',
        description: '',
      }));
    } catch {
      setSubmitState({
        type: 'error',
        message: 'Terjadi kesalahan saat mengirim pesan. Silakan coba lagi.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="custom-service-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => {
              if (!isSubmitting) onClose();
            }}
            className="fixed inset-0 bg-[#111827]/55 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="relative z-10 flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-[20px] border border-[#E5E7EB] bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#E5E7EB]/70 px-6 py-5 sm:px-7">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C9A227]/12 text-[#9A7B1B]">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <div>
                  <span className="inline-block text-[10px] font-bold uppercase tracking-[0.16em] text-[#C9A227]">
                    {isAddonConsultation ? 'Konsultasi Add-on' : 'Layanan Khusus'}
                  </span>
                  <h2
                    id="custom-service-modal-title"
                    className="mt-0.5 text-lg font-bold tracking-tight text-[#111827] sm:text-xl"
                  >
                    {isAddonConsultation ? 'Konsultasi Kebutuhan Tambahan' : 'Konsultasi Layanan Khusus'}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#6B7280] sm:text-sm">
                    {isAddonConsultation
                      ? 'Tinjau dan sesuaikan kebutuhan add-on Anda sebelum mengirim konsultasi kepada admin Frame Studio.'
                      : 'Ceritakan kebutuhan fotografi Anda. Tim Frame Studio akan menghubungi Anda untuk konsultasi lebih lanjut.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-label="Tutup modal"
                disabled={isSubmitting}
                onClick={onClose}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#6B7280] transition-colors hover:bg-[#F3F4F6] hover:text-[#111827] disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <form
              onSubmit={handleSubmit}
              className="flex-1 space-y-4 overflow-y-auto px-6 py-5 sm:px-7"
            >
              {submitState && (
                <div
                  role="status"
                  className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
                    submitState.type === 'success'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-red-200 bg-red-50 text-red-700'
                  }`}
                >
                  {submitState.type === 'success' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  )}
                  <span>{submitState.message}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="modal-custom-name"
                    className="mb-1.5 block text-[13px] font-semibold text-[#374151]"
                  >
                    Nama Lengkap <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="modal-custom-name"
                    name="name"
                    value={formValues.name}
                    onChange={(e) => handleFieldChange('name', e.target.value)}
                    placeholder="Nama lengkap Anda"
                    className={`h-10 rounded-xl border-[#E5E7EB] bg-white ${
                      errors.name ? 'border-red-500' : ''
                    }`}
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-red-500">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="modal-custom-email"
                    className="mb-1.5 block text-[13px] font-semibold text-[#374151]"
                  >
                    Email <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="modal-custom-email"
                    name="email"
                    type="email"
                    value={formValues.email}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    placeholder="nama@email.com"
                    className={`h-10 rounded-xl border-[#E5E7EB] bg-white ${
                      errors.email ? 'border-red-500' : ''
                    }`}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-500">{errors.email}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="modal-custom-whatsapp"
                    className="mb-1.5 block text-[13px] font-semibold text-[#374151]"
                  >
                    Nomor WhatsApp <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="modal-custom-whatsapp"
                    name="whatsapp"
                    value={formValues.whatsapp}
                    onChange={(e) =>
                      handleFieldChange('whatsapp', e.target.value)
                    }
                    placeholder="08123456789"
                    className={`h-10 rounded-xl border-[#E5E7EB] bg-white ${
                      errors.whatsapp ? 'border-red-500' : ''
                    }`}
                  />
                  {errors.whatsapp && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.whatsapp}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="modal-custom-date"
                    className="mb-1.5 block text-[13px] font-semibold text-[#374151]"
                  >
                    Tanggal Pemotretan{' '}
                    <span className="font-normal text-[#9CA3AF]">(Opsional)</span>
                  </label>
                  <Input
                    id="modal-custom-date"
                    name="date"
                    type="date"
                    value={formValues.date}
                    onChange={(e) => handleFieldChange('date', e.target.value)}
                    className="h-10 rounded-xl border-[#E5E7EB] bg-white"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="modal-custom-service-type"
                  className="mb-1.5 block text-[13px] font-semibold text-[#374151]"
                >
                  Jenis atau Kebutuhan Fotografi Khusus{' '}
                  <span className="text-red-500">*</span>
                </label>
                <Input
                  id="modal-custom-service-type"
                  name="customServiceType"
                  value={formValues.customServiceType}
                  onChange={(e) =>
                    handleFieldChange('customServiceType', e.target.value)
                  }
                  placeholder="Contoh: Foto produk makanan, fotografi interior, dokumentasi komunitas"
                  className={`h-10 rounded-xl border-[#E5E7EB] bg-white ${
                    errors.customServiceType ? 'border-red-500' : ''
                  }`}
                />
                {errors.customServiceType && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.customServiceType}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="modal-custom-description"
                  className="mb-1.5 block text-[13px] font-semibold text-[#374151]"
                >
                  Deskripsi Kebutuhan <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="modal-custom-description"
                  name="description"
                  rows={4}
                  value={formValues.description}
                  onChange={(e) =>
                    handleFieldChange('description', e.target.value)
                  }
                  placeholder="Jelaskan konsep, lokasi, perkiraan jumlah foto, atau kebutuhan khusus lainnya..."
                  className={`flex w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#C9A227]/20 ${
                    errors.description ? 'border-red-500' : 'border-[#E5E7EB]'
                  }`}
                />
                {errors.description && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.description}
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse gap-2.5 border-t border-[#E5E7EB]/70 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={onClose}
                  className="inline-flex items-center justify-center rounded-xl border border-[#E5E7EB] bg-white px-5 py-2.5 text-sm font-semibold text-[#374151] transition-colors hover:bg-[#F9FAFB] disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#111827] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#C9A227] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Mengirim...</span>
                    </>
                  ) : (
                    <span>Kirim Pesan</span>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
