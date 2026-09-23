export interface Photo {
  id: string;
  url: string;
  name: string;
  isFavorite?: boolean;
}

export interface Album {
  id: string;
  name: string;
  category: 'wisuda' | 'wedding' | 'prewedding' | 'family' | 'product' | 'corporate';
  coverPhoto: string;
  photoCount: number;
  date: string;
  status: 'proses' | 'siap_diunduh' | 'selesai';
  paketName: string;
  fotografer: string;
  progress: {
    pemotretan: boolean;
    seleksiFoto: boolean;
    editing: boolean;
    qualityCheck: boolean;
    siapDiunduh: boolean;
  };
  photos: Photo[];
}

export const DUMMY_ALBUMS: Album[] = [
  {
    id: 'alb-001',
    name: 'Pre-Wedding Putri & Kevin',
    category: 'prewedding',
    coverPhoto: '/images/images_unsplash_com/db4784da635bd1ba.jpg',
    photoCount: 12,
    date: '24 Agustus 2026',
    status: 'selesai',
    paketName: 'Paket Prewedding Gold',
    fotografer: 'Budi Santoso',
    progress: { pemotretan: true, seleksiFoto: true, editing: true, qualityCheck: true, siapDiunduh: true },
    photos: [
      { id: 'p-101', name: 'Putri & Kevin - Sunset Kiss', url: '/images/images_unsplash_com/db4784da635bd1ba.jpg', isFavorite: true },
      { id: 'p-102', name: 'Putri & Kevin - Garden Stroll', url: '/images/images_unsplash_com/1e2bdbcb36767fba.jpg' },
      { id: 'p-103', name: 'Putri & Kevin - Studio Portrait', url: '/images/images_unsplash_com/4cf58f4b04c04f11.jpg' },
      { id: 'p-104', name: 'Putri & Kevin - Laughing Together', url: '/images/images_unsplash_com/57a8d53f4eec9192.jpg' },
      { id: 'p-105', name: 'Putri & Kevin - Classic Pose', url: '/images/images_unsplash_com/1e2bdbcb36767fba.jpg', isFavorite: true },
      { id: 'p-106', name: 'Putri & Kevin - Holding Hands', url: '/images/images_unsplash_com/4cf58f4b04c04f11.jpg' },
      { id: 'p-107', name: 'Putri & Kevin - Forest Path', url: '/images/images_unsplash_com/017b1b507e286319.jpg' },
      { id: 'p-108', name: 'Putri & Kevin - Close Up Portrait', url: '/images/images_unsplash_com/ed58ac0ae12b86f7.jpg' }
    ]
  },
  {
    id: 'alb-002',
    name: 'Wisuda Putri Maharani',
    category: 'wisuda',
    coverPhoto: '/images/images_unsplash_com/27360925b3244ea2.jpg',
    photoCount: 8,
    date: '15 Juli 2026',
    status: 'selesai',
    paketName: 'Paket Wisuda Platinum',
    fotografer: 'Andi Setiawan',
    progress: { pemotretan: true, seleksiFoto: true, editing: true, qualityCheck: true, siapDiunduh: true },
    photos: [
      { id: 'p-201', name: 'Putri Wisuda - Toga Portrait', url: '/images/images_unsplash_com/27360925b3244ea2.jpg', isFavorite: true },
      { id: 'p-202', name: 'Putri Wisuda - Family Joy', url: '/images/images_unsplash_com/a30649da6f420783.jpg' },
      { id: 'p-203', name: 'Putri Wisuda - Toga Throw', url: '/images/images_unsplash_com/e458f33a963ebaa0.jpg' },
      { id: 'p-204', name: 'Putri Wisuda - With Certificate', url: '/images/images_unsplash_com/8d630391101595e5.jpg' }
    ]
  },
  {
    id: 'alb-003',
    name: 'Foto Keluarga Besar 2026',
    category: 'family',
    coverPhoto: '/images/images_unsplash_com/55d47fe3fe52a7e9.jpg',
    photoCount: 15,
    date: '05 Agustus 2026',
    status: 'siap_diunduh',
    paketName: 'Paket Family Premium',
    fotografer: 'Diana Rini',
    progress: { pemotretan: true, seleksiFoto: true, editing: true, qualityCheck: true, siapDiunduh: true },
    photos: [
      { id: 'p-301', name: 'Keluarga Besar - Full Group', url: '/images/images_unsplash_com/55d47fe3fe52a7e9.jpg', isFavorite: true },
      { id: 'p-302', name: 'Keluarga Besar - Tiga Generasi', url: '/images/images_unsplash_com/55d47fe3fe52a7e9.jpg' },
      { id: 'p-303', name: 'Keluarga Besar - Anak-anak', url: '/images/images_unsplash_com/ea44128c5a2ce202.jpg' },
      { id: 'p-304', name: 'Keluarga Besar - Candid', url: '/images/images_unsplash_com/8ea8a82a708fa0e8.jpg' }
    ]
  },
  {
    id: 'alb-004',
    name: 'Personal Portrait Studio',
    category: 'corporate',
    coverPhoto: '/images/images_unsplash_com/9e4516db69047b7c.jpg',
    photoCount: 6,
    date: '30 Juli 2026',
    status: 'selesai',
    paketName: 'Paket Corporate Basic',
    fotografer: 'Rizal Fahmi',
    progress: { pemotretan: true, seleksiFoto: true, editing: true, qualityCheck: true, siapDiunduh: true },
    photos: [
      { id: 'p-401', name: 'Personal Portrait - Formal Black', url: '/images/images_unsplash_com/9e4516db69047b7c.jpg' },
      { id: 'p-402', name: 'Personal Portrait - Smart Casual', url: '/images/images_unsplash_com/c06e03a1d32dc032.jpg' },
      { id: 'p-403', name: 'Personal Portrait - Warm Smile', url: '/images/images_unsplash_com/bfd9f389c60307c5.jpg', isFavorite: true }
    ]
  },
  {
    id: 'alb-005',
    name: 'Sesi Foto Wedding Diamond',
    category: 'wedding',
    coverPhoto: '/images/images_unsplash_com/1e2bdbcb36767fba.jpg',
    photoCount: 0,
    date: '15 September 2026',
    status: 'proses',
    paketName: 'Paket Wedding Diamond',
    fotografer: 'Budi Santoso',
    progress: { pemotretan: true, seleksiFoto: true, editing: true, qualityCheck: false, siapDiunduh: false },
    photos: []
  }
];

export const GALLERY_STATS = {
  totalAlbums: 5,
  totalPhotos: 41,
  latestAlbum: 'Pre-Wedding Putri & Kevin',
  downloadedCount: 3
};
