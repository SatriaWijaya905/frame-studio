// ─── Profile Data ─────────────────────────────────────────────────────────────
export interface CustomerProfile {
  id: string;
  fullName: string;
  email: string;
  whatsapp: string;
  birthDate: string;
  gender: 'Laki-laki' | 'Perempuan' | '';
  address: string;
  bio: string;
  avatarUrl: string;
  memberSince: string;
  totalBookings: number;
  totalAlbums: number;
  memberStatus: 'Regular' | 'Silver' | 'Gold' | 'Platinum';
}

export const DUMMY_PROFILE: CustomerProfile = {
  id: 'cust-001',
  fullName: 'Putri Maharani',
  email: 'putri@email.com',
  whatsapp: '+62 895-0559-1122',
  birthDate: '1999-03-15',
  gender: 'Perempuan',
  address: 'Jl. Kemang Raya No. 45, Jakarta Selatan, DKI Jakarta 12730',
  bio: 'Pecinta fotografi dan momen berharga. Sering mengabadikan kenangan bersama keluarga dan orang-orang tersayang.',
  avatarUrl: '/images/i_pravatar_cc/51c87966a4042cdb.jpg',
  memberSince: 'Januari 2025',
  totalBookings: 5,
  totalAlbums: 4,
  memberStatus: 'Gold',
};

// ─── Settings Data ─────────────────────────────────────────────────────────────
export interface CustomerSettings {
  darkMode: boolean;
  language: 'id' | 'en';
  notifications: {
    email: boolean;
    bookingReminder: boolean;
    promo: boolean;
  };
}

export const DUMMY_SETTINGS: CustomerSettings = {
  darkMode: false,
  language: 'id',
  notifications: {
    email: true,
    bookingReminder: true,
    promo: false,
  },
};
