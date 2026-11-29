'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { CalendarDays, Mail, MessageSquare, Phone, ShieldAlert } from 'lucide-react';
import { parseSpecialServiceDisplay } from '@/services/contactMessageService';

const STATUSES = ['Baru', 'Dibaca', 'Dibalas'] as const;
type MessageStatus = typeof STATUSES[number];

type ContactMessage = {
  id: string;
  name: string;
  email: string;
  whatsapp: string | null;
  shooting_date: string | null;
  service: string | null;
  message: string;
  status: MessageStatus;
  created_at: string;
};

const formatDate = (date: string | null, includeTime = false) => {
  if (!date) return '-';
  return new Date(date).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  });
};

const statusClassName: Record<MessageStatus, string> = {
  Baru: 'bg-amber-50 text-amber-700 border-amber-200',
  Dibaca: 'bg-blue-50 text-blue-700 border-blue-200',
  Dibalas: 'bg-green-50 text-green-700 border-green-200',
};

export default function AdminContactMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const fetchMessages = async () => {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from('contact_messages')
        .select('id, name, email, whatsapp, shooting_date, service, message, status, created_at')
        .order('created_at', { ascending: false });

      if (fetchError) {
        setError('Pesan masuk belum dapat dimuat. Silakan coba lagi.');
      } else {
        const loadedMessages = (data || []) as ContactMessage[];
        setMessages(loadedMessages);
        setSelectedMessage((current) => current ? loadedMessages.find((item) => item.id === current.id) || current : null);
      }
      setLoading(false);
    };

    fetchMessages();
  }, []);

  const updateStatus = async (message: ContactMessage, status: MessageStatus) => {
    if (status === message.status) return;
    setUpdatingId(message.id);
    const { error: updateError } = await supabase
      .from('contact_messages')
      .update({ status })
      .eq('id', message.id);

    if (updateError) {
      setError('Status pesan belum dapat diubah. Silakan coba lagi.');
    } else {
      const updatedMessage = { ...message, status };
      setMessages((current) => current.map((item) => item.id === message.id ? updatedMessage : item));
      setSelectedMessage((current) => current?.id === message.id ? updatedMessage : current);
      setError(null);
    }
    setUpdatingId(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#111827]">Pesan Masuk</h1>
        <p className="mt-1 text-sm text-[#6B7280]">Pesan dari formulir kontak Frame Studio.</p>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-600">
          <ShieldAlert className="h-5 w-5" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]">
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 font-medium text-gray-600">
                <tr>
                  <th className="px-6 py-4">Nama</th>
                  <th className="px-6 py-4">Layanan</th>
                  <th className="px-6 py-4">Tanggal Masuk</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr><td colSpan={4} className="px-6 py-10 text-center text-gray-500">Memuat pesan masuk...</td></tr>
                ) : messages.length === 0 ? (
                  <tr><td colSpan={4} className="px-6 py-10 text-center text-gray-500">Belum ada pesan masuk.</td></tr>
                ) : messages.map((message) => {
                  const serviceInfo = parseSpecialServiceDisplay(message.service);
                  return (
                  <tr
                    key={message.id}
                    onClick={() => setSelectedMessage(message)}
                    className={`cursor-pointer transition-colors hover:bg-gray-50 ${selectedMessage?.id === message.id ? 'bg-[#D4AF37]/5' : ''}`}
                  >
                    <td className="px-6 py-4">
                      <p className="font-semibold text-gray-900">{message.name}</p>
                      <p className="mt-1 text-xs text-gray-500">{message.email}</p>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {serviceInfo.isSpecial ? (
                        <div className="space-y-1">
                          <span className="inline-flex items-center rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#8A6D1B]">
                            {serviceInfo.label}
                          </span>
                          {serviceInfo.detail && (
                            <p className="text-xs font-medium text-gray-700">{serviceInfo.detail}</p>
                          )}
                        </div>
                      ) : (
                        serviceInfo.label
                      )}
                    </td>
                    <td className="px-6 py-4 text-gray-500">{formatDate(message.created_at, true)}</td>
                    <td className="px-6 py-4" onClick={(event) => event.stopPropagation()}>
                      <select
                        value={message.status}
                        disabled={updatingId === message.id}
                        onChange={(event) => updateStatus(message, event.target.value as MessageStatus)}
                        className={`rounded-full border px-3 py-1 text-xs font-semibold outline-none ${statusClassName[message.status]}`}
                      >
                        {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                      </select>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          {selectedMessage ? (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">Detail Pesan</p>
                  <h2 className="mt-1 text-xl font-bold text-[#111827]">{selectedMessage.name}</h2>
                </div>
                <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusClassName[selectedMessage.status]}`}>
                  {selectedMessage.status}
                </span>
              </div>
              <div className="space-y-3 text-sm">
                <p className="flex items-center gap-3 text-gray-600"><Mail className="h-4 w-4 text-[#D4AF37]" />{selectedMessage.email}</p>
                <p className="flex items-center gap-3 text-gray-600"><Phone className="h-4 w-4 text-[#D4AF37]" />{selectedMessage.whatsapp || '-'}</p>
                <p className="flex items-center gap-3 text-gray-600"><CalendarDays className="h-4 w-4 text-[#D4AF37]" />Tanggal pemotretan: {formatDate(selectedMessage.shooting_date)}</p>
                <div className="flex items-start gap-3 text-gray-600">
                  <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
                  {(() => {
                    const detailService = parseSpecialServiceDisplay(selectedMessage.service);
                    return detailService.isSpecial ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <span>Layanan:</span>
                        <span className="inline-flex items-center rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2.5 py-0.5 text-xs font-semibold text-[#8A6D1B]">
                          {detailService.label}
                        </span>
                        {detailService.detail && (
                          <span className="font-medium text-gray-800">({detailService.detail})</span>
                        )}
                      </div>
                    ) : (
                      <span>Layanan: {detailService.label}</span>
                    );
                  })()}
                </div>
              </div>
              <div className="rounded-xl bg-gray-50 p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">Pesan</p>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700">{selectedMessage.message}</p>
              </div>
              <p className="text-xs text-gray-400">Masuk {formatDate(selectedMessage.created_at, true)}</p>
            </div>
          ) : (
            <div className="flex min-h-[240px] flex-col items-center justify-center text-center text-gray-500">
              <MessageSquare className="mb-3 h-8 w-8 text-[#D4AF37]" />
              <p className="text-sm">Pilih pesan untuk melihat detailnya.</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
