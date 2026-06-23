export interface PesertaLomba {
  lintasan: number;
  namaAtlet: string;
  kategori: 'SMA' | 'Perguruan Tinggi';
  institusi: string;
  seedTime: string;
}

export interface JadwalLomba {
  id: string;
  namaNomor: string;
  gender: 'Putra' | 'Putri';
  seri: string;
  peserta: PesertaLomba[];
}

export const bukuAcaraData: JadwalLomba[] = [
  {
    id: 'lomba-1',
    namaNomor: 'Gaya Bebas 50m',
    gender: 'Putra',
    seri: 'Seri 1',
    peserta: [
      { lintasan: 4, namaAtlet: 'Andi Santoso', kategori: 'SMA', institusi: 'SMA Negeri 1 Yogyakarta', seedTime: '00:02:37' },
      { lintasan: 5, namaAtlet: 'Joko Anwar', kategori: 'Perguruan Tinggi', institusi: 'Universitas Gadjah Mada', seedTime: '00:02:43' },
      { lintasan: 3, namaAtlet: 'Eko Bambang', kategori: 'Perguruan Tinggi', institusi: 'Universitas Gadjah Mada', seedTime: '00:02:47' },
      { lintasan: 6, namaAtlet: 'Rizki Billar', kategori: 'Perguruan Tinggi', institusi: 'Universitas Gadjah Mada', seedTime: '00:02:49' },
      { lintasan: 2, namaAtlet: 'Yanto Kusuma', kategori: 'Perguruan Tinggi', institusi: 'Universitas Gadjah Mada', seedTime: '00:02:51' },
      { lintasan: 7, namaAtlet: 'Rizki Billar', kategori: 'Perguruan Tinggi', institusi: 'Universitas Gadjah Mada', seedTime: '00:02:55' },
      { lintasan: 1, namaAtlet: 'Rizki Billar', kategori: 'Perguruan Tinggi', institusi: 'Universitas Gadjah Mada', seedTime: '00:02:56' },
      { lintasan: 8, namaAtlet: 'Rizki Billar', kategori: 'Perguruan Tinggi', institusi: 'Universitas Gadjah Mada', seedTime: '00:03:03' },
    ]
  },
  {
    id: 'lomba-2',
    namaNomor: 'Gaya Dada 50m',
    gender: 'Putra',
    seri: 'Seri 1',
    peserta: [
      { lintasan: 4, namaAtlet: 'Andi Santoso', kategori: 'SMA', institusi: 'SMA Negeri 1 Yogyakarta', seedTime: '00:03:12' },
      { lintasan: 5, namaAtlet: 'Joko Anwar', kategori: 'Perguruan Tinggi', institusi: 'Universitas Gadjah Mada', seedTime: '00:03:25' }
    ]
  }
];