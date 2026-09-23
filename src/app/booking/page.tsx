"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera, CalendarDays, Clock, FileText, Check, User, Package,
  Calendar, MessageSquare, AlertCircle, ArrowRight, ShieldCheck,
  MapPin, ChevronRight, ChevronLeft, GraduationCap, Heart, Church,
  Users, UserCircle, Briefcase, Star
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getActivePackages } from '@/services/packageService';
import { getBookedBookings, type BookedSlotAvailabilityRow } from '@/services/bookingSlotService';
import type { PackageOption } from '@/types/package';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { createNotification } from '@/services/notificationService';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { SERVICES, type ServiceItem } from '@/data/layanan';
import { calculatePaymentBreakdown, DP_PERCENTAGE, type BookingPaymentMethod } from '@/constants/payment';
import { addHours, getServiceBookingConfig, resolveBookingDuration } from '@/utils/bookingDuration';
import {
  isHourlySlotAvailable,
  isDailyBookingAvailable,
  isSunday,
  isWithinOperatingHours,
} from '@/utils/staffAvailability';
import {
  buildHomeServiceLocationNote,
  getHomeServiceDistanceFromCoords,
  isValidCustomerCoordinates,
} from '@/utils/distance';
import dynamic from 'next/dynamic';

const HomeServiceLocationPicker = dynamic(
  () => import('@/components/booking/HomeServiceLocationPicker'),
  { ssr: false }
);

// ── Konstanta waktu tersedia ──────────────────────────────────────────────────
const TIME_SLOTS = [
  '08:00', '09:00', '10:00', '11:00',
  '12:00', '13:00', '14:00', '15:00',
  '16:00', '17:00',
];

// ── Lokasi Studio Frame Studio (untuk Cash - Bayar di Studio) ──────────────────
const STUDIO_ADDRESS = 'Jl. Tanimbar No. 22, Kasin, Kec. Klojen, Kota Malang, Jawa Timur 65117';
const STUDIO_MAPS_URL = 'https://www.google.com/maps/dir//SMK+Negeri+4+Kota+Malang,+Jl.+Tanimbar+No.22,+Kasin,+Kec.+Klojen,+Kota+Malang,+Jawa+Timur+65117/@-7.9512781,112.6317837,15z/data=!3m1!4b1!4m8!4m7!1m0!1m5!1m1!1s0x2dd6281b75ea5485:0x90fd5c6fcedf6acf!2m2!1d112.6273107!2d-7.9898343?entry=ttu';

// ── Pilihan lokasi berdasarkan slug layanan ───────────────────────────────────
// Diambil dari data lokasi di layanan.ts, tidak mengarang pilihan baru.
const SERVICE_LOCATION_OPTIONS: Record<string, string[]> = {
  'wisuda':            ['Studio', 'Outdoor'],
  'prewedding':        ['Studio', 'Outdoor'],
  'wedding':           ['Venue pilihan Anda'],
  'keluarga':          ['Studio', 'Outdoor'],
  'personal-branding': ['Studio', 'Outdoor'],
  'produk-umkm':       ['Studio'],
  'korporat':          ['Studio', 'Kantor'],
  'event':             ['Lokasi Acara'],
};

// ── Icon map untuk layanan ────────────────────────────────────────────────────
const SERVICE_ICON_MAP: Record<string, React.ElementType> = {
  'wisuda':            GraduationCap,
  'prewedding':        Heart,
  'wedding':           Church,
  'keluarga':          Users,
  'personal-branding': UserCircle,
  'produk-umkm':       Package,
  'korporat':          Briefcase,
  'event':             CalendarDays,
};

// ── Step definitions ──────────────────────────────────────────────────────────
const STEPS = [
  { num: '01', title: 'Informasi', desc: 'Data pribadi Anda' },
  { num: '02', title: 'Layanan', desc: 'Jenis fotografi' },
  { num: '03', title: 'Paket', desc: 'Pilih paket harga' },
  { num: '04', title: 'Lokasi', desc: 'Lokasi pemotretan' },
  { num: '05', title: 'Jadwal', desc: 'Tanggal & waktu' },
  { num: '06', title: 'Konfirmasi', desc: 'Review & kirim' },
];

// ── Utility: format tanggal Indonesia ────────────────────────────────────────
function formatTanggalIndonesia(dateStr: string): string {
  if (!dateStr) return '';
  const bulan = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];
  const [y, m, d] = dateStr.split('-');
  return `${parseInt(d)} ${bulan[parseInt(m) - 1]} ${y}`;
}

function getAvailabilityDuration(row: BookedSlotAvailabilityRow) {
  const service = SERVICES.find((item) => item.slug === row.service_type);
  if (!service) return null;
  return resolveBookingDuration(service, { duration: row.package_duration });
}



// ── Component ─────────────────────────────────────────────────────────────────
export default function BookingPage() {
  const router = useRouter();
  const { user, isLoggedIn, isLoading: authLoading } = useAuth();

  // ── State: navigation ────────────────────────────────────────────────────────
  const [currentStep, setCurrentStep] = useState(1);

  // ── State: data ──────────────────────────────────────────────────────────────
  const [packages, setPackages] = useState<PackageOption[]>([]);
  const [selectedService, setSelectedService] = useState<string>(''); // slug
  const [selectedPackage, setSelectedPackage] = useState<string>('');
  const [selectedLocation, setSelectedLocation] = useState<string>('');
  const [locationDetails, setLocationDetails] = useState({
    locationName: '',
    locationAddress: '',
    locationNote: '',
  });
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<BookingPaymentMethod>('Pembayaran Online');
  const [cashLocationOption, setCashLocationOption] = useState<'Bayar di Studio' | 'Home Service'>('Bayar di Studio');
  const [homeServiceAddress, setHomeServiceAddress] = useState<string>('');
  const [homeServiceNote, setHomeServiceNote] = useState<string>('');
  const [homeServiceCoords, setHomeServiceCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [locationPickerOpen, setLocationPickerOpen] = useState(false);
  const [distanceResult, setDistanceResult] = useState<{
    distanceKm: number;
    isWithinRadius: boolean;
  } | null>(null);
  const [distanceError, setDistanceError] = useState<string | null>(null);

  const applyHomeServiceCoords = (lat: number, lon: number) => {
    if (!isValidCustomerCoordinates(lat, lon)) {
      setHomeServiceCoords(null);
      setDistanceResult(null);
      setDistanceError('Koordinat lokasi tidak valid. Silakan pilih titik lokasi lagi.');
      return;
    }
    const { distanceKm, isWithinRadius } = getHomeServiceDistanceFromCoords(lat, lon);
    setHomeServiceCoords({ lat, lon });
    setDistanceResult({ distanceKm, isWithinRadius });
    setDistanceError(null);
  };

  useEffect(() => {
    if (cashLocationOption !== 'Home Service') {
      setHomeServiceCoords(null);
      setDistanceResult(null);
      setDistanceError(null);
    }
  }, [cashLocationOption]);

  useEffect(() => {
    if (paymentMethod !== 'Cash') {
      setHomeServiceCoords(null);
      setDistanceResult(null);
      setDistanceError(null);
    }
  }, [paymentMethod]);
  const [formData, setFormData] = useState({
    name: '', email: '', whatsapp: '', date: '', notes: '',
  });

  // ── State: UI ────────────────────────────────────────────────────────────────
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string>('');
  const [stepError, setStepError] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [slotAvailability, setSlotAvailability] = useState<Record<string, 'Tersedia' | 'Sudah dipesan' | 'Di luar jam operasional'>>({});
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [isDateUnavailable, setIsDateUnavailable] = useState(false);
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);

  const selectedServiceData: ServiceItem | undefined = SERVICES.find((s) => s.slug === selectedService);
  const selectedPkg: PackageOption | undefined = packages.find((p) => p.id === selectedPackage);
  const selectedDuration = selectedServiceData
    ? resolveBookingDuration(selectedServiceData, selectedPkg)
    : null;

  // ── Redirect jika belum login ─────────────────────────────────────────────
  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      router.push('/login?redirect=/booking');
    }
  }, [authLoading, isLoggedIn, router]);

  // ── Auto-fill profil customer ─────────────────────────────────────────────
  useEffect(() => {
    let active = true;
    async function loadProfile() {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!active || !authUser) return;
      try {
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name, phone')
          .eq('id', authUser.id)
          .single();
        if (active) {
          setFormData((prev) => ({
            ...prev,
            name: prev.name || profile?.full_name || authUser.user_metadata?.full_name || authUser.user_metadata?.name || '',
            email: prev.email || authUser.email || '',
            whatsapp: prev.whatsapp || profile?.phone || '',
          }));
        }
      } catch {
        if (active) {
          setFormData((prev) => ({
            ...prev,
            name: prev.name || authUser.user_metadata?.full_name || authUser.user_metadata?.name || '',
            email: prev.email || authUser.email || '',
          }));
        }
      }
    }
    if (isLoggedIn) loadProfile();
    return () => { active = false; };
  }, [isLoggedIn]);

  // ── Load paket dari Supabase ──────────────────────────────────────────────
  useEffect(() => {
    let mounted = true;
    getActivePackages().then((data) => {
      if (mounted) setPackages(data);
    });
    return () => { mounted = false; };
  }, []);

  // ── Load requirements staf dari Supabase ─────────────────────────────────
  const [staffRequirements, setStaffRequirements] = useState<Record<string, number>>({});

  useEffect(() => {
    let mounted = true;
    supabase
      .from('service_staff_requirements')
      .select('service_type, package_id, required_staff')
      .then(({ data, error }) => {
        if (!error && data && mounted) {
          const map: Record<string, number> = {};
          data.forEach((item) => {
            if (item.service_type && item.package_id) {
              map[`${item.service_type}_${item.package_id}`] = item.required_staff;
            }
          });
          setStaffRequirements(map);
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  const resolveRequiredStaff = useCallback(
    async (serviceSlug: string, packageId: string): Promise<number> => {
      if (!serviceSlug || !packageId) return serviceSlug === 'wedding' ? 3 : 1;
      const cached = staffRequirements[`${serviceSlug}_${packageId}`];
      if (typeof cached === 'number') return cached;

      try {
        const { data } = await supabase
          .from('service_staff_requirements')
          .select('required_staff')
          .eq('service_type', serviceSlug)
          .eq('package_id', packageId)
          .maybeSingle();

        if (typeof data?.required_staff === 'number') {
          setStaffRequirements((prev) => ({
            ...prev,
            [`${serviceSlug}_${packageId}`]: data.required_staff,
          }));
          return data.required_staff;
        }
      } catch (err) {
        console.error('Error fetching staff requirement:', err);
      }

      return serviceSlug === 'wedding' ? 3 : 1;
    },
    [staffRequirements]
  );

  // ── Reset lokasi saat layanan berubah ─────────────────────────────────────
  useEffect(() => {
    const options = SERVICE_LOCATION_OPTIONS[selectedService] || [];
    // Auto-select jika hanya satu pilihan
    if (options.length === 1) {
      setSelectedLocation(options[0]);
    } else {
      setSelectedLocation('');
      setLocationDetails({ locationName: '', locationAddress: '', locationNote: '' });
    }
  }, [selectedService]);

  useEffect(() => {
    if (!['Outdoor', 'Venue pilihan Anda', 'Kantor', 'Lokasi Acara'].includes(selectedLocation)) {
      setLocationDetails({ locationName: '', locationAddress: '', locationNote: '' });
    }
  }, [selectedLocation]);

  // ── Availability checking ─────────────────────────────────────────────────
  const refreshSlotAvailability = useCallback(async (date: string) => {
    if (!date || !selectedServiceData) {
      setSlotAvailability({});
      setIsDateUnavailable(false);
      setAvailabilityError(null);
      return {} as Record<string, 'Tersedia' | 'Sudah dipesan'>;
    }
    setIsCheckingAvailability(true);
    setAvailabilityError(null);
    try {
      if (isSunday(date)) {
        setSlotAvailability({});
        setIsDateUnavailable(true);
        setSelectedTime('');
        setAvailabilityError('Studio tidak beroperasi pada hari Minggu.');
        return {} as Record<string, 'Tersedia' | 'Sudah dipesan'>;
      }

      const bookedBookings = await getBookedBookings(date);
      const serviceConfig = getServiceBookingConfig(selectedServiceData);
      if (!serviceConfig) {
        setSlotAvailability({});
        setIsDateUnavailable(false);
        setSelectedTime('');
        setAvailabilityError('Pola booking layanan ini belum dikonfigurasi.');
        return {} as Record<string, 'Tersedia' | 'Sudah dipesan'>;
      }

      const requiredStaff = await resolveRequiredStaff(selectedService, selectedPackage);

      if (serviceConfig.unit === 'day') {
        const isDailyAvailable = isDailyBookingAvailable(date, requiredStaff, bookedBookings);
        setIsDateUnavailable(!isDailyAvailable);
        setSlotAvailability({});
        setSelectedTime('');
        if (!isDailyAvailable) {
          setAvailabilityError('Kapasitas staf untuk tanggal ini sudah penuh.');
        }
        return {} as Record<string, 'Tersedia' | 'Sudah dipesan'>;
      }

      const durationHours = selectedDuration?.unit === 'hour' ? selectedDuration.value : 1;
      const next = TIME_SLOTS.reduce((acc, slot) => {
        if (!isWithinOperatingHours(slot, durationHours)) {
          acc[slot] = 'Di luar jam operasional';
          return acc;
        }
        const available = isHourlySlotAvailable(
          date,
          slot,
          durationHours,
          requiredStaff,
          bookedBookings
        );
        acc[slot] = available ? 'Tersedia' : 'Sudah dipesan';
        return acc;
      }, {} as Record<string, 'Tersedia' | 'Sudah dipesan' | 'Di luar jam operasional'>);

      const allSlotsUnavailable = Object.values(next).every((status) => status !== 'Tersedia');
      setIsDateUnavailable(allSlotsUnavailable);
      if (allSlotsUnavailable) {
        setAvailabilityError('Semua slot pada tanggal ini tidak tersedia.');
      }

      setSlotAvailability(next);
      setSelectedTime((cur) => (cur && next[cur] !== 'Tersedia' ? '' : cur));
      return next;
    } catch {
      setSlotAvailability({});
      setIsDateUnavailable(false);
      setAvailabilityError('Ketersediaan tanggal tidak dapat diperiksa. Silakan coba lagi.');
      return {} as Record<string, 'Tersedia' | 'Sudah dipesan'>;
    } finally {
      setIsCheckingAvailability(false);
    }
  }, [
    selectedDuration?.unit,
    selectedDuration?.value,
    selectedServiceData,
    selectedService,
    selectedPackage,
    resolveRequiredStaff,
  ]);

  useEffect(() => {
    if (!formData.date) {
      setSlotAvailability({});
      setIsDateUnavailable(false);
      setAvailabilityError(null);
      setSelectedTime((cur) => (cur ? '' : cur));
      return;
    }
    refreshSlotAvailability(formData.date);
  }, [formData.date, refreshSlotAvailability]);

  // ── Loading state (cek auth) ──────────────────────────────────────────────
  if (authLoading || (!isLoggedIn && !authLoading)) {
    return (
      <div className="min-h-screen bg-[#F8F8F7] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-[#111827] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm font-medium text-[#6B7280]">Memeriksa status login...</p>
        </div>
      </div>
    );
  }

  // ── Helpers ────────────────────────────────────────────────────────────────
  const generateBookingCode = () => {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    return `BK-${y}${m}${d}-${Math.floor(1000 + Math.random() * 9000)}`;
  };

  const locationOptions = SERVICE_LOCATION_OPTIONS[selectedService] || [];
  const requiresLocationDetails = (serviceSlug: string, locationValue: string): boolean => {
    if (!serviceSlug || !locationValue) return false;
    return ['Outdoor', 'Venue pilihan Anda', 'Kantor', 'Lokasi Acara'].includes(locationValue);
  };

  const getLocationFieldLabels = (serviceSlug: string, locationValue: string) => {
    if (serviceSlug === 'wedding' && locationValue === 'Venue pilihan Anda') {
      return { name: 'Nama Venue', address: 'Alamat Venue', note: 'Catatan Venue' };
    }
    if (serviceSlug === 'korporat' && locationValue === 'Kantor') {
      return { name: 'Nama Kantor', address: 'Alamat Kantor', note: 'Catatan Lokasi' };
    }
    if (serviceSlug === 'event' && locationValue === 'Lokasi Acara') {
      return { name: 'Nama Lokasi Acara', address: 'Alamat Lokasi Acara', note: 'Catatan Lokasi' };
    }
    return { name: 'Nama Lokasi', address: 'Alamat Lokasi', note: 'Catatan Lokasi' };
  };

  const showLocationDetailForm = requiresLocationDetails(selectedService, selectedLocation);

  // ── Validasi per step ─────────────────────────────────────────────────────
  const validateCurrentStep = (): boolean => {
    setStepError('');
    switch (currentStep) {
      case 1:
        if (!formData.name.trim()) { setStepError('Nama lengkap wajib diisi.'); return false; }
        if (!formData.email.trim()) { setStepError('Alamat email wajib diisi.'); return false; }
        if (!formData.whatsapp.trim()) { setStepError('Nomor WhatsApp wajib diisi.'); return false; }
        return true;
      case 2:
        if (!selectedService) { setStepError('Silakan pilih jenis layanan fotografi.'); return false; }
        return true;
      case 3:
        if (!selectedPackage) { setStepError('Silakan pilih paket fotografi.'); return false; }
        return true;
      case 4:
        if (!selectedLocation) { setStepError('Silakan pilih lokasi pemotretan.'); return false; }
        if (requiresLocationDetails(selectedService, selectedLocation)) {
          if (!locationDetails.locationName.trim()) {
            setStepError('Nama lokasi wajib diisi untuk pilihan lokasi ini.');
            return false;
          }
          if (!locationDetails.locationAddress.trim()) {
            setStepError('Alamat lokasi wajib diisi untuk pilihan lokasi ini.');
            return false;
          }
        }
        return true;
      case 5:
        if (!formData.date) { setStepError('Silakan pilih tanggal pemotretan.'); return false; }
        if (isSunday(formData.date)) {
          setStepError('Studio tidak beroperasi pada hari Minggu. Silakan pilih hari lain.');
          return false;
        }
        if (!selectedDuration) {
          setStepError('Durasi layanan belum dikonfigurasi untuk paket ini. Silakan pilih paket dengan durasi yang jelas.');
          return false;
        }
        if (selectedDuration.unit === 'day') {
          if (isDateUnavailable) { setStepError('Kapasitas staf untuk tanggal tersebut sudah penuh. Silakan pilih tanggal lain.'); return false; }
          return true;
        }
        if (!selectedTime) { setStepError('Silakan pilih jam pemotretan.'); return false; }
        if (slotAvailability[selectedTime] !== 'Tersedia') {
          setStepError(
            slotAvailability[selectedTime] === 'Di luar jam operasional'
              ? 'Waktu yang dipilih berada di luar jam operasional studio.'
              : 'Kapasitas staf pada rentang waktu yang dipilih sudah penuh. Silakan pilih waktu lain.'
          );
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const goNext = () => {
    if (!validateCurrentStep()) return;
    setCurrentStep((s) => Math.min(6, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    setStepError('');
    setCurrentStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ── Submit Booking ────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    setError('');

    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser?.id) {
      setError('Anda harus login terlebih dahulu.');
      router.push('/login?redirect=/booking');
      return;
    }

    if (!selectedPkg) { setError('Paket tidak valid.'); return; }
    if (!selectedService) { setError('Layanan tidak valid.'); return; }
    if (!selectedLocation) { setError('Lokasi tidak valid.'); return; }

    const needsLocationDetails = requiresLocationDetails(selectedService, selectedLocation);
    const safeLocationName = needsLocationDetails ? locationDetails.locationName.trim() : null;
    const safeLocationAddress = needsLocationDetails ? locationDetails.locationAddress.trim() : null;
    const safeLocationNote = needsLocationDetails ? locationDetails.locationNote.trim() || null : null;

    if (needsLocationDetails && (!safeLocationName || !safeLocationAddress)) {
      setError('Nama dan alamat lokasi wajib diisi untuk pilihan lokasi ini.');
      setCurrentStep(4);
      return;
    }

    if (paymentMethod === 'Cash' && cashLocationOption === 'Home Service') {
      if (!homeServiceAddress.trim()) {
        setError('Alamat rumah wajib diisi untuk layanan Home Service.');
        return;
      }
      if (
        !homeServiceCoords ||
        !isValidCustomerCoordinates(homeServiceCoords.lat, homeServiceCoords.lon) ||
        !distanceResult
      ) {
        setError('Silakan pilih titik lokasi rumah Anda terlebih dahulu.');
        return;
      }
    }

    setIsLoading(true);
    try {
      // Final availability check
      let bookedBookings: BookedSlotAvailabilityRow[] = [];
      try {
        bookedBookings = await getBookedBookings(formData.date);
      } catch (err: unknown) {
        const e = err as { message?: string; code?: string };
        console.error('BOOKING AVAILABILITY ERROR', e);
        setError('Booking gagal disimpan. Silakan coba lagi.');
        setIsLoading(false);
        return;
      }

      if (!selectedDuration) {
        setError('Durasi layanan belum dikonfigurasi untuk paket ini.');
        setCurrentStep(5);
        setIsLoading(false);
        return;
      }

      const serviceConfig = getServiceBookingConfig(selectedServiceData!);
      if (!serviceConfig) {
        setError('Pola booking layanan ini belum dikonfigurasi.');
        setCurrentStep(5);
        setIsLoading(false);
        return;
      }
      // Ambil required_staff aktual booking baru dari database
      const newBookingRequiredStaff = await resolveRequiredStaff(selectedService, selectedPackage);

      let isConflict = false;
      if (selectedDuration.unit === 'day') {
        const isDailyAvailable = isDailyBookingAvailable(
          formData.date,
          newBookingRequiredStaff,
          bookedBookings
        );
        isConflict = !isDailyAvailable;
      } else {
        const isHourlyAvailable = isHourlySlotAvailable(
          formData.date,
          selectedTime,
          selectedDuration.value,
          newBookingRequiredStaff,
          bookedBookings
        );
        isConflict = !isHourlyAvailable;
      }

      if (isConflict) {
        setError(selectedDuration.unit === 'hour'
          ? 'Kapasitas staf pada rentang waktu tersebut baru saja penuh. Silakan pilih waktu lain.'
          : 'Kapasitas staf untuk tanggal tersebut baru saja penuh. Silakan pilih tanggal lain.');
        await refreshSlotAvailability(formData.date);
        setCurrentStep(5); // kembali ke step jadwal
        setIsLoading(false);
        return;
      }

      const booking_code = generateBookingCode();
      const total_price = selectedPkg.priceRaw;
      const { dpAmount, remainingAmount } = calculatePaymentBreakdown(total_price);
      const paymentDeadline = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

      let finalLocationType = selectedLocation;
      let finalLocationName = safeLocationName;
      let finalLocationAddress = safeLocationAddress;
      let finalLocationNote = safeLocationNote;

      if (paymentMethod === 'Cash') {
        if (cashLocationOption === 'Bayar di Studio') {
          finalLocationType = 'Bayar di Studio';
          finalLocationName = safeLocationName || 'Frame Studio';
          finalLocationAddress = STUDIO_ADDRESS;
          finalLocationNote = safeLocationNote;
        } else if (cashLocationOption === 'Home Service' && homeServiceCoords && distanceResult) {
          finalLocationType = 'Home Service';
          finalLocationName = 'Rumah Customer';
          finalLocationAddress = homeServiceAddress.trim();
          const userNote = homeServiceNote.trim() || safeLocationNote;
          finalLocationNote = buildHomeServiceLocationNote({
            distanceKm: distanceResult.distanceKm,
            isWithinRadius: distanceResult.isWithinRadius,
            lat: homeServiceCoords.lat,
            lon: homeServiceCoords.lon,
            userNote,
          });
        }
      }

      const bookingPayload = {
        booking_code,
        user_id: authUser.id,
        customer_name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.whatsapp.trim(),
        package_id: selectedPackage,
        service_type: selectedService,
        location_type: finalLocationType,
        location_name: finalLocationName,
        location_address: finalLocationAddress,
        location_note: finalLocationNote,
        booking_date: formData.date,
        booking_time: selectedDuration.unit === 'hour' ? selectedTime : null,
        total_price,
        payment_method: paymentMethod,
        dp_percentage: DP_PERCENTAGE,
        dp_amount: dpAmount,
        remaining_amount: remainingAmount,
        booking_status: 'Menunggu',
        payment_status: 'Belum Bayar',
        notes: formData.notes.trim() || null,
        payment_deadline: paymentDeadline,
      };

      const { data: bookingData, error: insertError } = await supabase
        .from('bookings')
        .insert(bookingPayload)
        .select('id')
        .single();

      if (insertError) {
        console.error('BOOKING INSERT ERROR CODE:', insertError?.code);
        console.error('BOOKING INSERT ERROR MESSAGE:', insertError?.message);
        console.error('BOOKING INSERT ERROR DETAILS:', insertError?.details);
        console.error('BOOKING INSERT ERROR HINT:', insertError?.hint);
        setError('Booking gagal disimpan. Silakan coba lagi.');
        return;
      }

      // Notifikasi — menyebutkan nama layanan
      if (bookingData?.id) {
        const notificationResult = await createNotification({
          userId: authUser.id,
          bookingId: bookingData.id,
          title: 'Booking berhasil dibuat',
          message: `Booking ${selectedServiceData?.title || 'Anda'} berhasil dibuat dan menunggu pembayaran.`,
          type: 'booking_created',
        });
        if (!notificationResult.success) {
          console.error('BOOKING NOTIFICATION ERROR', notificationResult.error);
        }
      }

      setIsSubmitted(true);
    } catch (error) {
      console.error('BOOKING SUBMIT EXCEPTION:', error);
      setError('Booking gagal disimpan. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  // ── Success screen ────────────────────────────────────────────────────────
  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-[#F8F8F7] flex flex-col font-sans selection:bg-[#C9A227]/20">
        <Navbar />
        <main className="flex-grow flex items-center justify-center p-6 mt-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-[24px] border border-[#E5E7EB] p-12 shadow-xl shadow-[#111827]/5 text-center max-w-md w-full"
          >
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#C9A227]/10">
              <Check className="h-10 w-10 text-[#C9A227]" strokeWidth={3} />
            </div>
            <h2 className="text-3xl font-bold text-[#111827] mb-3 tracking-tight">Booking Berhasil Dibuat</h2>
            <p className="text-[#6B7280] mb-4 leading-relaxed">
              Booking <span className="font-bold text-[#111827]">{selectedServiceData?.title}</span> Anda telah diterima.
              {paymentMethod === 'Cash'
                ? (cashLocationOption === 'Home Service'
                    ? ' Anda memilih metode Cash — Home Service. Karyawan Frame Studio akan datang ke alamat rumah Anda.'
                    : ' Booking Anda menunggu pembayaran DP Cash di studio Frame Studio dan konfirmasi admin.')
                : <>Segera selesaikan pembayaran dalam <span className="font-bold text-[#111827]">24 jam</span> agar slot Anda tidak dilepas.</>}
            </p>

            {paymentMethod === 'Cash' && cashLocationOption === 'Home Service' ? (
              <div className="mb-6 rounded-[14px] bg-amber-50 border border-amber-200 p-4 text-left">
                <div className="flex items-center gap-2 mb-2 text-amber-900 font-bold text-sm">
                  <MapPin className="h-4 w-4 text-[#C9A227]" />
                  <span>Detail Layanan Home Service</span>
                </div>
                <p className="text-xs text-[#4B5563] leading-relaxed">
                  <span className="font-semibold text-[#111827]">Alamat Rumah:</span><br />
                  {homeServiceAddress}
                </p>
                {homeServiceNote && (
                  <p className="mt-1.5 text-xs text-[#4B5563] leading-relaxed">
                    <span className="font-semibold text-[#111827]">Catatan Patokan:</span> {homeServiceNote}
                  </p>
                )}
                <div className="mt-3 border-t border-amber-200/80 pt-2.5">
                  <p className="text-[12px] font-semibold text-amber-900 leading-snug">
                    Home Service gratis hingga 5 km dari studio. Untuk jarak lebih dari 5 km, biaya tambahan akan dikonfirmasi oleh admin.
                  </p>
                </div>
              </div>
            ) : paymentMethod === 'Cash' ? (
              <div className="mb-6 rounded-[14px] bg-amber-50 border border-amber-200 p-4 text-left">
                <div className="flex items-center gap-2 mb-2 text-amber-900 font-bold text-sm">
                  <MapPin className="h-4 w-4 text-[#C9A227]" />
                  <span>Lokasi Pembayaran Cash (Studio)</span>
                </div>
                <p className="text-xs text-[#4B5563] leading-relaxed">
                  Silakan datang ke Frame Studio untuk pembayaran DP secara tunai:
                </p>
                <p className="mt-1 text-xs font-semibold text-[#111827] leading-relaxed">
                  {STUDIO_ADDRESS}
                </p>
                <a
                  href={STUDIO_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#C9A227] hover:underline"
                >
                  Lihat Lokasi Studio di Google Maps →
                </a>
              </div>
            ) : null}
            <div className="mb-8 rounded-[14px] bg-amber-50 border border-amber-200 px-4 py-3 flex items-start gap-2 text-left">
              <Clock className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-[13px] font-medium text-amber-700 leading-snug">
                Booking ditahan maksimal <span className="font-bold">24 jam</span> sejak booking dibuat. Setelah itu, booking dapat kedaluwarsa.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <Link href="/dashboard/booking">
                <Button className="w-full h-14 rounded-xl bg-[#111827] font-semibold text-white transition-all hover:bg-[#111827]/90 hover:shadow-lg">
                  {paymentMethod === 'Cash' ? 'Lihat Detail Booking' : 'Bayar Sekarang →'}
                </Button>
              </Link>
              <Link href="/">
                <Button variant="outline" className="w-full h-14 rounded-xl border-[#E5E7EB] font-semibold text-[#111827] transition-all hover:bg-[#F8F8F7] hover:border-[#C9A227]/30 hover:text-[#C9A227]">
                  Kembali ke Beranda
                </Button>
              </Link>
            </div>
          </motion.div>
        </main>
        <Footer />
      </div>
    );
  }

  // ── Main Render ────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#F8F8F7] flex flex-col font-sans selection:bg-[#C9A227]/20">
      <Navbar />

      <main className="flex-grow">
        {/* ── Hero ── */}
        <section className="relative overflow-hidden bg-[#111827] pt-[120px] pb-[100px] text-white">
          <div className="absolute inset-0 z-0">
            <div className="absolute inset-0 bg-gradient-to-b from-[#111827]/80 via-[#111827]/90 to-[#111827] z-10" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#C9A227]/15 via-transparent to-transparent opacity-80 blur-3xl z-10" />
          </div>
          <div className="relative z-20 mx-auto max-w-7xl px-6 text-center">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: 'easeOut' }}>
              <span className="inline-block mb-5 rounded-full border border-[#C9A227]/30 bg-[#C9A227]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#C9A227] shadow-sm">
                RESERVASI SESI FOTO
              </span>
              <h1 className="text-4xl font-serif font-normal leading-tight tracking-tight md:text-5xl lg:text-6xl text-white">
                Booking Sesi Fotografi
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-[17px] text-[#9CA3AF] leading-relaxed">
                Pilih layanan, paket, dan jadwal yang sesuai — lalu biarkan Frame Studio mengabadikan momen terbaik Anda.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="mt-10 flex flex-wrap justify-center gap-6 sm:gap-10 text-sm font-medium text-[#D1D5DB]"
            >
              {[
                { icon: Clock, text: 'Konfirmasi dalam 1×24 Jam' },
                { icon: CalendarDays, text: 'Jadwal Fleksibel' },
                { icon: ShieldCheck, text: 'DP 50% Saat Konfirmasi' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2.5">
                  <Icon className="h-5 w-5 text-[#C9A227]" />
                  <span>{text}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ── Stepper ── */}
        <div className="relative -mt-10 z-30 mx-auto max-w-5xl px-4 sm:px-6">
          <div className="rounded-[20px] bg-white p-4 sm:p-6 shadow-[0_8px_30px_rgb(17,24,39,0.06)] border border-[#E5E7EB]/60 overflow-x-auto">
            <div className="flex items-center justify-between min-w-[560px] gap-1">
              {STEPS.map((step, idx) => {
                const stepNum = idx + 1;
                const isCompleted = currentStep > stepNum;
                const isActive = currentStep === stepNum;
                return (
                  <React.Fragment key={step.num}>
                    <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
                      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                        isCompleted
                          ? 'border-[#C9A227] bg-[#C9A227] text-white'
                          : isActive
                            ? 'border-[#C9A227] bg-[#C9A227]/10 text-[#C9A227]'
                            : 'border-[#F3F4F6] bg-[#F9FAFB] text-[#9CA3AF]'
                      }`}>
                        {isCompleted
                          ? <Check className="h-4 w-4" strokeWidth={3} />
                          : <span className="text-xs font-bold">{step.num}</span>
                        }
                      </div>
                      <div className="hidden sm:flex flex-col">
                        <span className={`text-[13px] font-bold ${isActive ? 'text-[#111827]' : isCompleted ? 'text-[#C9A227]' : 'text-[#9CA3AF]'}`}>
                          {step.title}
                        </span>
                        <span className="text-[11px] font-medium text-[#9CA3AF] mt-0.5">{step.desc}</span>
                      </div>
                    </div>
                    {idx < STEPS.length - 1 && (
                      <div className={`flex-1 h-px transition-colors duration-300 ${currentStep > stepNum ? 'bg-[#C9A227]/40' : 'bg-[#E5E7EB]'}`} />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Form Area ── */}
        <section className={`mx-auto px-4 sm:px-6 py-12 lg:py-16 ${currentStep === 3 ? 'max-w-[1200px]' : 'max-w-3xl'}`}>
          <AnimatePresence mode="wait">
            {/* ════════════════════════════════════════════════════════════
                STEP 1 — INFORMASI PRIBADI
            ════════════════════════════════════════════════════════════ */}
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.35 }}
                className="rounded-[20px] border border-[#E5E7EB]/80 bg-white p-8 shadow-sm"
              >
                <div className="mb-8 flex items-center gap-3 border-b border-[#E5E7EB]/50 pb-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8F8F7] text-[#111827]">
                    <User className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#111827] tracking-tight">Informasi Pribadi</h2>
                    <p className="text-sm text-[#6B7280] mt-0.5">Data ini digunakan untuk keperluan reservasi Anda</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div className="space-y-2.5">
                    <label className="text-[14px] font-semibold text-[#374151]">Nama Lengkap</label>
                    <Input
                      id="field-name"
                      placeholder="Masukkan nama Anda"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="h-12 rounded-[12px] border-[#E5E7EB] bg-white text-[#111827] text-[15px] transition-all focus:border-[#C9A227] focus:ring-1 focus:ring-[#C9A227] shadow-sm"
                    />
                  </div>
                  <div className="space-y-2.5">
                    <label className="text-[14px] font-semibold text-[#374151]">Alamat Email</label>
                    <Input
                      id="field-email"
                      type="email"
                      placeholder="email@contoh.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="h-12 rounded-[12px] border-[#E5E7EB] bg-white text-[#111827] text-[15px] transition-all focus:border-[#C9A227] focus:ring-1 focus:ring-[#C9A227] shadow-sm"
                    />
                  </div>
                  <div className="space-y-2.5 sm:col-span-2">
                    <label className="text-[14px] font-semibold text-[#374151]">Nomor WhatsApp</label>
                    <Input
                      id="field-whatsapp"
                      placeholder="+62 812..."
                      value={formData.whatsapp}
                      onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                      className="h-12 rounded-[12px] border-[#E5E7EB] bg-white text-[#111827] text-[15px] transition-all focus:border-[#C9A227] focus:ring-1 focus:ring-[#C9A227] shadow-sm"
                    />
                  </div>
                </div>

                {/* Catatan Tambahan (opsional, di step 1 agar bisa diisi) */}
                <div className="mt-6 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[14px] font-semibold text-[#374151]">Catatan Tambahan</label>
                    <span className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-widest bg-[#F3F4F6] px-2 py-0.5 rounded-[6px]">Opsional</span>
                  </div>
                  <textarea
                    rows={3}
                    placeholder="Contoh: tema foto casual, ingin menggunakan properti tertentu..."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full rounded-[14px] border border-[#E5E7EB] bg-white p-4 text-[15px] text-[#111827] placeholder:text-[#9CA3AF] transition-all focus:border-[#C9A227] focus:outline-none focus:ring-1 focus:ring-[#C9A227] resize-none shadow-sm"
                  />
                </div>
              </motion.div>
            )}

            {/* ════════════════════════════════════════════════════════════
                STEP 2 — PILIH LAYANAN
            ════════════════════════════════════════════════════════════ */}
            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.35 }}
                className="rounded-[20px] border border-[#E5E7EB]/80 bg-white p-8 shadow-sm"
              >
                <div className="mb-8 flex items-center gap-3 border-b border-[#E5E7EB]/50 pb-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8F8F7] text-[#111827]">
                    <Camera className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#111827] tracking-tight">Pilih Layanan</h2>
                    <p className="text-sm text-[#6B7280] mt-0.5">Pilih jenis fotografi yang sesuai dengan kebutuhan Anda</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {SERVICES.map((svc) => {
                    const isSelected = selectedService === svc.slug;
                    const IconComp = SERVICE_ICON_MAP[svc.slug] || Camera;
                    return (
                      <button
                        key={svc.slug}
                        type="button"
                        id={`service-${svc.slug}`}
                        onClick={() => setSelectedService(svc.slug)}
                        className={`relative group text-left rounded-[16px] border-2 p-5 transition-all duration-300 ${
                          isSelected
                            ? 'border-[#C9A227] bg-[#C9A227]/[0.03] shadow-[0_4px_20px_rgb(201,162,39,0.12)] scale-[1.01]'
                            : 'border-[#E5E7EB] bg-white hover:border-[#C9A227]/40 hover:shadow-md'
                        }`}
                      >
                        {isSelected && (
                          <div className="absolute -top-2.5 -right-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#C9A227] shadow-md z-10">
                            <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />
                          </div>
                        )}
                        <div className="flex items-start gap-4">
                          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                            isSelected ? 'bg-[#C9A227]/10' : 'bg-[#F3F4F6] group-hover:bg-[#C9A227]/10'
                          }`}>
                            <IconComp className={`h-5 w-5 ${isSelected ? 'text-[#C9A227]' : 'text-[#6B7280] group-hover:text-[#C9A227]'}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className={`text-[15px] font-bold mb-1 ${isSelected ? 'text-[#111827]' : 'text-[#374151]'}`}>
                              {svc.title}
                            </h3>
                            <p className="text-[12px] text-[#6B7280] leading-snug line-clamp-2">{svc.description}</p>
                            <div className="flex flex-wrap items-center gap-3 mt-3">
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#9CA3AF]">
                                <Clock className="h-3 w-3" />
                                {svc.duration}
                              </span>
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#9CA3AF]">
                                <MapPin className="h-3 w-3" />
                                {svc.location}
                              </span>
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* ════════════════════════════════════════════════════════════
                STEP 3 — PILIH PAKET
            ════════════════════════════════════════════════════════════ */}
            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.35 }}
                className="rounded-[20px] border border-[#E5E7EB]/80 bg-white p-8 shadow-sm"
              >
                <div className="mb-8 flex items-center gap-3 border-b border-[#E5E7EB]/50 pb-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8F8F7] text-[#111827]">
                    <Package className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#111827] tracking-tight">Pilih Paket</h2>
                    <p className="text-sm text-[#6B7280] mt-0.5">
                      Untuk layanan <span className="font-semibold text-[#111827]">{selectedServiceData?.title}</span> — pilih paket yang sesuai
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6 xl:gap-7">
                  {packages.map((pkg) => {
                    const isSelected = selectedPackage === pkg.id;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        id={`package-${pkg.id}`}
                        onClick={() => setSelectedPackage(pkg.id)}
                        className={`relative group flex h-full w-full flex-col rounded-[18px] border-2 p-5 text-left transition-all duration-300 sm:p-6 lg:p-7 xl:p-8 ${
                          isSelected
                            ? 'border-[#C9A227] bg-[#C9A227]/[0.03] shadow-[0_8px_24px_rgba(17,24,39,0.08)] scale-[1.01]'
                            : 'border-[#E5E7EB] bg-white hover:border-[#C9A227]/40 hover:shadow-[0_8px_24px_rgba(17,24,39,0.04)]'
                        }`}
                      >
                        {isSelected && (
                          <div className="absolute -right-2.5 -top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#111827] shadow-md">
                            <Check className="h-4 w-4 text-[#C9A227]" strokeWidth={3} />
                          </div>
                        )}

                        {pkg.badge && (
                          <div className="mb-4">
                            <span className={`inline-block rounded-[7px] px-2.5 py-1.5 text-[10px] font-bold tracking-[0.16em] uppercase ${
                              isSelected
                                ? 'bg-[#111827] text-[#C9A227]'
                                : 'bg-[#F3F4F6] text-[#6B7280] group-hover:bg-[#111827] group-hover:text-[#C9A227] transition-colors'
                            }`}>
                              {pkg.badge}
                            </span>
                          </div>
                        )}

                        <div className="flex flex-col gap-2">
                          <h3 className={`text-lg font-bold tracking-tight sm:text-[1.05rem] ${isSelected ? 'text-[#111827]' : 'text-[#374151]'}`}>
                            {pkg.name}
                          </h3>

                          <div className="flex items-baseline gap-1">
                            <span className={`text-[28px] font-extrabold leading-none tracking-tight ${isSelected ? 'text-[#C9A227]' : 'text-[#111827]'}`}>
                              {pkg.price}
                            </span>
                          </div>

                          {selectedService !== 'wedding' && (
                            <div className="flex items-center gap-2 text-[13px] font-medium text-[#6B7280]">
                              <Clock className="h-3.5 w-3.5" />
                              <span>{pkg.duration}</span>
                            </div>
                          )}
                        </div>

                        <div className="my-5 h-px w-full bg-[#E5E7EB]/70" />

                        <ul className="mt-0 flex w-full flex-1 flex-col gap-2.5 sm:gap-3">
                          {pkg.features.map((f, i) => (
                            <li key={i} className="flex items-start gap-2.5 text-[13px] leading-[1.6] text-[#4B5563]">
                              <div className="mt-[4px] flex h-3.5 w-3.5 flex-shrink-0 items-center justify-center rounded-full bg-[#F3F4F6]">
                                <Check className={`h-2.5 w-2.5 ${isSelected ? 'text-[#C9A227]' : 'text-[#9CA3AF]'}`} strokeWidth={3} />
                              </div>
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>

                        <div className={`mt-6 flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition-all ${
                          isSelected
                            ? 'border-[#C9A227] bg-[#111827] text-[#C9A227]'
                            : 'border-[#E5E7EB] bg-[#F8F8F7] text-[#111827] group-hover:border-[#C9A227]/30 group-hover:bg-[#F7F4ED]'
                        }`}>
                          <span>Pilih Paket</span>
                          <ChevronRight className="h-4 w-4" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* ════════════════════════════════════════════════════════════
                STEP 4 — PILIH LOKASI
            ════════════════════════════════════════════════════════════ */}
            {currentStep === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.35 }}
                className="rounded-[20px] border border-[#E5E7EB]/80 bg-white p-8 shadow-sm"
              >
                <div className="mb-8 flex items-center gap-3 border-b border-[#E5E7EB]/50 pb-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8F8F7] text-[#111827]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#111827] tracking-tight">Pilih Lokasi</h2>
                    <p className="text-sm text-[#6B7280] mt-0.5">
                      Lokasi pemotretan untuk layanan <span className="font-semibold text-[#111827]">{selectedServiceData?.title}</span>
                    </p>
                  </div>
                </div>

                {locationOptions.length === 1 ? (
                  // Auto-selected (single option)
                  <div className="rounded-[16px] border-2 border-[#C9A227] bg-[#C9A227]/[0.03] p-6 flex items-center gap-5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#C9A227]/10">
                      <MapPin className="h-5 w-5 text-[#C9A227]" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#9CA3AF] mb-1">Lokasi Pemotretan</p>
                      <p className="text-[17px] font-bold text-[#111827]">{locationOptions[0]}</p>
                      <p className="text-[12px] text-[#6B7280] mt-1">
                        Layanan <span className="font-semibold">{selectedServiceData?.title}</span> hanya tersedia di lokasi ini.
                      </p>
                    </div>
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C9A227] shadow-sm">
                      <Check className="h-4 w-4 text-white" strokeWidth={3} />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {locationOptions.map((loc) => {
                      const isSelected = selectedLocation === loc;
                      return (
                        <button
                          key={loc}
                          type="button"
                          id={`location-${loc.replace(/\s+/g, '-').toLowerCase()}`}
                          onClick={() => setSelectedLocation(loc)}
                          className={`relative group text-left rounded-[16px] border-2 p-6 transition-all duration-300 ${
                            isSelected
                              ? 'border-[#C9A227] bg-[#C9A227]/[0.03] shadow-[0_4px_20px_rgb(201,162,39,0.12)] scale-[1.01]'
                              : 'border-[#E5E7EB] bg-white hover:border-[#C9A227]/40 hover:shadow-md'
                          }`}
                        >
                          {isSelected && (
                            <div className="absolute -top-2.5 -right-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#C9A227] shadow-md z-10">
                              <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />
                            </div>
                          )}
                          <div className="flex items-center gap-4">
                            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-colors ${
                              isSelected ? 'bg-[#C9A227]/10' : 'bg-[#F3F4F6] group-hover:bg-[#C9A227]/10'
                            }`}>
                              <MapPin className={`h-5 w-5 ${isSelected ? 'text-[#C9A227]' : 'text-[#6B7280] group-hover:text-[#C9A227]'}`} />
                            </div>
                            <div>
                              <h3 className={`text-[16px] font-bold ${isSelected ? 'text-[#111827]' : 'text-[#374151]'}`}>{loc}</h3>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {showLocationDetailForm && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="mt-6 rounded-[18px] border border-[#E5E7EB] bg-[#FAFAFA] p-6"
                  >
                    <div className="mb-5 flex items-center justify-between gap-3 border-b border-[#E5E7EB] pb-3">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">Detail Lokasi</p>
                        <h3 className="mt-1 text-base font-bold text-[#111827]">{selectedLocation}</h3>
                      </div>
                    </div>

                    <div className="space-y-5">
                      <div className="space-y-2.5">
                        <label className="text-[14px] font-semibold text-[#374151]">{getLocationFieldLabels(selectedService, selectedLocation).name}</label>
                        <Input
                          value={locationDetails.locationName}
                          onChange={(e) => setLocationDetails((prev) => ({ ...prev, locationName: e.target.value }))}
                          placeholder={selectedLocation === 'Venue pilihan Anda' ? 'Contoh: Gedung Graha Cakrawala' : 'Masukkan nama lokasi'}
                          className="h-12 rounded-[12px] border-[#E5E7EB] bg-white text-[#111827] text-[15px] transition-all focus:border-[#C9A227] focus:ring-1 focus:ring-[#C9A227] shadow-sm"
                        />
                      </div>

                      <div className="space-y-2.5">
                        <label className="text-[14px] font-semibold text-[#374151]">{getLocationFieldLabels(selectedService, selectedLocation).address}</label>
                        <Input
                          value={locationDetails.locationAddress}
                          onChange={(e) => setLocationDetails((prev) => ({ ...prev, locationAddress: e.target.value }))}
                          placeholder={selectedLocation === 'Venue pilihan Anda' ? 'Contoh: Jl. ...' : 'Masukkan alamat lokasi'}
                          className="h-12 rounded-[12px] border-[#E5E7EB] bg-white text-[#111827] text-[15px] transition-all focus:border-[#C9A227] focus:ring-1 focus:ring-[#C9A227] shadow-sm"
                        />
                      </div>

                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-3">
                          <label className="text-[14px] font-semibold text-[#374151]">{getLocationFieldLabels(selectedService, selectedLocation).note}</label>
                          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#9CA3AF]">Opsional</span>
                        </div>
                        <textarea
                          rows={3}
                          value={locationDetails.locationNote}
                          onChange={(e) => setLocationDetails((prev) => ({ ...prev, locationNote: e.target.value }))}
                          placeholder={selectedLocation === 'Venue pilihan Anda' ? 'Contoh: Ballroom lantai 2, akses melalui pintu utama' : 'Tambahkan catatan lokasi jika diperlukan'}
                          className="w-full rounded-[14px] border border-[#E5E7EB] bg-white p-4 text-[15px] text-[#111827] placeholder:text-[#9CA3AF] transition-all focus:border-[#C9A227] focus:outline-none focus:ring-1 focus:ring-[#C9A227] resize-none shadow-sm"
                        />
                      </div>

                      {selectedLocation === 'Venue pilihan Anda' && (
                        <p className="text-[12px] text-[#6B7280] leading-relaxed">
                          Masukkan nama dan alamat venue tempat acara wedding berlangsung.
                        </p>
                      )}
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* ════════════════════════════════════════════════════════════
                STEP 5 — JADWAL PEMOTRETAN
            ════════════════════════════════════════════════════════════ */}
            {currentStep === 5 && (
              <motion.div
                key="step5"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.35 }}
                className="rounded-[20px] border border-[#E5E7EB]/80 bg-white p-8 shadow-sm"
              >
                <div className="mb-8 flex items-center gap-3 border-b border-[#E5E7EB]/50 pb-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8F8F7] text-[#111827]">
                    <Calendar className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#111827] tracking-tight">Jadwal Pemotretan</h2>
                    <p className="text-sm text-[#6B7280] mt-0.5">Tentukan tanggal dan waktu untuk sesi foto Anda</p>
                  </div>
                </div>

                {/* Tanggal */}
                <div className="mb-8 space-y-2.5">
                  <label className="text-[14px] font-semibold text-[#374151]">Tanggal Pemotretan</label>
                  <div className="max-w-sm">
                    <Input
                      id="field-date"
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="h-12 w-full rounded-[12px] border-[#E5E7EB] bg-white text-[#111827] text-[15px] transition-all focus:border-[#C9A227] focus:ring-1 focus:ring-[#C9A227] shadow-sm"
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                </div>

                {selectedDuration?.unit === 'day' ? (
                  <div className="rounded-[16px] border-2 border-[#C9A227] bg-[#C9A227]/[0.03] p-6">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">Durasi Layanan</p>
                        <p className="mt-1 text-lg font-bold text-[#111827]">{selectedDuration.label}</p>
                        <p className="mt-1 text-sm text-[#6B7280]">Tanggal acara menggunakan kapasitas Wedding pada hari yang dipilih.</p>
                      </div>
                      {formData.date && (
                        <span className={`shrink-0 text-xs font-semibold ${availabilityError || isDateUnavailable ? 'text-red-600' : 'text-green-600'}`}>
                          {isCheckingAvailability ? 'Memeriksa...' : availabilityError || (isDateUnavailable ? 'Tanggal tidak tersedia' : 'Tanggal tersedia')}
                        </span>
                      )}
                    </div>
                  </div>
                ) : selectedDuration?.unit === 'hour' ? (
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <div>
                        <label className="text-[14px] font-semibold text-[#374151]">Jam Mulai</label>
                        <p className="mt-1 text-xs text-[#6B7280]">Durasi layanan: {selectedDuration.label}</p>
                      </div>
                      {formData.date && (
                        <span className="text-xs font-medium text-[#C9A227]">
                          {isCheckingAvailability ? 'Memeriksa...' : 'Data diperbarui'}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                      {TIME_SLOTS.map((slot) => {
                        const slotStatus = slotAvailability[slot] || 'Tersedia';
                        const isOperatingHoursExceeded = slotStatus === 'Di luar jam operasional';
                        const isBooked = slotStatus === 'Sudah dipesan';
                        const isUnavailable = isBooked || isOperatingHoursExceeded;
                        const isSelected = selectedTime === slot;
                        return (
                          <button
                            key={slot}
                            id={`time-${slot.replace(':', '')}`}
                            type="button"
                            disabled={!formData.date || isUnavailable || isCheckingAvailability}
                            onClick={() => !isUnavailable && setSelectedTime(slot)}
                            className={`relative flex flex-col items-center justify-center rounded-[12px] border p-3.5 transition-all duration-200 ${
                              isUnavailable
                                ? 'cursor-not-allowed border-[#E5E7EB] bg-[#F3F4F6] opacity-60'
                                : isSelected
                                  ? 'border-[#111827] bg-[#111827] text-white shadow-md z-10'
                                  : 'border-[#E5E7EB] bg-white text-[#374151] hover:border-[#C9A227] hover:text-[#C9A227] hover:bg-[#C9A227]/5 hover:shadow-sm'
                            } ${!formData.date ? 'opacity-50 cursor-not-allowed' : ''}`}
                          >
                            <span className={`text-[17px] font-bold tracking-tight ${isSelected ? 'text-white' : ''}`}>{slot}</span>
                            <span className={`mt-1 text-[11px] font-semibold text-center ${
                              isSelected ? 'text-[#C9A227]' : isUnavailable ? 'text-[#9CA3AF]' : 'text-[#6B7280]'
                            }`}>
                              {isOperatingHoursExceeded ? 'Di luar jam operasional' : isBooked ? 'Dipesan' : 'Tersedia'}
                            </span>
                            {isSelected && <span className="mt-1 text-[10px] text-[#C9A227]">s.d. {addHours(slot, selectedDuration.value)}</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 rounded-[12px] border border-amber-100 bg-amber-50 p-4 text-[13.5px] font-medium text-amber-800">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>Durasi layanan belum dikonfigurasi untuk paket ini.</span>
                  </div>
                )}
              </motion.div>
            )}

            {/* ════════════════════════════════════════════════════════════
                STEP 6 — KONFIRMASI & RINGKASAN
            ════════════════════════════════════════════════════════════ */}
            {currentStep === 6 && (
              <motion.div
                key="step6"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.35 }}
                className="rounded-[20px] border border-[#E5E7EB]/80 bg-white p-8 shadow-sm"
              >
                <div className="mb-8 flex items-center gap-3 border-b border-[#E5E7EB]/50 pb-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8F8F7] text-[#111827]">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#111827] tracking-tight">Konfirmasi Booking</h2>
                    <p className="text-sm text-[#6B7280] mt-0.5">Periksa kembali sebelum mengirim booking Anda</p>
                  </div>
                </div>

                {/* Ringkasan */}
                <div className="space-y-0 divide-y divide-[#F3F4F6]">
                  {/* Layanan */}
                  <div className="flex items-start justify-between py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F3F4F6]">
                        <Camera className="h-4 w-4 text-[#C9A227]" />
                      </div>
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">Layanan</p>
                        <p className="text-[15px] font-bold text-[#111827] mt-0.5">{selectedServiceData?.title}</p>
                      </div>
                    </div>
                  </div>

                  {/* Paket */}
                  <div className="flex items-start justify-between py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F3F4F6]">
                        <Package className="h-4 w-4 text-[#C9A227]" />
                      </div>
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">Paket</p>
                        <p className="text-[15px] font-bold text-[#111827] mt-0.5">{selectedPkg?.name}</p>
                        {selectedPkg?.duration && (
                          <p className="text-[12px] text-[#6B7280] mt-0.5 flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {selectedPkg.duration}
                          </p>
                        )}
                      </div>
                    </div>
                    <p className="text-[15px] font-bold text-[#111827]">{selectedPkg?.price}</p>
                  </div>

                  {/* Lokasi */}
                  <div className="flex items-start justify-between py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F3F4F6]">
                        <MapPin className="h-4 w-4 text-[#C9A227]" />
                      </div>
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">Lokasi</p>
                        {paymentMethod === 'Cash' ? (
                          cashLocationOption === 'Home Service' ? (
                            <>
                              <p className="text-[15px] font-bold text-[#111827] mt-0.5">Home Service (Rumah Customer)</p>
                              <div className="mt-1.5 text-[12px] text-[#4B5563]">
                                <p><span className="font-semibold">Alamat:</span> {homeServiceAddress.trim() || <span className="italic text-[#9CA3AF]">Belum diisi</span>}</p>
                                {homeServiceNote.trim() && (
                                  <p className="mt-0.5"><span className="font-semibold">Catatan:</span> {homeServiceNote.trim()}</p>
                                )}
                              </div>
                            </>
                          ) : (
                            <>
                              <p className="text-[15px] font-bold text-[#111827] mt-0.5">Bayar di Studio</p>
                              <p className="text-[12px] text-[#4B5563] mt-0.5">{STUDIO_ADDRESS}</p>
                            </>
                          )
                        ) : (
                          <>
                            <p className="text-[15px] font-bold text-[#111827] mt-0.5">{selectedLocation}</p>
                            {showLocationDetailForm && (
                              <div className="mt-3 space-y-1 text-[12px] text-[#4B5563]">
                                {locationDetails.locationName && (
                                  <p><span className="font-semibold">{getLocationFieldLabels(selectedService, selectedLocation).name}:</span> {locationDetails.locationName}</p>
                                )}
                                {locationDetails.locationAddress && (
                                  <p><span className="font-semibold">Alamat:</span> {locationDetails.locationAddress}</p>
                                )}
                                {locationDetails.locationNote && (
                                  <p><span className="font-semibold">Catatan:</span> {locationDetails.locationNote}</p>
                                )}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Tanggal */}
                  <div className="flex items-start justify-between py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F3F4F6]">
                        <CalendarDays className="h-4 w-4 text-[#C9A227]" />
                      </div>
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">Tanggal</p>
                        <p className="text-[15px] font-bold text-[#111827] mt-0.5">{formatTanggalIndonesia(formData.date)}</p>
                      </div>
                    </div>
                  </div>

                  {selectedDuration?.unit === 'hour' ? (
                    <div className="flex items-start justify-between py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F3F4F6]">
                          <Clock className="h-4 w-4 text-[#C9A227]" />
                        </div>
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">Jam Mulai</p>
                          <p className="text-[15px] font-bold text-[#111827] mt-0.5">{selectedTime}–{addHours(selectedTime, selectedDuration.value)} WIB</p>
                          <p className="mt-0.5 text-xs text-[#6B7280]">Durasi Layanan: {selectedDuration.label}</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F3F4F6]">
                          <CalendarDays className="h-4 w-4 text-[#C9A227]" />
                        </div>
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">Durasi Layanan</p>
                          <p className="text-[15px] font-bold text-[#111827] mt-0.5">{selectedDuration?.label || '-'}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Data customer */}
                  <div className="flex items-start justify-between py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F3F4F6]">
                        <User className="h-4 w-4 text-[#C9A227]" />
                      </div>
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">Customer</p>
                        <p className="text-[15px] font-bold text-[#111827] mt-0.5">{formData.name}</p>
                        <p className="text-[12px] text-[#6B7280]">{formData.email}</p>
                        <p className="text-[12px] text-[#6B7280]">{formData.whatsapp}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Harga Total */}
                <div className="mt-6 rounded-[16px] bg-[#F8F8F7] border border-[#E5E7EB] p-6">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[14px] font-semibold text-[#4B5563]">Subtotal</span>
                    <span className="text-[15px] font-bold text-[#111827]">{selectedPkg?.price}</span>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t border-[#E5E7EB]">
                    <span className="text-[15px] font-bold text-[#111827]">DP ({DP_PERCENTAGE}%)</span>
                    <span className="text-[22px] font-black text-[#C9A227]">
                      {selectedPkg
                        ? `Rp ${Math.round(selectedPkg.priceRaw / 2).toLocaleString('id-ID')}`
                        : 'Rp 0'}
                    </span>
                  </div>
                    <div className="flex justify-between items-center pt-3 mt-3 border-t border-dashed border-[#E5E7EB]">
                      <span className="text-[14px] font-semibold text-[#4B5563]">Sisa Pembayaran</span>
                      <span className="text-[15px] font-bold text-[#111827]">
                        {selectedPkg ? `Rp ${calculatePaymentBreakdown(selectedPkg.priceRaw).remainingAmount.toLocaleString('id-ID')}` : 'Rp 0'}
                      </span>
                    </div>
                </div>

                  <fieldset className="mt-5 space-y-3">
                    <legend className="text-sm font-bold text-[#111827]">Pilih Metode Pembayaran</legend>
                    {(['Cash', 'Pembayaran Online'] as BookingPaymentMethod[]).map((method) => (
                      <label key={method} className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#E5E7EB] bg-white p-4">
                        <input
                          type="radio"
                          name="payment-method"
                          value={method}
                          checked={paymentMethod === method}
                          onChange={() => setPaymentMethod(method)}
                          className="h-4 w-4 accent-[#C9A227]"
                        />
                        <span className="text-sm font-semibold text-[#111827]">{method}</span>
                      </label>
                    ))}
                  </fieldset>

                  {paymentMethod === 'Cash' && (
                    <div className="mt-5 space-y-4 rounded-xl border border-amber-200 bg-amber-50/60 p-5 text-sm text-amber-900">
                      <div>
                        <p className="font-bold text-[#111827] text-[15px]">Pilihan Layanan Pembayaran Cash</p>
                        <p className="text-xs text-[#6B7280] mt-0.5">
                          Tentukan apakah Anda akan datang ke studio atau menginginkan layanan Home Service.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label
                          className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-all ${
                            cashLocationOption === 'Bayar di Studio'
                              ? 'border-[#C9A227] bg-white shadow-sm ring-1 ring-[#C9A227]'
                              : 'border-[#E5E7EB] bg-white hover:border-[#C9A227]/40'
                          }`}
                        >
                          <input
                            type="radio"
                            name="cash-location-option"
                            value="Bayar di Studio"
                            checked={cashLocationOption === 'Bayar di Studio'}
                            onChange={() => setCashLocationOption('Bayar di Studio')}
                            className="mt-1 h-4 w-4 accent-[#C9A227]"
                          />
                          <div>
                            <p className="font-bold text-[#111827] text-sm">Bayar di Studio</p>
                            <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">
                              Customer datang langsung ke Frame Studio untuk pembayaran DP tunai.
                            </p>
                          </div>
                        </label>

                        <label
                          className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-all ${
                            cashLocationOption === 'Home Service'
                              ? 'border-[#C9A227] bg-white shadow-sm ring-1 ring-[#C9A227]'
                              : 'border-[#E5E7EB] bg-white hover:border-[#C9A227]/40'
                          }`}
                        >
                          <input
                            type="radio"
                            name="cash-location-option"
                            value="Home Service"
                            checked={cashLocationOption === 'Home Service'}
                            onChange={() => setCashLocationOption('Home Service')}
                            className="mt-1 h-4 w-4 accent-[#C9A227]"
                          />
                          <div>
                            <p className="font-bold text-[#111827] text-sm">Home Service</p>
                            <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">
                              Karyawan datang ke rumah customer untuk sesi dan pembayaran.
                            </p>
                          </div>
                        </label>
                      </div>

                      {cashLocationOption === 'Bayar di Studio' && (
                        <div className="mt-3 rounded-xl border border-amber-200/80 bg-white p-4 text-xs text-[#4B5563]">
                          <p className="font-bold text-[#111827] text-sm mb-1">Lokasi Studio Frame Studio:</p>
                          <p className="leading-relaxed">{STUDIO_ADDRESS}</p>
                          <a
                            href={STUDIO_MAPS_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2.5 inline-flex items-center gap-1.5 font-semibold text-[#C9A227] hover:underline"
                          >
                            Buka di Google Maps →
                          </a>
                          <p className="mt-3 border-t border-[#F3F4F6] pt-2 text-[11.5px] text-[#6B7280]">
                            DP sebesar 50% dari total harga wajib dibayarkan di studio dalam waktu 24 jam sebelum sesi foto.
                          </p>
                        </div>
                      )}

                      {cashLocationOption === 'Home Service' && (
                        <div className="mt-3 space-y-3.5 rounded-xl border border-amber-200/80 bg-white p-4">
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[#374151]">
                              Alamat Rumah <span className="text-red-500">*</span>
                            </label>
                            <textarea
                              rows={3}
                              value={homeServiceAddress}
                              onChange={(e) => setHomeServiceAddress(e.target.value)}
                              placeholder="Masukkan alamat rumah untuk petunjuk admin (nama jalan, nomor, RT/RW, kelurahan)..."
                              className="w-full rounded-xl border border-[#E5E7EB] p-3 text-xs text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#C9A227] focus:outline-none focus:ring-1 focus:ring-[#C9A227] resize-none"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[#374151]">
                              Lokasi Rumah <span className="text-red-500">*</span>
                            </label>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setLocationPickerOpen(true)}
                              className="h-10 w-full sm:w-auto px-4 rounded-lg text-xs font-semibold border-[#C9A227] text-[#C9A227] hover:bg-[#C9A227]/10 transition-all"
                            >
                              <MapPin className="h-3.5 w-3.5 mr-1.5" />
                              Pilih Titik Lokasi
                            </Button>
                            <HomeServiceLocationPicker
                              open={locationPickerOpen}
                              onOpenChange={setLocationPickerOpen}
                              initialLat={homeServiceCoords?.lat ?? null}
                              initialLon={homeServiceCoords?.lon ?? null}
                              onConfirm={applyHomeServiceCoords}
                            />
                          </div>

                          {homeServiceCoords && distanceResult && (
                            <div className={`rounded-xl p-3.5 text-xs border ${
                              distanceResult.isWithinRadius
                                ? 'bg-green-50/90 border-green-200 text-green-800'
                                : 'bg-amber-50/90 border-amber-200 text-amber-900'
                            }`}>
                              <p className="font-semibold text-sm flex items-center gap-1.5">
                                <Check className="h-4 w-4 shrink-0" />
                                Lokasi berhasil dipilih
                              </p>
                              <div className="mt-2 flex items-center gap-1.5 font-bold text-sm">
                                <MapPin className="h-4 w-4 shrink-0" />
                                <span>Jarak dari Studio: {distanceResult.distanceKm} km</span>
                              </div>
                              {distanceResult.isWithinRadius ? (
                                <p className="mt-1.5 font-semibold text-green-700">
                                  Home Service GRATIS
                                </p>
                              ) : (
                                <div className="mt-1.5 space-y-0.5 text-amber-800">
                                  <p className="font-semibold">Di luar radius gratis 5 km.</p>
                                  <p className="text-[11.5px] leading-relaxed">
                                    Biaya Home Service akan dikonfirmasi oleh admin.
                                  </p>
                                </div>
                              )}
                            </div>
                          )}

                          {distanceError && (
                            <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs font-semibold text-red-700 flex items-start gap-2">
                              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                              <span>{distanceError}</span>
                            </div>
                          )}

                          <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-[#374151]">
                              Catatan Patokan Lokasi (Opsional)
                            </label>
                            <Input
                              value={homeServiceNote}
                              onChange={(e) => setHomeServiceNote(e.target.value)}
                              placeholder="Contoh: Depan lapangan volly, rumah pagar hitam"
                              className="h-9 rounded-lg border-[#E5E7EB] text-xs text-[#111827] focus:border-[#C9A227] focus:ring-1 focus:ring-[#C9A227]"
                            />
                          </div>

                          <div className="rounded-lg bg-amber-50/70 border border-amber-200/80 p-3 text-left">
                            <p className="text-xs text-amber-800 leading-relaxed">
                              Home Service gratis hingga 5 km dari studio. Untuk jarak lebih dari 5 km, biaya tambahan akan dikonfirmasi oleh admin.
                            </p>
                          </div>
                        </div>
                      )}

                      <p className="border-t border-amber-200/60 pt-3 text-[11.5px] font-semibold text-amber-700 leading-relaxed">
                        Booking akan ditahan maksimal 24 jam. Jika belum dikonfirmasi dalam batas waktu tersebut, booking dapat kedaluwarsa.
                      </p>
                    </div>
                  )}

                {/* Timer info */}
                <div className="mt-4 flex items-start gap-2 rounded-[12px] bg-amber-50 border border-amber-100 p-4">
                  <Clock className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-[13px] font-medium text-amber-700">
                    Setelah booking dibuat, Anda memiliki <span className="font-bold">24 jam</span> untuk membayar dan mengonfirmasi DP. Booking dapat kedaluwarsa jika melewati batas waktu.
                  </p>
                </div>

                {/* Error */}
                {error && (
                  <div className="mt-4 rounded-[12px] bg-red-50 p-3.5 text-[13px] font-semibold text-red-600 border border-red-100 flex items-start gap-2.5">
                    <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Step Error Message ── */}
          {stepError && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 flex items-start gap-2.5 rounded-[12px] bg-red-50 border border-red-100 p-4 text-[13px] font-semibold text-red-700"
            >
              <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>{stepError}</span>
            </motion.div>
          )}

          {/* ── Navigation Buttons ── */}
          <div className={`mt-6 flex ${currentStep > 1 ? 'justify-between' : 'justify-end'} gap-4`}>
            {currentStep > 1 && (
              <Button
                type="button"
                variant="outline"
                onClick={goBack}
                disabled={isLoading}
                className="h-12 px-6 rounded-[12px] border-[#E5E7EB] font-semibold text-[#374151] hover:bg-[#F8F8F7] hover:border-[#C9A227]/30 transition-all"
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Kembali
              </Button>
            )}

            {currentStep < 6 ? (
              <Button
                type="button"
                onClick={goNext}
                className="h-12 px-8 rounded-[12px] bg-[#111827] text-white font-semibold hover:bg-[#1f2937] hover:shadow-lg transition-all"
              >
                Lanjut
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleSubmit}
                disabled={isLoading}
                className="group relative h-[52px] px-10 rounded-[14px] bg-[#111827] text-white font-bold text-[15px] tracking-wide hover:bg-[#1f2937] hover:shadow-xl transition-all disabled:opacity-50"
              >
                {isLoading ? 'Memproses...' : (
                  <>
                    KIRIM BOOKING
                    <ArrowRight className="h-4 w-4 ml-2 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </Button>
            )}
          </div>

          {/* ── Security note ── */}
          <div className="mt-4 flex items-center justify-center gap-2 text-[11px] font-medium text-[#9CA3AF]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C9A227]" />
            Data Anda aman dan hanya digunakan untuk keperluan reservasi
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
