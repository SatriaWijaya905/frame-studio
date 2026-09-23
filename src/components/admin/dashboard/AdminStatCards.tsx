"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, Clock, UserPlus, Wallet, ArrowUpRight, AlertCircle } from 'lucide-react';

interface AdminStatCardsProps {
  stats: {
    totalCustomer: number;
    totalBooking: number;
    bookingMenunggu: number;
    totalPendapatan: number;
  };
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

export default function AdminStatCards({ stats: dataStats }: AdminStatCardsProps) {
  const formatIDR = (n: number) => `Rp ${new Intl.NumberFormat('id-ID').format(n)}`;

  const stats = [
    {
      title: "Total Booking",
      value: dataStats.totalBooking.toString(),
      icon: CalendarDays,
      trend: "Data aktual booking",
      trendUp: true,
      accent: "bg-[#111827] text-white",
      iconColor: "text-white"
    },
    {
      title: "Menunggu Konfirmasi",
      value: dataStats.bookingMenunggu.toString(),
      icon: Clock,
      trend: "Perlu ditindaklanjuti",
      trendUp: false,
      alert: dataStats.bookingMenunggu > 0,
      accent: "bg-orange-50",
      iconColor: "text-orange-500"
    },
    {
      title: "Total Customer",
      value: dataStats.totalCustomer.toString(),
      icon: UserPlus,
      trend: "Berdasarkan akun terdaftar",
      trendUp: true,
      accent: "bg-blue-50",
      iconColor: "text-blue-500"
    },
    {
      title: "Total Pendapatan",
      value: formatIDR(dataStats.totalPendapatan),
      icon: Wallet,
      trend: "Berdasarkan booking lunas",
      trendUp: true,
      accent: "bg-green-50",
      iconColor: "text-green-600"
    }
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
    >
      {stats.map((stat, index) => (
        <motion.div
          key={index}
          variants={itemVariants}
          className="group relative overflow-hidden rounded-[24px] border border-[#E5E7EB] bg-white p-6 shadow-sm transition-all hover:shadow-md hover:-translate-y-1"
        >
          <div className="flex items-start justify-between">
            <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${stat.accent} transition-transform group-hover:scale-110`}>
              <stat.icon className={`h-6 w-6 ${stat.iconColor}`} strokeWidth={2.5} />
            </div>
            
            {stat.alert && (
              <div className="flex items-center gap-1.5 rounded-full bg-orange-100 px-2.5 py-1 text-xs font-bold text-orange-600">
                <AlertCircle className="h-3.5 w-3.5" />
                Action
              </div>
            )}
            
            {!stat.alert && stat.trendUp && (
              <div className="flex items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-xs font-bold text-green-600">
                <ArrowUpRight className="h-3 w-3" />
              </div>
            )}
          </div>
          
          <div className="mt-6">
            <h3 className="text-3xl font-bold tracking-tight text-[#111827]">{stat.value}</h3>
            <p className="mt-1 text-sm font-medium text-[#6B7280]">{stat.title}</p>
          </div>
          
          <div className="mt-4 flex items-center gap-2">
            <p className={`text-xs font-medium ${stat.alert ? 'text-orange-500' : 'text-[#9CA3AF]'}`}>
              {stat.trend}
            </p>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
