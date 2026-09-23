import React from 'react';
import BookingManager from '@/components/admin/booking/BookingManager';

export const metadata = {
  title: "Booking | Admin Frame Studio",
  description: "Kelola seluruh booking pelanggan Frame Studio.",
};

export default function AdminBookingPage() {
  return <BookingManager />;
}
