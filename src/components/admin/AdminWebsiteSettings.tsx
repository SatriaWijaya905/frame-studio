"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import {
  Building2,
  Phone,
  Mail,
  MapPin,
  Clock,
  Image as ImageIcon,
  FileText,
  Globe,
  AtSign,
  ExternalLink,
  Info,
  ChevronDown,
  ChevronUp,
  Upload,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

// ─── Types ───────────────────────────────────────────────────────────────────

interface OperatingDay {
  label: string;
  open: string;
  close: string;
  isOpen: boolean;
}

interface WebsiteSettings {
  studio_name: string;
  studio_desc: string;
  studio_address: string;
  studio_city: string;
  studio_province: string;
  studio_country: string;
  contact_wa: string;
  contact_phone: string;
  contact_email: string;
  contact_instagram: string;
  maps_url: string;
  logo_url: string | null;
  favicon_url: string | null;
  footer_copyright: string;
  footer_desc: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const inputClass =
  "w-full rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-3 text-sm text-[#111827] placeholder-[#9CA3AF] outline-none transition focus:border-[#D4AF37] focus:bg-white focus:ring-2 focus:ring-[#D4AF37]/20 disabled:cursor-not-allowed disabled:opacity-60";

const labelClass =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#6B7280]";

const textareaClass =
  "w-full rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-3 text-sm text-[#111827] placeholder-[#9CA3AF] outline-none transition focus:border-[#D4AF37] focus:bg-white focus:ring-2 focus:ring-[#D4AF37]/20 resize-none disabled:cursor-not-allowed disabled:opacity-60";

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionCard({
  icon,
  title,
  subtitle,
  children,
  collapsible = false,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  collapsible?: boolean;
}) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="rounded-2xl border border-[#E5E7EB] bg-white shadow-sm overflow-hidden">
      <div
        className={`flex items-center justify-between px-6 py-5 border-b border-[#F3F4F6] ${collapsible ? "cursor-pointer select-none hover:bg-[#FAFAFA] transition-colors" : ""}`}
        onClick={collapsible ? () => setCollapsed((p) => !p) : undefined}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#111827]/5 text-[#111827]">
            {icon}
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#111827]">{title}</h2>
            {subtitle && (
              <p className="text-xs text-[#9CA3AF] mt-0.5">{subtitle}</p>
            )}
          </div>
        </div>
        {collapsible && (
          <span className="text-[#9CA3AF]">
            {collapsed ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronUp className="h-4 w-4" />
            )}
          </span>
        )}
      </div>
      {!collapsed && <div className="px-6 py-6">{children}</div>}
    </div>
  );
}

function FieldGroup({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">{children}</div>;
}

function Field({
  id,
  label,
  children,
  span = 1,
}: {
  id?: string;
  label: string;
  children: React.ReactNode;
  span?: 1 | 2;
}) {
  return (
    <div className={span === 2 ? "sm:col-span-2" : ""}>
      {id ? (
        <label htmlFor={id} className={labelClass}>
          {label}
        </label>
      ) : (
        <p className={labelClass}>{label}</p>
      )}
      {children}
    </div>
  );
}

// ─── Operating Hours Table ───────────────────────────────────────────────────

function OperatingHoursTable({
  days,
  onChange,
  disabled,
}: {
  days: OperatingDay[];
  onChange: (index: number, field: keyof OperatingDay, value: string | boolean) => void;
  disabled: boolean;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E7EB]">
      <div className="grid grid-cols-[100px_1fr_1fr_72px] gap-3 bg-[#F9FAFB] px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">
        <span>Hari</span>
        <span>Buka</span>
        <span>Tutup</span>
        <span className="text-center">Status</span>
      </div>
      {days.map((day, i) => (
        <div
          key={day.label}
          className={`grid grid-cols-[100px_1fr_1fr_72px] items-center gap-3 border-t border-[#F3F4F6] px-4 py-3 transition-colors ${
            !day.isOpen ? "bg-[#FAFAFA]" : "bg-white"
          }`}
        >
          <span
            className={`text-sm font-semibold ${
              day.isOpen ? "text-[#111827]" : "text-[#9CA3AF]"
            }`}
          >
            {day.label}
          </span>
          <input
            type="time"
            value={day.open}
            disabled={disabled || !day.isOpen}
            onChange={(e) => onChange(i, "open", e.target.value)}
            className={`${inputClass} py-2`}
          />
          <input
            type="time"
            value={day.close}
            disabled={disabled || !day.isOpen}
            onChange={(e) => onChange(i, "close", e.target.value)}
            className={`${inputClass} py-2`}
          />
          <div className="flex justify-center">
            <button
              type="button"
              disabled={disabled}
              onClick={() => onChange(i, "isOpen", !day.isOpen)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full border-2 transition-colors duration-200 focus:outline-none disabled:cursor-not-allowed ${
                day.isOpen
                  ? "border-[#D4AF37] bg-[#D4AF37]"
                  : "border-[#E5E7EB] bg-[#E5E7EB]"
              }`}
              aria-label={`Toggle ${day.label}`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${
                  day.isOpen ? "translate-x-[22px]" : "translate-x-[2px]"
                }`}
              />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

const INITIAL_DAYS: OperatingDay[] = [
  { label: "Senin", open: "08:00", close: "20:00", isOpen: true },
  { label: "Selasa", open: "08:00", close: "20:00", isOpen: true },
  { label: "Rabu", open: "08:00", close: "20:00", isOpen: true },
  { label: "Kamis", open: "08:00", close: "20:00", isOpen: true },
  { label: "Jumat", open: "08:00", close: "20:00", isOpen: true },
  { label: "Sabtu", open: "08:00", close: "20:00", isOpen: true },
  { label: "Minggu", open: "09:00", close: "20:00", isOpen: true },
];

export default function AdminWebsiteSettings() {
  const [settings, setSettings] = useState<WebsiteSettings>({
    studio_name: "Frame Studio",
    studio_desc: "",
    studio_address: "",
    studio_city: "Malang",
    studio_province: "Jawa Timur",
    studio_country: "Indonesia",
    contact_wa: "+62 895-0559-1122",
    contact_phone: "",
    contact_email: "hello@framestudio.com",
    contact_instagram: "",
    maps_url: "https://www.google.com/maps?q=Malang%2C%20Jawa%20Timur%2C%20Indonesia",
    logo_url: null,
    favicon_url: null,
    footer_copyright: "© 2026 Frame Studio. All Rights Reserved.",
    footer_desc: "",
  });

  const [operatingDays, setOperatingDays] = useState<OperatingDay[]>(INITIAL_DAYS);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // ── Logo Upload State ────────────────────────────────────────────────────────
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [logoMessage, setLogoMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data, error } = await supabase
          .from("website_settings")
          .select("*")
          .eq("is_singleton", true)
          .maybeSingle();

        if (error) throw error;

        if (data) {
          setSettings({
            studio_name: data.studio_name || "Frame Studio",
            studio_desc: data.studio_desc || "",
            studio_address: data.studio_address || "",
            studio_city: data.studio_city || "Malang",
            studio_province: data.studio_province || "Jawa Timur",
            studio_country: data.studio_country || "Indonesia",
            contact_wa: "+62 895 0559 1122",
            contact_phone: data.contact_phone || "",
            contact_email: data.contact_email || "",
            contact_instagram: data.contact_instagram || "",
            maps_url: data.maps_url || "",
            logo_url: data.logo_url,
            favicon_url: data.favicon_url,
            footer_copyright: data.footer_copyright || "© 2026 Frame Studio. All Rights Reserved.",
            footer_desc: data.footer_desc || "",
          });

          // Sync logo preview from saved URL
          if (data.logo_url) {
            setLogoPreview(data.logo_url);
          }

          if (data.operating_hours && Array.isArray(data.operating_hours)) {
            setOperatingDays(data.operating_hours as OperatingDay[]);
          }
        }
      } catch (err: unknown) {
        console.error("Error fetching settings:", err);
        const errMessage = err instanceof Error ? err.message : "Koneksi database gagal.";
        setMessage({
          type: "error",
          text: `Gagal mengambil data pengaturan: ${errMessage}`,
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    if (name) {
      setSettings((prev) => ({ ...prev, [name]: value }));
    }
  };

  // ── Logo File Picker ─────────────────────────────────────────────────────────
  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type
    if (!file.type.startsWith("image/")) {
      setLogoMessage({ type: "error", text: "File harus berupa gambar (PNG, JPG, SVG, dll)." });
      return;
    }
    // Validate size (5 MB)
    if (file.size > 5 * 1024 * 1024) {
      setLogoMessage({ type: "error", text: "Ukuran file maksimal 5 MB." });
      return;
    }

    setLogoMessage(null);
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleLogoClear = () => {
    setLogoFile(null);
    setLogoPreview(settings.logo_url ?? null);
    setLogoMessage(null);
    if (logoInputRef.current) logoInputRef.current.value = "";
  };

  // ── Logo Upload to Supabase Storage ─────────────────────────────────────────
  const handleLogoUpload = async () => {
    if (!logoFile) return;

    setIsUploadingLogo(true);
    setLogoMessage(null);

    try {
      const ext = logoFile.name.split(".").pop() ?? "png";
      const storagePath = `logo/frame-studio.${ext}`;

      // Upsert: overwrite if exists
      const { error: uploadError } = await supabase.storage
        .from("branding")
        .upload(storagePath, logoFile, {
          upsert: true,
          contentType: logoFile.type,
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from("branding")
        .getPublicUrl(storagePath);

      const publicUrl = urlData.publicUrl;

      // Save to website_settings
      const { error: dbError } = await supabase
        .from("website_settings")
        .update({ logo_url: publicUrl, updated_at: new Date().toISOString() })
        .eq("is_singleton", true);

      if (dbError) throw dbError;

      // Update local state
      setSettings((prev) => ({ ...prev, logo_url: publicUrl }));
      setLogoPreview(publicUrl);
      setLogoFile(null);
      if (logoInputRef.current) logoInputRef.current.value = "";
      setLogoMessage({ type: "success", text: "Logo berhasil diupload dan disimpan!" });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Upload gagal.";
      setLogoMessage({ type: "error", text: `Gagal upload logo: ${msg}` });
    } finally {
      setIsUploadingLogo(false);
    }
  };

  const handleDayChange = (
    index: number,
    field: keyof OperatingDay,
    value: string | boolean
  ) => {
    setOperatingDays((prev) =>
      prev.map((day, i) => (i === index ? { ...day, [field]: value } : day))
    );
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage(null);

    try {
      const payload = {
        studio_name: settings.studio_name,
        studio_desc: settings.studio_desc,
        studio_address: settings.studio_address,
        studio_city: settings.studio_city,
        studio_province: settings.studio_province,
        studio_country: settings.studio_country,
        contact_wa: settings.contact_wa,
        contact_phone: settings.contact_phone,
        contact_email: settings.contact_email,
        contact_instagram: settings.contact_instagram,
        maps_url: settings.maps_url,
        operating_hours: operatingDays,
        footer_copyright: settings.footer_copyright,
        footer_desc: settings.footer_desc,
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from("website_settings")
        .update(payload)
        .eq("is_singleton", true)
        .select();

      if (error) {
        console.error("SETTINGS SAVE ERROR RAW:", error);
        console.error("SETTINGS SAVE ERROR MESSAGE:", error?.message);
        console.error("SETTINGS SAVE ERROR CODE:", error?.code);
        console.error("SETTINGS SAVE ERROR DETAILS:", error?.details);
        console.error("SETTINGS SAVE ERROR HINT:", error?.hint);
        console.error("SETTINGS SAVE ERROR STRING:", String(error));
        throw error;
      }

      console.log("SETTINGS SAVE SUCCESS DATA:", data);
      setMessage({ type: "success", text: "Pengaturan website berhasil disimpan." });
    } catch (err: unknown) {
      console.error("SETTINGS SAVE CATCH RAW:", err);
      const castErr = err as Record<string, unknown>;
      console.error("SETTINGS SAVE CATCH MESSAGE:", castErr?.message);
      console.error("SETTINGS SAVE CATCH CODE:", castErr?.code);
      console.error("SETTINGS SAVE CATCH DETAILS:", castErr?.details);
      console.error("SETTINGS SAVE CATCH HINT:", castErr?.hint);

      const errMessage = (castErr?.message as string) || (err instanceof Error ? err.message : "Terjadi kesalahan.");
      setMessage({
        type: "error",
        text: `Gagal menyimpan pengaturan: ${errMessage}`,
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-[#111827] border-t-transparent" />
        <p className="mt-4 text-sm text-[#6B7280]">Memuat pengaturan website...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
          Pengaturan Website
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          Kelola informasi dan konfigurasi website Frame Studio.
        </p>
      </div>

      {message && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            message.type === "success"
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-red-200 bg-red-50 text-red-600"
          }`}
        >
          {message.text}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">

        {/* ── 1. Informasi Studio ─────────────────────────────────────── */}
        <SectionCard
          icon={<Building2 className="h-4 w-4" />}
          title="Informasi Studio"
          subtitle="Nama, deskripsi, dan alamat studio"
        >
          <div className="space-y-5">
            <FieldGroup>
              <Field id="studio-name" label="Nama Studio" span={2}>
                <input
                  id="studio-name"
                  name="studio_name"
                  className={inputClass}
                  value={settings.studio_name}
                  onChange={handleInputChange}
                  placeholder="Nama studio"
                  disabled={isSaving}
                  required
                />
              </Field>

              <Field id="studio-desc" label="Deskripsi Studio" span={2}>
                <textarea
                  id="studio-desc"
                  name="studio_desc"
                  className={textareaClass}
                  rows={3}
                  value={settings.studio_desc}
                  onChange={handleInputChange}
                  placeholder="Deskripsi singkat studio"
                  disabled={isSaving}
                />
              </Field>

              <Field id="studio-address" label="Alamat Jalan" span={2}>
                <input
                  id="studio-address"
                  name="studio_address"
                  className={inputClass}
                  value={settings.studio_address}
                  onChange={handleInputChange}
                  placeholder="Jl. Raya No. X"
                  disabled={isSaving}
                />
              </Field>

              <Field id="studio-city" label="Kota">
                <input
                  id="studio-city"
                  name="studio_city"
                  className={inputClass}
                  value={settings.studio_city}
                  onChange={handleInputChange}
                  placeholder="Kota"
                  disabled={isSaving}
                />
              </Field>

              <Field id="studio-province" label="Provinsi">
                <input
                  id="studio-province"
                  name="studio_province"
                  className={inputClass}
                  value={settings.studio_province}
                  onChange={handleInputChange}
                  placeholder="Provinsi"
                  disabled={isSaving}
                />
              </Field>

              <Field id="studio-country" label="Negara">
                <input
                  id="studio-country"
                  name="studio_country"
                  className={inputClass}
                  value={settings.studio_country}
                  onChange={handleInputChange}
                  placeholder="Negara"
                  disabled={isSaving}
                />
              </Field>
            </FieldGroup>
          </div>
        </SectionCard>

        {/* ── 2. Informasi Kontak ─────────────────────────────────────── */}
        <SectionCard
          icon={<Phone className="h-4 w-4" />}
          title="Informasi Kontak"
          subtitle="Nomor WhatsApp, email, dan media sosial studio"
        >
          <div className="space-y-5">
            <FieldGroup>
              <Field id="contact-wa" label="WhatsApp">
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
                  <input
                    id="contact-wa"
                    name="contact_wa"
                    type="tel"
                    className={`${inputClass} pl-10`}
                    value={settings.contact_wa}
                    onChange={handleInputChange}
                    placeholder="+62 8xx xxxx xxxx"
                    disabled={isSaving}
                    required
                  />
                </div>
              </Field>

              <Field id="contact-phone" label="Telepon">
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
                  <input
                    id="contact-phone"
                    name="contact_phone"
                    type="tel"
                    className={`${inputClass} pl-10`}
                    value={settings.contact_phone}
                    onChange={handleInputChange}
                    placeholder="Nomor telepon kantor (opsional)"
                    disabled={isSaving}
                  />
                </div>
              </Field>

              <Field id="contact-email" label="Email Studio">
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
                  <input
                    id="contact-email"
                    name="contact_email"
                    type="email"
                    className={`${inputClass} pl-10`}
                    value={settings.contact_email}
                    onChange={handleInputChange}
                    placeholder="email@studio.com"
                    disabled={isSaving}
                    required
                  />
                </div>
              </Field>

              <Field id="contact-instagram" label="Instagram">
                <div className="relative">
                  <AtSign className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
                  <input
                    id="contact-instagram"
                    name="contact_instagram"
                    className={`${inputClass} pl-10`}
                    value={settings.contact_instagram}
                    onChange={handleInputChange}
                    placeholder="@username_instagram"
                    disabled={isSaving}
                  />
                </div>
              </Field>
            </FieldGroup>
          </div>
        </SectionCard>

        {/* ── 3. Lokasi Studio ────────────────────────────────────────── */}
        <SectionCard
          icon={<MapPin className="h-4 w-4" />}
          title="Lokasi Studio"
          subtitle="URL Google Maps dan embed peta"
        >
          <div className="space-y-5">
            <div className="sm:col-span-2">
              <label htmlFor="maps-url" className={labelClass}>URL Google Maps</label>
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <Globe className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
                  <input
                    id="maps-url"
                    name="maps_url"
                    className={`${inputClass} pl-10`}
                    value={settings.maps_url}
                    onChange={handleInputChange}
                    placeholder="https://maps.google.com/..."
                    disabled={isSaving}
                  />
                </div>
                {settings.maps_url && (
                  <a
                    href={settings.maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Uji Lokasi"
                    className="flex h-[46px] items-center gap-2 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-4 text-sm font-semibold text-[#111827] transition hover:border-[#D4AF37] hover:bg-white whitespace-nowrap"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Uji Lokasi
                  </a>
                )}
              </div>
            </div>

            {settings.maps_url && settings.maps_url.includes("google.com/maps") ? (
              <div className="overflow-hidden rounded-xl border border-[#E5E7EB]">
                <iframe
                  src={
                    settings.maps_url.includes("output=embed")
                      ? settings.maps_url
                      : `${settings.maps_url}&output=embed`
                  }
                  width="100%"
                  height="260"
                  style={{ border: 0, display: "block" }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Lokasi Frame Studio"
                />
              </div>
            ) : (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-amber-600">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <p>
                  Embed peta hanya mendukung link Google Maps yang valid. Anda tetap dapat membuka tautan maps eksternal dengan mengklik tombol &quot;Uji Lokasi&quot;.
                </p>
              </div>
            )}
          </div>
        </SectionCard>

        {/* ── 4. Jam Operasional ──────────────────────────────────────── */}
        <SectionCard
          icon={<Clock className="h-4 w-4" />}
          title="Jam Operasional"
          subtitle="Atur jam buka dan tutup untuk setiap hari"
          collapsible
        >
          <div className="space-y-4">
            <OperatingHoursTable
              days={operatingDays}
              onChange={handleDayChange}
              disabled={isSaving}
            />
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-amber-600">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <p>
                Pengaturan jam operasional ini disimpan sebagai informasi studio untuk tampilan website publik dan tidak mempengaruhi logika slot booking studio saat ini.
              </p>
            </div>
          </div>
        </SectionCard>

        {/* ── 5. Branding Website ─────────────────────────────────────── */}
        <SectionCard
          icon={<ImageIcon className="h-4 w-4" />}
          title="Branding Website"
          subtitle="Logo utama Frame Studio"
        >
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* ── Logo Panel ── */}
            <div className="flex flex-col gap-4 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] p-5 sm:col-span-2">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4 text-[#6B7280]" />
                <p className="text-xs font-bold uppercase tracking-wide text-[#6B7280]">
                  Logo Studio
                </p>
              </div>

              {/* Preview area */}
              <div className="relative flex h-36 items-center justify-center rounded-xl border-2 border-dashed border-[#E5E7EB] bg-white overflow-hidden">
                {logoPreview ? (
                  <>
                    <Image
                      src={logoPreview}
                      alt="Logo Frame Studio"
                      fill
                      className="object-contain p-4"
                      unoptimized={logoPreview.startsWith("blob:")}
                    />
                    {logoFile && (
                      <button
                        type="button"
                        onClick={handleLogoClear}
                        className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/70"
                        title="Batalkan pilihan"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-center">
                    <ImageIcon className="h-8 w-8 text-[#D1D5DB]" />
                    <p className="text-xs text-[#9CA3AF]">Belum ada logo. Pilih file di bawah.</p>
                  </div>
                )}
              </div>

              {/* Controls */}
              <div className="flex flex-wrap items-center gap-3">
                <input
                  ref={logoInputRef}
                  id="logo-file-input"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleLogoFileChange}
                  disabled={isUploadingLogo}
                />
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  disabled={isUploadingLogo}
                  className="flex h-9 items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-4 text-sm font-medium text-[#111827] transition hover:border-[#D4AF37] hover:bg-[#FAFAFA] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Pilih Logo
                </button>

                {logoFile && (
                  <button
                    type="button"
                    onClick={handleLogoUpload}
                    disabled={isUploadingLogo}
                    className="flex h-9 items-center gap-2 rounded-lg bg-[#111827] px-4 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isUploadingLogo ? (
                      <>
                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        Mengupload...
                      </>
                    ) : (
                      <>Upload & Simpan</>
                    )}
                  </button>
                )}

                {logoFile && (
                  <span className="text-xs text-[#6B7280] truncate max-w-[160px]">
                    {logoFile.name}
                  </span>
                )}
              </div>

              {/* Inline status */}
              {logoMessage && (
                <div
                  className={`rounded-lg border px-3 py-2 text-xs ${
                    logoMessage.type === "success"
                      ? "border-green-200 bg-green-50 text-green-700"
                      : "border-red-200 bg-red-50 text-red-600"
                  }`}
                >
                  {logoMessage.text}
                </div>
              )}

              <p className="text-[11px] text-[#9CA3AF]">
                Format didukung: PNG, JPG, WebP, SVG · Maks 5 MB · Disimpan ke bucket <code className="rounded bg-gray-100 px-1">branding/logo/</code>
              </p>
            </div>
          </div>
        </SectionCard>

        {/* ── 6. Footer Website ───────────────────────────────────────── */}
        <SectionCard
          icon={<FileText className="h-4 w-4" />}
          title="Footer Website"
          subtitle="Teks copyright dan informasi footer"
        >
          <div className="space-y-5">
            <FieldGroup>
              <Field id="footer-copyright" label="Copyright" span={2}>
                <input
                  id="footer-copyright"
                  name="footer_copyright"
                  className={inputClass}
                  value={settings.footer_copyright}
                  onChange={handleInputChange}
                  placeholder="© Tahun Nama Studio"
                  disabled={isSaving}
                  required
                />
              </Field>

              <Field id="footer-desc" label="Deskripsi Footer" span={2}>
                <textarea
                  id="footer-desc"
                  name="footer_desc"
                  className={textareaClass}
                  rows={3}
                  value={settings.footer_desc}
                  onChange={handleInputChange}
                  placeholder="Teks deskripsi singkat di footer"
                  disabled={isSaving}
                />
              </Field>
            </FieldGroup>
          </div>
        </SectionCard>

        {/* ── Save Button Area ────────────────────────────────────────── */}
        <div className="flex flex-col gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[#111827]">Simpan Perubahan</p>
            <p className="mt-0.5 text-xs text-[#9CA3AF]">
              Perubahan akan langsung memperbarui informasi di seluruh website publik.
            </p>
          </div>
          <button
            type="submit"
            disabled={isSaving}
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#111827] px-6 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </form>
    </div>
  );
}
