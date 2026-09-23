"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CalendarDays, ChevronLeft, ChevronRight, Clock3, Loader2, Search, UserRound } from "lucide-react";
import { Input } from "@/components/ui/input";
import { supabase } from "@/lib/supabase";

type DateFilter = "all" | "today" | "tomorrow" | "week";
type BookingStatus = "Semua" | "Menunggu" | "Dikonfirmasi" | "Selesai" | "Ditolak" | "Dibatalkan";

type ScheduleRow = {
  id: string;
  booking_date: string | null;
  booking_time: string | null;
  booking_status: string | null;
  booking_code: string | null;
  customer_name: string | null;
  package_id: string | null;
  packages?: { title?: string | null } | { title?: string | null }[] | null;
};

const STATUS_OPTIONS: BookingStatus[] = [
  "Semua",
  "Menunggu",
  "Dikonfirmasi",
  "Selesai",
  "Ditolak",
  "Dibatalkan",
];

const STATUS_STYLES: Record<string, string> = {
  Menunggu: "border-amber-200 bg-amber-50 text-amber-700",
  Dikonfirmasi: "border-blue-200 bg-blue-50 text-blue-700",
  Selesai: "border-green-200 bg-green-50 text-green-700",
  Ditolak: "border-red-200 bg-red-50 text-red-700",
  Dibatalkan: "border-gray-200 bg-gray-50 text-gray-600",
};

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(dateValue: string | null) {
  if (!dateValue) return "-";
  const date = new Date(`${dateValue}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateValue;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatTime(timeValue: string | null) {
  if (!timeValue) return "-";
  return timeValue.slice(0, 5);
}

function getPackageTitle(row: ScheduleRow) {
  const relation = Array.isArray(row.packages) ? row.packages[0] : row.packages;
  return relation?.title || row.package_id || "-";
}

function getWeekRange() {
  const today = new Date();
  const start = new Date(today);
  const day = start.getDay();
  const distanceToMonday = day === 0 ? 6 : day - 1;
  start.setDate(start.getDate() - distanceToMonday);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return { start: toDateKey(start), end: toDateKey(end) };
}

export default function ScheduleManager() {
  const [rows, setRows] = useState<ScheduleRow[]>([]);
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [specificDate, setSpecificDate] = useState("");
  const [statusFilter, setStatusFilter] = useState<BookingStatus>("Semua");
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadSchedules = async () => {
      setIsLoading(true);
      const { data, error: fetchError } = await supabase
        .from("bookings")
        .select(
          "id, booking_date, booking_time, booking_status, booking_code, customer_name, package_id, packages(title)"
        );

      if (fetchError) {
        setError("Gagal memuat jadwal studio.");
        setRows([]);
      } else {
        setError(null);
        setRows((data || []) as ScheduleRow[]);
      }
      setIsLoading(false);
    };

    void loadSchedules();
  }, []);

  const filteredRows = useMemo(() => {
    const today = new Date();
    const todayKey = toDateKey(today);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowKey = toDateKey(tomorrow);
    const weekRange = getWeekRange();
    const normalizedSearch = search.trim().toLowerCase();

    return rows
      .filter((row) => {
        if (specificDate && row.booking_date !== specificDate) return false;
        if (!specificDate && dateFilter === "today" && row.booking_date !== todayKey) return false;
        if (!specificDate && dateFilter === "tomorrow" && row.booking_date !== tomorrowKey) return false;
        if (
          !specificDate &&
          dateFilter === "week" &&
          (!row.booking_date || row.booking_date < weekRange.start || row.booking_date > weekRange.end)
        ) return false;
        if (statusFilter !== "Semua" && row.booking_status !== statusFilter) return false;
        if (normalizedSearch) {
          const searchable = [row.customer_name, row.booking_code, getPackageTitle(row)]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
          if (!searchable.includes(normalizedSearch)) return false;
        }
        return true;
      })
      .toSorted((first, second) => {
        const firstDate = first.booking_date || "9999-12-31";
        const secondDate = second.booking_date || "9999-12-31";
        return `${firstDate}T${first.booking_time || "99:99"}`.localeCompare(
          `${secondDate}T${second.booking_time || "99:99"}`
        );
      });
  }, [dateFilter, rows, search, specificDate, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visibleRows = filteredRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleDateFilter = (value: DateFilter) => {
    setDateFilter(value);
    setSpecificDate("");
    setPage(1);
  };

  return (
    <div className="flex flex-col gap-6 pb-12 pt-2">
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
        <h1 className="text-2xl font-bold text-[#111827] sm:text-3xl">Jadwal Studio</h1>
        <p className="mt-1 text-sm text-[#6B7280]">Jadwal pemotretan berdasarkan booking yang tersimpan.</p>
      </motion.div>

      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.1 }}
        className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm"
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter periode">
              {([
                ["all", "Semua"],
                ["today", "Hari ini"],
                ["tomorrow", "Besok"],
                ["week", "Minggu ini"],
              ] as const).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => handleDateFilter(value)}
                  className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                    dateFilter === value && !specificDate
                      ? "bg-[#111827] text-white"
                      : "bg-[#FAFAFA] text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="relative w-full lg:max-w-xs">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
              <Input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Cari customer atau booking..."
                className="h-10 rounded-xl border-[#E5E7EB] pl-10 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-[#F3F4F6] pt-4 sm:flex-row sm:items-center">
            <label className="flex items-center gap-2 text-sm font-medium text-[#6B7280]">
              <CalendarDays className="h-4 w-4 text-[#D4AF37]" />
              <span className="whitespace-nowrap">Tanggal tertentu</span>
              <input
                type="date"
                value={specificDate}
                onChange={(event) => {
                  setSpecificDate(event.target.value);
                  setDateFilter("all");
                  setPage(1);
                }}
                className="h-10 rounded-xl border border-[#E5E7EB] px-3 text-sm font-normal text-[#111827] outline-none focus:border-[#D4AF37]"
              />
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-[#6B7280] sm:ml-auto">
              <span>Status</span>
              <select
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value as BookingStatus);
                  setPage(1);
                }}
                className="h-10 rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm font-normal text-[#111827] outline-none focus:border-[#D4AF37]"
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.2 }}
        className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-sm"
      >
        {isLoading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-sm text-[#6B7280]">
            <Loader2 className="h-7 w-7 animate-spin text-[#D4AF37]" />
            Memuat jadwal studio...
          </div>
        ) : error ? (
          <div className="px-6 py-16 text-center text-sm text-red-600">{error}</div>
        ) : filteredRows.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
            <CalendarDays className="h-10 w-10 text-[#D4AF37]" />
            <h2 className="mt-4 text-lg font-bold text-[#111827]">Belum ada jadwal studio.</h2>
            <p className="mt-1 text-sm text-[#6B7280]">Tidak ada booking yang sesuai dengan filter saat ini.</p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[900px] text-left text-sm text-[#6B7280]">
                <thead className="border-b border-[#E5E7EB] bg-[#FAFAFA]/70 text-xs uppercase tracking-wider text-[#9CA3AF]">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Tanggal</th>
                    <th className="px-6 py-4 font-semibold">Jam</th>
                    <th className="px-6 py-4 font-semibold">Customer</th>
                    <th className="px-6 py-4 font-semibold">Kode Booking</th>
                    <th className="px-6 py-4 font-semibold">Paket</th>
                    <th className="px-6 py-4 text-right font-semibold">Status Booking</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {visibleRows.map((row) => (
                    <tr key={row.id} className="transition-colors hover:bg-[#FAFAFA]/70">
                      <td className="whitespace-nowrap px-6 py-4 font-medium text-[#111827]">{formatDate(row.booking_date)}</td>
                      <td className="whitespace-nowrap px-6 py-4">{formatTime(row.booking_time)}</td>
                      <td className="whitespace-nowrap px-6 py-4 font-medium text-[#111827]">{row.customer_name || "-"}</td>
                      <td className="whitespace-nowrap px-6 py-4">{row.booking_code || "-"}</td>
                      <td className="whitespace-nowrap px-6 py-4">{getPackageTitle(row)}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-right">
                        <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-bold ${STATUS_STYLES[row.booking_status || ""] || "border-gray-200 bg-gray-50 text-gray-600"}`}>
                          {row.booking_status || "-"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-[#E5E7EB] md:hidden">
              {visibleRows.map((row) => (
                <article key={row.id} className="space-y-4 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-[#111827]">{row.customer_name || "-"}</p>
                      <p className="mt-1 text-xs text-[#6B7280]">{row.booking_code || "-"}</p>
                    </div>
                    <span className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-bold ${STATUS_STYLES[row.booking_status || ""] || "border-gray-200 bg-gray-50 text-gray-600"}`}>
                      {row.booking_status || "-"}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center gap-2 text-[#6B7280]"><CalendarDays className="h-4 w-4 text-[#D4AF37]" />{formatDate(row.booking_date)}</div>
                    <div className="flex items-center gap-2 text-[#6B7280]"><Clock3 className="h-4 w-4 text-[#D4AF37]" />{formatTime(row.booking_time)}</div>
                    <div className="col-span-2 flex items-center gap-2 text-[#6B7280]"><UserRound className="h-4 w-4 text-[#D4AF37]" />{getPackageTitle(row)}</div>
                  </div>
                </article>
              ))}
            </div>

            <div className="flex flex-col gap-3 border-t border-[#E5E7EB] px-5 py-4 text-sm text-[#6B7280] sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p>Menampilkan {((currentPage - 1) * pageSize) + 1}-{Math.min(currentPage * pageSize, filteredRows.length)} dari {filteredRows.length} jadwal</p>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2">
                  <span className="whitespace-nowrap">Per halaman</span>
                  <select
                    value={pageSize}
                    onChange={(event) => {
                      setPageSize(Number(event.target.value));
                      setPage(1);
                    }}
                    className="h-9 rounded-lg border border-[#E5E7EB] bg-white px-2 text-sm text-[#111827] outline-none focus:border-[#D4AF37]"
                  >
                    {[10, 20, 30].map((size) => <option key={size} value={size}>{size}</option>)}
                  </select>
                </label>
                <button type="button" aria-label="Halaman sebelumnya" disabled={currentPage === 1} onClick={() => setPage((current) => current - 1)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#6B7280] transition-colors hover:bg-[#FAFAFA] disabled:cursor-not-allowed disabled:opacity-40">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="min-w-16 text-center text-xs font-semibold text-[#111827]">{currentPage} / {totalPages}</span>
                <button type="button" aria-label="Halaman berikutnya" disabled={currentPage === totalPages} onClick={() => setPage((current) => current + 1)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#6B7280] transition-colors hover:bg-[#FAFAFA] disabled:cursor-not-allowed disabled:opacity-40">
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </motion.section>
    </div>
  );
}
