'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { Icon } from '@iconify/react'
import Image from 'next/image'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import ModalNomorLomba, { NomorLombaFormData } from '@/components/admin/ModalNomorLomba'

interface NomorLombaRow {
  id: string;
  eventNumber?: number;
  educationLevel?: 'SMA' | 'PERGURUAN_TINGGI';
  nama: string;
  stroke: string;
  jarak: number;
  gender: 'MALE' | 'FEMALE' | 'MIXED';
  kategori: 'Individu' | 'Estafet';
  peserta: string;
  maxPeserta: string | number;
  biaya: number;
  resultVisible: boolean;
  status: string;
}

const GENDER_LABEL_FROM_ENUM: Record<string, string> = {
  MALE: 'Putra',
  FEMALE: 'Putri',
  MIXED: 'Campuran',
}

const ROWS_PER_PAGE = 15

export default function NomorLombaPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [selectedData, setSelectedData] = useState<NomorLombaFormData | null>(null);
  const [nomorLombaList, setNomorLombaList] = useState<NomorLombaRow[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Filter & search (client-side)
  const [searchQuery, setSearchQuery] = useState('');
  const [filterJenjang, setFilterJenjang] = useState<'Semua Jenjang' | 'SMA' | 'PERGURUAN_TINGGI'>('Semua Jenjang');
  const [filterKategori, setFilterKategori] = useState('Semua Kategori');
  const [filterGender, setFilterGender] = useState('Semua Gender');

  // Pagination (client-side, karena search/filter juga di client)
  const [currentPage, setCurrentPage] = useState(1);

  // 🔄 Fungsi mengambil data dari API Route
  // Catatan: limit dibuat besar (mis. 100) supaya semua data dimuat sekali,
  // lalu pagination & search dilakukan di client sesuai kebutuhan.
  const getNomorLombaData = async () => {
    try {
      setIsLoading(true);
      const url = '/api/nomor-lomba?limit=100';
      const res = await fetchWithAuth(url, { method: 'GET' });

      if (!res.ok) throw new Error('Gagal mengambil data dari server');

      const result = await res.json();
      setNomorLombaList(result.data || []);
    } catch (error) {
      console.error('Fetch nomor lomba error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getNomorLombaData();
  }, []);

  const handleAdd = () => {
    setModalMode('add');
    setSelectedData(null);
    setIsModalOpen(true);
  };

  const handleEdit = (data: NomorLombaRow) => {
    setModalMode('edit');
    setSelectedData({
      id: data.id,
      eventNumber: data.eventNumber ? String(data.eventNumber) : '',
      educationLevel: data.educationLevel || 'SMA',
      namaLomba: data.nama,
      kategori: data.kategori,
      gender: GENDER_LABEL_FROM_ENUM[data.gender] ?? 'Putra',
      stroke: data.stroke,
      jarak: String(data.jarak),
      biaya: String(data.biaya ?? ''),
      maxPeserta: data.maxPeserta && data.maxPeserta !== '-' ? String(data.maxPeserta) : '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (row: NomorLombaRow) => {
    const confirmed = window.confirm(`Hapus nomor lomba "${row.nama}"? Tindakan ini tidak dapat dibatalkan.`);
    if (!confirmed) return;

    try {
      const res = await fetchWithAuth(`/api/nomor-lomba?id=${row.id}`, { method: 'DELETE' });
      const result = await res.json();

      if (!res.ok) {
        // Contoh kasus: masih ada peserta terdaftar di nomor lomba ini
        alert(result.message || 'Gagal menghapus nomor lomba');
        return;
      }

      getNomorLombaData();
    } catch (error) {
      console.error('Error hapus nomor lomba:', error);
      alert('Terjadi kesalahan saat menghapus nomor lomba');
    }
  };

  // 🔥 Handler saat form modal berhasil disubmit (Tambah / Edit)
  const handleModalSubmit = async (formData: NomorLombaFormData) => {
    try {
      const url = '/api/nomor-lomba';
      const method = modalMode === 'add' ? 'POST' : 'PUT';

      const res = await fetchWithAuth(url, {
        method,
        body: JSON.stringify(
          modalMode === 'edit' ? { ...formData, id: formData.id } : formData
        ),
      });

      const result = await res.json();
      if (!res.ok) {
        alert(result.message || 'Gagal memproses data nomor lomba');
        return;
      }

      // Refresh list agar tabel langsung terupdate data terbaru
      getNomorLombaData();
    } catch (error) {
      console.error('Error submit nomor lomba:', error);
      alert('Terjadi kesalahan saat menyimpan nomor lomba');
    }
  };

  // 📊 Perhitungan Data Statistik secara Dinamis (dari seluruh data, bukan hasil filter)
  const totalIndividu = nomorLombaList.filter(item => item.kategori === 'Individu').length;
  const totalEstafet = nomorLombaList.filter(item => item.kategori === 'Estafet').length;
  const totalLomba = nomorLombaList.length;

  // 🔍 Filter + Search (client-side)
  const filteredList = useMemo(() => {
    return nomorLombaList.filter((row) => {
      const q = searchQuery.trim().toLowerCase();
      const matchSearch = q
        ? row.nama.toLowerCase().includes(q) || String(row.eventNumber ?? '').includes(q)
        : true;
      const matchJenjang = filterJenjang === 'Semua Jenjang' ? true : row.educationLevel === filterJenjang;
      const matchKategori = filterKategori === 'Semua Kategori' ? true : row.kategori === filterKategori;
      const matchGender = filterGender === 'Semua Gender'
        ? true
        : GENDER_LABEL_FROM_ENUM[row.gender] === filterGender;

      return matchSearch && matchJenjang && matchKategori && matchGender;
    });
  }, [nomorLombaList, searchQuery, filterJenjang, filterKategori, filterGender]);

  // 📄 Pagination client-side dari hasil filter
  const totalPages = Math.max(1, Math.ceil(filteredList.length / ROWS_PER_PAGE));

  // Jika hasil filter berubah dan currentPage jadi out-of-range, kembalikan ke halaman valid
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  const paginatedList = filteredList.slice(
    (currentPage - 1) * ROWS_PER_PAGE,
    currentPage * ROWS_PER_PAGE
  );

  const handlePrevPage = () => setCurrentPage((p) => Math.max(1, p - 1));
  const handleNextPage = () => setCurrentPage((p) => Math.min(totalPages, p + 1));

  // Reset ke halaman 1 setiap kali search/filter berubah
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };
  const handleKategoriChange = (value: string) => {
    setFilterKategori(value);
    setCurrentPage(1);
  };
  const handleGenderChange = (value: string) => {
    setFilterGender(value);
    setCurrentPage(1);
  };
  const handleResetFilter = () => {
    setSearchQuery('');
    setFilterJenjang('Semua Jenjang');
    setFilterKategori('Semua Kategori');
    setFilterGender('Semua Gender');
    setCurrentPage(1);
  };

  return (
    <>
      <main className='px-4 md:pl-[290px] md:pr-8 py-6 md:py-8 w-full min-h-screen flex flex-col gap-y-6'>

        {/* Header Title & Top Right Logo */}
        <div className='flex flex-col sm:flex-row items-start sm:items-center justify-between gap-y-4'>
          <div className='flex flex-col gap-y-1.5'>
            <h1 className='text-[24px] sm:text-[28px] font-extrabold text-[#198182] tracking-tight'>Nomor Lomba</h1>
            <p className='text-xs text-gray-500 font-medium'>Kelola dan atur nomor lomba yang tersedia dalam kompetisi.</p>
          </div>
          <Image src="/logo_gsc.png" alt="Logo" width={50} height={50} className="object-contain sm:w-[59px] sm:h-[59px]" />
        </div>

        {/* 4 Top Cards */}
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
          {/* Card 1 */}
          <div className='bg-white rounded-2xl p-4 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4 justify-between'>
            <div className='flex items-center gap-x-4'>
              <div className='w-10 h-10 rounded-full bg-[#FFF9E6] text-[#F39C12] flex items-center justify-center text-xl'>
                <Icon icon="mdi:alert" />
              </div>
              <div className='flex flex-col'>
                <span className='text-2xl font-extrabold text-[#198182]'>{isLoading ? '...' : totalIndividu}</span>
                <span className='text-[11px] font-bold text-gray-500 leading-tight'>Nomor Lomba<br/>Individu</span>
              </div>
            </div>
            <div className='bg-gray-50 rounded-lg px-3 py-2'>
              <span className='text-[9px] font-medium text-gray-600 leading-tight block'>Total seluruh Nomor Lomba Individu yang telah terdaftar</span>
            </div>
          </div>

          {/* Card 2 */}
          <div className='bg-white rounded-2xl p-4 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4 justify-between'>
            <div className='flex items-center gap-x-4'>
              <div className='w-10 h-10 rounded-full bg-[#FCE8E6] text-[#E63946] flex items-center justify-center text-xl'>
                <Icon icon="mdi:clock-outline" />
              </div>
              <div className='flex flex-col'>
                <span className='text-2xl font-extrabold text-[#198182]'>{isLoading ? '...' : totalEstafet}</span>
                <span className='text-[11px] font-bold text-gray-500 leading-tight'>Nomor Lomba<br/>Estafet</span>
              </div>
            </div>
            <div className='bg-gray-50 rounded-lg px-3 py-2'>
              <span className='text-[9px] font-medium text-gray-600 leading-tight block'>Total seluruh Nomor Lomba Estafet yang telah terdaftar</span>
            </div>
          </div>

          {/* Card 3 */}
          <div className='bg-white rounded-2xl p-4 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4 justify-between'>
            <div className='flex items-center gap-x-4'>
              <div className='w-10 h-10 rounded-full bg-[#E8F8F0] text-[#2ECC71] flex items-center justify-center text-xl'>
                <Icon icon="ep:success-filled" />
              </div>
              <div className='flex flex-col'>
                <span className='text-2xl font-extrabold text-[#198182]'>{isLoading ? '...' : totalLomba}</span>
                <span className='text-[11px] font-bold text-gray-500 leading-tight'>Total<br/>Nomor Lomba</span>
              </div>
            </div>
            <div className='bg-gray-50 rounded-lg px-3 py-2'>
              <span className='text-[9px] font-medium text-gray-600 leading-tight block'>Jumlah total seluruh nomor lomba</span>
            </div>
          </div>

          {/* Card 4 - Tagihan */}
          <div className='bg-white rounded-2xl p-4 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col justify-between items-start gap-y-2'>
            <div className='flex items-center gap-x-3'>
              <div className='w-10 h-10 rounded-xl bg-[#E6F3F3] text-[#198182] flex items-center justify-center text-xl flex-shrink-0'>
                <Icon icon="mdi:tag" className="rotate-90" />
              </div>
              <div className='flex flex-col'>
                <span className='text-[11px] font-bold text-[#198182] leading-tight'>Tarif Pendaftaran</span>
                <span className='text-[8px] font-medium text-gray-500'>Tarif berlaku untuk seluruh nomor</span>
              </div>
            </div>
            <div className='bg-gray-50 border border-gray-100 rounded-lg px-3 py-2 mt-auto w-full flex items-center justify-between cursor-pointer hover:bg-gray-100 transition-colors'>
              <div className='flex flex-col gap-y-0.5'>
                <div className='flex items-center justify-between w-28'>
                  <span className='text-[9px] font-medium text-gray-600'>Individu</span>
                  <span className='text-[9px] font-extrabold text-[#198182]'>Rp100k - 125k</span>
                </div>
                <div className='flex items-center justify-between w-28'>
                  <span className='text-[9px] font-medium text-gray-600'>Estafet</span>
                  <span className='text-[9px] font-extrabold text-[#198182]'>Rp250.000</span>
                </div>
              </div>
              <Icon icon="mdi:chevron-right" className='text-[#198182] text-lg' />
            </div>
          </div>
        </div>

        {/* Content Container */}
        <div className='bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-6'>

          {/* Jenjang Tabs */}
          <div className='flex items-center gap-x-2 border-b border-gray-100 pb-3 overflow-x-auto'>
            {([
              { key: 'Semua Jenjang', label: `Semua (${nomorLombaList.length})` },
              { key: 'SMA', label: `SMA (${nomorLombaList.filter(i => i.educationLevel === 'SMA').length})` },
              { key: 'PERGURUAN_TINGGI', label: `Perguruan Tinggi (${nomorLombaList.filter(i => i.educationLevel === 'PERGURUAN_TINGGI').length})` },
            ] as const).map((tab) => (
              <button
                key={tab.key}
                onClick={() => { setFilterJenjang(tab.key); setCurrentPage(1); }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  filterJenjang === tab.key
                    ? 'bg-[#198182] text-white shadow-sm'
                    : 'bg-gray-50 text-gray-600 hover:bg-teal-50 hover:text-[#198182]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Action & Filter Bar */}
          <div className='flex flex-col-reverse lg:flex-row lg:items-center justify-between gap-y-4'>
            <div className='flex flex-wrap items-center gap-3 w-full lg:w-auto'>
              <div className='relative w-full sm:w-auto flex-1 sm:flex-none'>
                <Icon icon="mdi:magnify" className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg' />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Cari nomor lomba..."
                  className='w-full sm:w-auto pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#198182]'
                />
              </div>
              <select
                value={filterKategori}
                onChange={(e) => handleKategoriChange(e.target.value)}
                className='border border-gray-200 rounded-xl px-4 py-2 text-xs font-bold text-[#198182] focus:outline-none appearance-none pr-8 relative bg-transparent flex-1 sm:flex-none'
              >
                <option>Semua Kategori</option>
                <option value="Individu">Individu</option>
                <option value="Estafet">Estafet</option>
              </select>
              <select
                value={filterGender}
                onChange={(e) => handleGenderChange(e.target.value)}
                className='border border-gray-200 rounded-xl px-4 py-2 text-xs font-bold text-[#198182] focus:outline-none appearance-none pr-8 relative bg-transparent flex-1 sm:flex-none'
              >
                <option>Semua Gender</option>
                <option value="Putra">Putra</option>
                <option value="Putri">Putri</option>
                <option value="Campuran">Campuran</option>
              </select>
              <button onClick={handleResetFilter} className='text-xs font-bold text-gray-500 flex items-center gap-x-1 hover:text-gray-700 cursor-pointer w-full sm:w-auto justify-center sm:justify-start'>
                <Icon icon="mdi:refresh" /> Reset
              </button>
            </div>

            <button
              onClick={handleAdd}
              className='bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center justify-center gap-x-2 transition-colors cursor-pointer shadow-sm w-full lg:w-auto'
            >
              Tambah Nomor Lomba <Icon icon="mdi:plus" className="text-base" />
            </button>
          </div>

          {/* Table */}
          <div className='w-full overflow-x-auto mt-2'>
            <table className='w-full text-left border-collapse'>
              <thead>
                <tr className='bg-[#E8F8F0]/60 text-gray-800 text-[11px] font-bold border-b border-[#D1F2DF]'>
                  <th className='py-4 px-6 rounded-tl-xl w-64'>Nomor Lomba</th>
                  <th className='py-4 px-4 text-center'>Jenjang</th>
                  <th className='py-4 px-4 w-32 text-center'>Kategori</th>
                  <th className='py-4 px-4 text-center'>Biaya</th>
                  <th className='py-4 px-4 text-center'>Peserta</th>
                  <th className='py-4 px-4 text-center'>Status</th>
                  <th className='py-4 px-4 rounded-tr-xl text-center'>Aksi</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-100'>
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-xs text-gray-400">
                      Memuat data nomor lomba dari server...
                    </td>
                  </tr>
                ) : paginatedList.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-xs text-gray-400">
                      {nomorLombaList.length === 0
                        ? 'Belum ada data nomor lomba tersedia.'
                        : 'Tidak ada nomor lomba yang cocok dengan pencarian/filter.'}
                    </td>
                  </tr>
                ) : (
                  paginatedList.map((row) => (
                    <tr key={row.id} className='hover:bg-gray-50/50 transition-colors'>
                      <td className='py-4 px-6'>
                        <div className='flex items-center gap-x-3'>
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${row.kategori === 'Estafet' ? 'bg-[#F4E6FC] text-[#9B51E0]' : 'bg-[#E6F3F3] text-[#198182]'}`}>
                            <Icon icon="fa-solid:swimmer" className="text-xs" />
                          </div>
                          <div className='flex flex-col'>
                            {row.eventNumber && (
                              <span className='text-[10px] font-extrabold text-[#198182]'>No. {row.eventNumber}</span>
                            )}
                            <span className='text-xs font-bold text-gray-800'>{row.nama}</span>
                          </div>
                        </div>
                      </td>
                      <td className='py-4 px-4 text-center'>
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap ${
                          row.educationLevel === 'PERGURUAN_TINGGI'
                            ? 'bg-purple-50 text-purple-700'
                            : 'bg-blue-50 text-blue-700'
                        }`}>
                          {row.educationLevel === 'PERGURUAN_TINGGI' ? 'Perguruan Tinggi' : 'SMA'}
                        </span>
                      </td>
                      <td className='py-4 px-4 text-center'>
                        {row.kategori === 'Individu' ? (
                          <span className='text-[10px] font-bold text-[#2ECC71] bg-[#E8F8F0] border border-[#D1F2DF] px-3 py-1 rounded-md mx-auto block w-fit'>
                            Individu
                          </span>
                        ) : (
                          <span className='text-[10px] font-bold text-white bg-[#9B51E0] border border-[#9B51E0] px-3 py-1 rounded-md mx-auto block w-fit shadow-sm'>
                            Estafet
                          </span>
                        )}
                      </td>
                      <td className='py-4 px-4 text-center'>
                        <span className='text-xs font-bold text-gray-700 tabular-nums'>
                          Rp{Number(row.biaya || 0).toLocaleString('id-ID')}
                        </span>
                      </td>
                      <td className='py-4 px-4 text-center'>
                        <span className='text-xs font-bold text-[#198182]'>{row.peserta}</span>
                      </td>
                      <td className='py-4 px-4 text-center'>
                        <span className='text-[10px] font-bold text-[#3498DB] bg-[#EAF2F8] px-3 py-1 rounded-full flex items-center justify-center gap-x-1.5 w-fit mx-auto'>
                          <div className='w-1.5 h-1.5 rounded-full bg-[#3498DB]'></div> {row.status}
                        </span>
                      </td>
                      <td className='py-4 px-4 text-center'>
                        <div className='flex items-center justify-center gap-x-2'>
                          <button
                            onClick={() => handleEdit(row)}
                            className='w-8 h-8 border border-[#198182] text-[#198182] hover:bg-[#198182] hover:text-white rounded-lg flex items-center justify-center transition-colors cursor-pointer'
                          >
                            <Icon icon="mdi:pencil" className='text-sm' />
                          </button>
                          <button
                            onClick={() => handleDelete(row)}
                            className='w-8 h-8 border border-[#E63946] text-[#E63946] hover:bg-[#E63946] hover:text-white rounded-lg flex items-center justify-center transition-colors cursor-pointer'
                          >
                            <Icon icon="mdi:trash-can" className='text-sm' />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Footer Pagination */}
          <div className='flex items-center justify-between border-t border-gray-100 pt-4'>
            <span className='text-[11px] font-bold text-[#198182]'>
              {filteredList.length === 0
                ? 'Tidak ada nomor lomba'
                : `Menampilkan ${(currentPage - 1) * ROWS_PER_PAGE + 1}-${Math.min(currentPage * ROWS_PER_PAGE, filteredList.length)} dari ${filteredList.length} nomor lomba`}
            </span>
            <div className='flex items-center gap-x-4'>
              <button
                onClick={handlePrevPage}
                disabled={currentPage <= 1}
                className='text-gray-400 hover:text-[#198182] transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed'
              >
                <Icon icon="mdi:chevron-left" className='text-xl' />
              </button>
              <span className='text-[11px] font-bold text-gray-500'>
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={handleNextPage}
                disabled={currentPage >= totalPages}
                className='text-[#198182] hover:opacity-80 transition-opacity cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed'
              >
                <Icon icon="mdi:chevron-right" className='text-xl' />
              </button>
            </div>
          </div>
        </div>

      </main>

      <ModalNomorLomba
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mode={modalMode}
        initialData={selectedData}
        onSubmit={handleModalSubmit}
      />
    
  
    </>
  )
}

