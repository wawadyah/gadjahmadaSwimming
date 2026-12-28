'use client'

import React, { useState, useEffect, useMemo, useRef } from 'react'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import ModalNomorLomba, { NomorLombaFormData } from '@/components/admin/ModalNomorLomba'
import { ConfirmDialog } from '@/components/ui/overlays'
import { CardSkeleton, TableSkeleton, ProgressIndicator } from '@/components/ui/loading'
import {
  AdminPageLayout,
  AdminPageHeader,
  AdminStatCard,
  AdminPagination,
} from '@/components/admin/ui'
import { notify } from '@/lib/toast'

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
  const [rowsPerPage, setRowsPerPage] = useState<number>(ROWS_PER_PAGE);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [deleteTarget, setDeleteTarget] = useState<NomorLombaRow | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const mutationLockRef = useRef(false);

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
  const getNomorLombaData = async (options?: { background?: boolean }) => {
    const isBg = options?.background ?? false;
    try {
      if (!isBg) setIsLoading(true);
      const url = '/api/nomor-lomba?limit=100';
      const res = await fetchWithAuth(url, { method: 'GET' });

      if (!res.ok) throw new Error('Gagal mengambil data dari server');

      const result = await res.json();
      setNomorLombaList(result.data || []);
    } catch (error) {
      console.error('Fetch nomor lomba error:', error);
      notify.error('Gagal memuat data nomor lomba.');
    } finally {
      if (!isBg) setIsLoading(false);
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
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (row: NomorLombaRow) => {
    if (mutationLockRef.current || isDeleting) return;
    mutationLockRef.current = true;
    setIsDeleting(true);

    try {
      const res = await fetchWithAuth(`/api/nomor-lomba?id=${row.id}`, { method: 'DELETE' });
      const result = await res.json().catch(() => ({}));

      if (!res.ok) {
        // Contoh kasus: masih ada peserta terdaftar di nomor lomba ini
        const msg = result.message || 'Gagal menghapus nomor lomba';
        notify.error(msg);
        throw new Error(msg);
      }

      notify.success(`Nomor lomba "${row.nama}" berhasil dihapus.`);
      setDeleteTarget(null);
      await getNomorLombaData({ background: true });
    } catch (error) {
      console.error('Error hapus nomor lomba:', error);
      if (!(error instanceof Error && error.message !== 'Failed to fetch')) {
        notify.error('Terjadi kesalahan saat menghapus nomor lomba');
      }
      throw error;
    } finally {
      mutationLockRef.current = false;
      setIsDeleting(false);
    }
  };

  // 🔥 Handler saat form modal berhasil disubmit (Tambah / Edit)
  const handleModalSubmit = async (formData: NomorLombaFormData): Promise<boolean> => {
    if (mutationLockRef.current || isSubmitting) return false;
    mutationLockRef.current = true;
    setIsSubmitting(true);
    try {
      const url = '/api/nomor-lomba';
      const method = modalMode === 'add' ? 'POST' : 'PUT';

      const res = await fetchWithAuth(url, {
        method,
        body: JSON.stringify(
          modalMode === 'edit' ? { ...formData, id: formData.id } : formData
        ),
      });

      const result = await res.json().catch(() => ({}));
      if (!res.ok) {
        notify.error(result.message || 'Gagal memproses data nomor lomba');
        return false;
      }

      notify.success(
        modalMode === 'add'
          ? 'Nomor lomba berhasil ditambahkan.'
          : 'Perubahan nomor lomba berhasil disimpan.'
      );
      await getNomorLombaData({ background: true });
      return true;
    } catch (error) {
      console.error('Error submit nomor lomba:', error);
      notify.error('Terjadi kesalahan saat menyimpan nomor lomba');
      return false;
    } finally {
      mutationLockRef.current = false;
      setIsSubmitting(false);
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
  const totalPages = Math.max(1, Math.ceil(filteredList.length / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedList = filteredList.slice(
    (safePage - 1) * rowsPerPage,
    safePage * rowsPerPage
  );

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
      <AdminPageLayout>
        <AdminPageHeader title="Nomor Lomba" showLogo={false} />

        {/* 4 Top Cards */}
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
          {isLoading && nomorLombaList.length === 0 ? (
            <>
              <CardSkeleton minHeightClass="min-h-[112px]" showAvatar lines={1} label="Memuat statistik individu..." />
              <CardSkeleton minHeightClass="min-h-[112px]" showAvatar lines={1} label="Memuat statistik estafet..." />
              <CardSkeleton minHeightClass="min-h-[112px]" showAvatar lines={1} label="Memuat total nomor lomba..." />
              <CardSkeleton minHeightClass="min-h-[112px]" showAvatar lines={1} label="Memuat tarif pendaftaran..." />
            </>
          ) : (
            <>
              <AdminStatCard
                label="Nomor Individu"
                value={isLoading ? '...' : totalIndividu}
                icon="mdi:swim"
                tone="warning"
              />
              <AdminStatCard
                label="Nomor Estafet"
                value={isLoading ? '...' : totalEstafet}
                icon="mdi:account-group-outline"
                tone="danger"
              />
              <AdminStatCard
                label="Total Nomor Lomba"
                value={isLoading ? '...' : totalLomba}
                icon="ep:success-filled"
                tone="success"
              />
              <AdminStatCard
                label="Tarif Pendaftaran"
                value="Rp100k – 250k"
                icon="mdi:tag"
                tone="info"
                meta="Individu Rp100k–125k · Estafet Rp250k"
              />
            </>
          )}
        </div>

        {/* Content Container */}
        <div className='gsc-table-card flex flex-col'>
          <div className='p-5 sm:p-6 pb-4 flex flex-col gap-y-5'>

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
                  className='h-10 w-full sm:w-auto pl-9 pr-4 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#198182]'
                />
              </div>
              <select
                value={filterKategori}
                onChange={(e) => handleKategoriChange(e.target.value)}
                className='h-10 border border-gray-200 rounded-xl px-3.5 text-xs font-semibold text-gray-700 bg-white focus:outline-none focus:border-[#198182] cursor-pointer flex-1 sm:flex-none'
              >
                <option>Semua Kategori</option>
                <option value="Individu">Individu</option>
                <option value="Estafet">Estafet</option>
              </select>
              <select
                value={filterGender}
                onChange={(e) => handleGenderChange(e.target.value)}
                className='h-10 border border-gray-200 rounded-xl px-3.5 text-xs font-semibold text-gray-700 bg-white focus:outline-none focus:border-[#198182] cursor-pointer flex-1 sm:flex-none'
              >
                <option>Semua Gender</option>
                <option value="Putra">Putra</option>
                <option value="Putri">Putri</option>
                <option value="Campuran">Campuran</option>
              </select>
              <button onClick={handleResetFilter} className='h-10 px-3 text-xs font-bold text-gray-500 flex items-center gap-x-1 hover:text-gray-700 cursor-pointer w-full sm:w-auto justify-center sm:justify-start'>
                <Icon icon="mdi:refresh" /> Reset
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className='h-10 bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold px-4 rounded-xl flex items-center justify-center gap-x-2 transition-colors focus-visible:outline-2 focus-visible:outline-[#198182] cursor-pointer w-full lg:w-auto'
            >
              Tambah Nomor Lomba <Icon icon="mdi:plus" className="text-base" />
            </button>
          </div>

          {isLoading && nomorLombaList.length > 0 && (
            <ProgressIndicator label="Memperbarui data nomor lomba..." />
          )}

          {/* Table */}
          {isLoading && nomorLombaList.length === 0 ? (
            <TableSkeleton rows={6} columns={7} label="Memuat daftar nomor lomba..." />
          ) : (
          <div className='w-full overflow-auto max-h-[60vh] custom-scrollbar mt-2'>
            <table className='w-full text-left border-collapse'>
              <thead className='sticky top-0 z-10'>
                <tr className='bg-[#E8F8F0] text-gray-800 text-[11px] font-bold uppercase tracking-wider border-b border-[#D1F2DF]'>
                  <th className='py-3.5 px-6 w-64'>Nomor Lomba</th>
                  <th className='py-3.5 px-4 text-center'>Jenjang</th>
                  <th className='py-3.5 px-4 w-32 text-center'>Kategori</th>
                  <th className='py-3.5 px-4 text-center'>Biaya</th>
                  <th className='py-3.5 px-4 text-center'>Peserta</th>
                  <th className='py-3.5 px-4 text-center'>Status</th>
                  <th className='py-3.5 px-4 text-center'>Aksi</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-100'>
                {paginatedList.length === 0 ? (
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
                            type="button"
                            aria-label={`Edit nomor lomba ${row.nama}`}
                            onClick={() => handleEdit(row)}
                            className='min-h-11 min-w-11 border border-[#198182] text-[#198182] hover:bg-[#198182] hover:text-white rounded-xl flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-blue-gsc cursor-pointer'
                          >
                            <Icon icon="mdi:pencil" className='text-sm' />
                          </button>
                          <button
                            type="button"
                            aria-label={`Hapus nomor lomba ${row.nama}`}
                            onClick={() => setDeleteTarget(row)}
                            className='min-h-11 min-w-11 border border-[#E63946] text-[#E63946] hover:bg-[#E63946] hover:text-white rounded-xl flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-merah cursor-pointer'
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
          )}

          {/* Footer Pagination */}
          <AdminPagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredList.length}
            pageSize={rowsPerPage}
            onPageChange={setCurrentPage}
            onPageSizeChange={(size) => { setRowsPerPage(size); setCurrentPage(1); }}
            pageSizeOptions={[10, 15, 25, 50]}
          />
          </div>
        </div>

      </AdminPageLayout>

      <ModalNomorLomba
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mode={modalMode}
        initialData={selectedData}
        onSubmit={handleModalSubmit}
        isSubmitting={isSubmitting}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeleteTarget(null);
        }}
        variant="destructive"
        title="Hapus Nomor Lomba?"
        description={
          deleteTarget
            ? `Nomor lomba "${deleteTarget.nama}" akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.`
            : 'Nomor lomba akan dihapus permanen.'
        }
        confirmLabel="Ya, Hapus"
        cancelLabel="Batal"
        loading={isDeleting}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await handleDelete(deleteTarget);
        }}
      />
    
  
    </>
  )
}

