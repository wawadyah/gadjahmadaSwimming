'use client'

import SidebarAdmin from '@/components/SidebarAdmin'
import React, { useState, useEffect, useCallback } from 'react'
import { Icon } from '@iconify/react'
import Image from 'next/image'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import ModalApprovalBukuAcara from '@/components/admin/ModalApprovalBukuAcara'

type PageState = 'dibuka' | 'ditutup' | 'generated'

interface CategoryBukuAcara {
  id: string
  name: string
  stroke: string
  distance_meters: number
  gender: string
  _count: {
    registrations: number
    race_heats: number
  }
}

interface Pagination {
  page: number
  limit: number
  totalItems: number
  totalPages: number
}

export default function AdminBukuAcaraPage() {
  const [pageState, setPageState] = useState<PageState>('generated')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedLomba, setSelectedLomba] = useState<any>(null)
  const [categories, setCategories] = useState<CategoryBukuAcara[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const [pagination, setPagination] = useState<Pagination>({
    page: 1, limit: 5, totalItems: 0, totalPages: 1,
  })

  const fetchBukuAcaraData = useCallback(async (page = 1) => {
    try {
      setIsLoading(true)
      const res = await fetchWithAuth(
        `/api/admin/buku-acara?page=${page}`,
        { method: 'GET' }
      )
      if (res.ok) {
        const result = await res.json()
        setCategories(result.data || [])
        if (result.pagination) setPagination(result.pagination)
      }
    } catch (error) {
      console.error('Gagal memuat data buku acara:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchBukuAcaraData(currentPage)
  }, [fetchBukuAcaraData, currentPage])

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handleGenerateBukuAcara = async () => {
    try {
      setIsLoading(true)
      const res = await fetchWithAuth('/api/admin/buku-acara/generate', { method: 'POST' })
      if (res.ok) {
        alert('Buku acara sukses di-generate!')
        setPageState('generated')
        fetchBukuAcaraData(1)
      } else {
        const err = await res.json()
        alert(err.message || 'Gagal membuat buku acara.')
      }
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleApproveClick = (lomba: CategoryBukuAcara) => {
    setSelectedLomba({
      id: lomba.id,
      nomor: `${lomba.distance_meters}m ${lomba.stroke} - ${lomba.name}`,
      kategoriGender: lomba.gender === 'MALE' ? 'Putra' : lomba.gender === 'FEMALE' ? 'Putri' : 'Campuran',
    })
    setIsModalOpen(true)
  }

  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <SidebarAdmin />

      <main className='pl-[290px] pr-8 py-8 w-full min-h-screen flex flex-col gap-y-6'>

        {/* Header */}
        <div className='flex items-start justify-between'>
          <div className='flex flex-col gap-y-1.5'>
            <h1 className='text-[28px] font-extrabold text-[#198182] tracking-tight'>Buku Acara</h1>
            <p className='text-xs text-gray-500 font-medium'>Informasi urutan heat dan lane sebelum pertandingan dimulai</p>
          </div>
          <div className='w-16 h-12 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0'>
            <Image src="/images/login/logo_gsc.png" alt="Logo" width={64} height={48} className="object-cover w-full h-full" />
          </div>
        </div>

        {/* Dev Controls */}
        <div className="flex gap-x-2 bg-gray-100 p-2 rounded-xl border border-gray-200 w-fit">
          <span className="text-xs font-bold text-gray-500 self-center mr-2">Simulasi:</span>
          {(['dibuka', 'ditutup', 'generated'] as PageState[]).map(s => (
            <button key={s} onClick={() => setPageState(s)}
              className={`text-[10px] px-3 py-1 rounded-md font-bold transition-colors cursor-pointer ${
                pageState === s ? 'bg-[#198182] text-white' : 'bg-white text-gray-600'
              }`}>
              {s === 'dibuka' ? 'Pendaftaran Dibuka'
                : s === 'ditutup' ? 'Pendaftaran Ditutup'
                : 'Sudah Generate'}
            </button>
          ))}
        </div>

        {/* Status Cards */}
        {pageState !== 'generated' ? (
          <div className='grid grid-cols-3 gap-4'>
            <div className='col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col gap-y-6'>
              <div className='flex items-center justify-between border-b border-gray-100 pb-4'>
                <h2 className='text-base font-bold text-gray-900'>Status Pendaftaran</h2>
                <span className={`text-[10px] font-bold px-3 py-1 rounded-md ${
                  pageState === 'dibuka'
                    ? 'bg-[#E8F8F0] text-[#2ECC71]'
                    : 'bg-[#FCE8E6] text-[#E63946]'
                }`}>
                  Pendaftaran {pageState === 'dibuka' ? 'Dibuka' : 'Ditutup'}
                </span>
              </div>
              <div className='flex items-center gap-x-12'>
                <div>
                  <span className='text-xs font-medium text-gray-500'>Deadline Pendaftaran</span>
                  <p className='text-lg font-extrabold text-gray-900'>30 Juli 2026, 23:59</p>
                </div>
                <div className='w-px h-10 bg-gray-200' />
                <div>
                  <span className='text-xs font-medium text-gray-500'>Sisa Waktu</span>
                  <p className='text-lg font-extrabold text-[#198182]'>
                    {pageState === 'dibuka' ? '3 Hari 12 Jam 25 Menit' : '0 Hari 0 Jam 0 Menit'}
                  </p>
                </div>
              </div>
            </div>

            <div className='col-span-1 bg-[#E8F8F0]/40 rounded-2xl p-6 border border-[#D1F2DF] shadow-sm flex flex-col justify-between'>
              <div>
                <div className='flex items-center gap-x-2 text-[#124747] mb-2'>
                  <Icon icon="mdi:alert-circle" className='text-xl' />
                  <h2 className='text-sm font-bold'>Tentang Buku Acara</h2>
                </div>
                <p className='text-[10px] font-medium text-gray-600 leading-relaxed text-justify'>
                  Buku acara berisi urutan pertandingan (heat & lane) berdasarkan seed time. Setelah pendaftaran ditutup, Anda dapat membuat buku acara.
                </p>
              </div>
              <button
                disabled={pageState === 'dibuka' || isLoading}
                onClick={handleGenerateBukuAcara}
                className={`mt-4 text-[10px] font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-x-2 transition-all w-fit self-end cursor-pointer ${
                  pageState === 'dibuka'
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-[#124747] text-white hover:bg-[#198182] shadow-md'
                }`}>
                Generate Buku Acara <Icon icon="mdi:arrow-right" />
              </button>
            </div>
          </div>
        ) : (
          <div className='grid grid-cols-3 gap-4'>
            <div className='col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col gap-y-4'>
              <div className='flex items-center justify-between border-b border-gray-100 pb-4'>
                <h2 className='text-base font-bold text-gray-900'>Status Buku Acara</h2>
                <span className='bg-[#FFF9E6] text-[#F39C12] text-[10px] font-bold px-3 py-1 rounded-md'>
                  Draft — Menunggu Review
                </span>
              </div>
              <div className='flex items-center gap-x-3'>
                <div className='w-10 h-10 rounded-full bg-[#E8F8F0] text-[#2ECC71] flex items-center justify-center text-xl flex-shrink-0'>
                  <Icon icon="ep:success-filled" />
                </div>
                <div>
                  <p className='text-sm font-bold text-gray-900'>Generate Selesai</p>
                  <p className='text-[10px] text-gray-400'>Silakan review setiap nomor lomba sebelum dipublikasi</p>
                </div>
              </div>
            </div>
            <div className='col-span-1 bg-[#FFF9E6]/60 rounded-2xl p-6 border border-[#FDEBD0] shadow-sm flex flex-col justify-between'>
              <div>
                <div className='flex items-center gap-x-2 text-[#D35400] mb-2'>
                  <Icon icon="mdi:alert-circle" className='text-xl' />
                  <h2 className='text-sm font-bold'>Perhatian</h2>
                </div>
                <p className='text-[10px] font-medium text-gray-700 leading-relaxed'>
                  Buku acara masih dalam tahap draft. Silakan review lintasan sebelum ditampilkan ke manajer dan peserta.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tabel Daftar Kategori */}
        <div className='bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col'>
          <div className='p-6 border-b border-gray-50 flex items-center justify-between'>
            <div>
              <h3 className='text-sm font-bold text-gray-900'>Daftar Nomor Perlombaan</h3>
              <p className='text-[10px] text-gray-400 mt-0.5'>
                Halaman {pagination.page} dari {pagination.totalPages} •{' '}
                {pagination.totalItems} nomor lomba total
              </p>
            </div>
            <button onClick={() => fetchBukuAcaraData(currentPage)}
              className="text-gray-400 hover:text-[#198182] transition-colors cursor-pointer">
              <Icon icon="mdi:refresh" className="text-lg" />
            </button>
          </div>

          <table className='w-full text-left text-xs border-collapse'>
            <thead>
              <tr className='bg-[#F4F9F9] border-b border-gray-100 font-bold text-gray-600'>
                <th className='py-4 px-6'>Nomor Lomba</th>
                <th className='py-4 px-6'>Kategori</th>
                <th className='py-4 px-6 text-center'>Total Peserta</th>
                <th className='py-4 px-6 text-center'>Total Heat</th>
                <th className='py-4 px-6 text-center'>Aksi</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-gray-50 text-gray-700 font-medium'>
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-400 text-xs">
                    Memuat data...
                  </td>
                </tr>
              ) : categories.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-400 text-xs">
                    Belum ada kategori lomba terdaftar.
                  </td>
                </tr>
              ) : (
                categories.map((lomba) => (
                  <tr key={lomba.id} className='hover:bg-gray-50/60 transition-colors'>
                    <td className='py-4 px-6 font-bold text-gray-900'>
                      {lomba.distance_meters}m {lomba.stroke}
                    </td>
                    <td className='py-4 px-6 text-gray-500'>
                      Individu — {lomba.gender === 'MALE' ? 'Putra' : lomba.gender === 'FEMALE' ? 'Putri' : 'Campuran'}
                    </td>
                    <td className='py-4 px-6 text-center font-bold text-gray-900'>
                      {lomba._count?.registrations || 0} Atlet
                    </td>
                    <td className='py-4 px-6 text-center'>
                      {lomba._count?.race_heats > 0 ? (
                        <span className='bg-[#E6F3F3] text-[#198182] font-bold px-2.5 py-1 rounded-md text-[11px]'>
                          {lomba._count.race_heats} Heat
                        </span>
                      ) : (
                        <span className='text-gray-400 text-[11px]'>Belum di-generate</span>
                      )}
                    </td>
                    <td className='py-4 px-6 text-center'>
                      <button
                        onClick={() => handleApproveClick(lomba)}
                        className='bg-[#198182] hover:bg-[#124747] text-white text-[10px] font-bold py-1.5 px-4 rounded-lg flex items-center gap-x-1.5 mx-auto transition-all cursor-pointer shadow-sm'>
                        <Icon icon="mdi:eye" className='text-sm' /> Review Lintasan
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className='px-6 py-4 border-t border-gray-100 flex items-center justify-between'>
              <span className='text-[11px] font-bold text-[#198182]'>
                Menampilkan {((currentPage - 1) * pagination.limit) + 1}–
                {Math.min(currentPage * pagination.limit, pagination.totalItems)} dari{' '}
                {pagination.totalItems} nomor lomba
              </span>
              <div className='flex items-center gap-x-1'>
                <button
                  disabled={currentPage === 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                    currentPage === 1
                      ? 'text-gray-300 cursor-not-allowed'
                      : 'text-[#198182] hover:bg-[#E6F3F3] cursor-pointer'
                  }`}>
                  <Icon icon="mdi:chevron-left" className='text-lg' />
                </button>

                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => handlePageChange(p)}
                    className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      p === currentPage
                        ? 'bg-[#198182] text-white'
                        : 'text-gray-500 hover:bg-gray-100'
                    }`}>
                    {p}
                  </button>
                ))}

                <button
                  disabled={currentPage === pagination.totalPages}
                  onClick={() => handlePageChange(currentPage + 1)}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                    currentPage === pagination.totalPages
                      ? 'text-gray-300 cursor-not-allowed'
                      : 'text-[#198182] hover:bg-[#E6F3F3] cursor-pointer'
                  }`}>
                  <Icon icon="mdi:chevron-right" className='text-lg' />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {selectedLomba && (
        <ModalApprovalBukuAcara
          isOpen={isModalOpen}
          onClose={() => { setIsModalOpen(false); setSelectedLomba(null) }}
          lombaData={selectedLomba}
        />
      )}
    </div>
  )
}
