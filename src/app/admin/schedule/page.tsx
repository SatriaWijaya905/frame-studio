import React from 'react';
import ScheduleManager from '@/components/admin/schedule/ScheduleManager';

export const metadata = {
  title: "Jadwal | Admin Frame Studio",
  description: "Kelola jadwal sesi pemotretan Frame Studio.",
};

export default function AdminSchedulePage() {
  return <ScheduleManager />;
}
