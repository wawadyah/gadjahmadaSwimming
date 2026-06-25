'use client'

import SidebarAdmin from '@/components/SidebarAdmin'
import React, { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'
import Image from 'next/image'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import ModalNomorLomba from '@/components/admin/ModalNomorLomba'

interface NomorLombaRow {
  id: string;
  nama: string;
  kategori: 'Individu' | 'Estafet';
  peserta: string;
  status: string;
}

export default function NomorLombaPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [selectedData, setSelectedData] = useState<any>(null);
  const [nomorLombaList, setNomorLombaList] = useState<NomorLombaRow[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // 🔄 Fungsi mengambil data dari API Route
  const getNomorLombaData = async () => {
    try {
      setIsLoading(true); // 💡 PERBAIKAN: Menggunakan fungsi setter state yang benar
      const url = '/api/nomor-lomba';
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
      namaLomba: data.nama,
      kategori: data.kategori,
      gender: data.nama.includes('Putra') ? 'Putra' : data.nama.includes('Putri') ? 'Putri' : 'Campuran'
    });
    setIsModalOpen(true);
  };

  // 🔥 Handler saat form modal berhasil disubmit
  const handleModalSubmit = async (formData: { namaLomba: string; kategori: string; gender: string }) => {
    try {
      const url = '/api/nomor-lomba';
      const method = modalMode === 'add' ? 'POST' : 'PUT';
      
      const res = await fetchWithAuth(url, {
        method,
        body: JSON.stringify(formData)
      });

      if (!res.ok) throw new Error('Gagal memproses data');
      
      // Refresh list agar tabel langsung terupdate data terbaru
      getNomorLombaData(); 
    } catch (error) {
      console.error('Error submit nomor lomba:', error);
    }
  };

  // 📊 Perhitungan Data Statistik secara Dinamis
  const totalIndividu = nomorLombaList.filter(item => item.kategori === 'Individu').length;
  const totalEstafet = nomorLombaList.filter(item => item.kategori === 'Estafet').length;
  const totalLomba = nomorLombaList.length;

  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <SidebarAdmin />
      
      <main className='pl-[290px] pr-8 py-8 w-full min-h-screen flex flex-col gap-y-6'>
        
        {/* Header Title & Top Right Logo */}
        <div className='flex items-start justify-between'>
          <div className='flex flex-col gap-y-1.5'>
            <h1 className='text-[28px] font-extrabold text-[#198182] tracking-tight'>Nomor Lomba</h1>
            <p className='text-xs text-gray-500 font-medium'>Kelola dan atur nomor lomba yang tersedia dalam kompetisi.</p>
          </div>
          <div className='w-16 h-12 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0 relative'>
             <Image src="/images/login/logo_gsc.png" alt="Logo" width={64} height={48} className="object-cover w-full h-full" />
          </div>
        </div>

        {/* 4 Top Cards */}
        <div className='grid grid-cols-4 gap-4'>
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
          
          {/* Action & Filter Bar */}
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-x-3'>
              <div className='relative'>
                <Icon icon="mdi:magnify" className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg' />
                <input type="text" placeholder="Cari nomor lomba..." className='pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#198182]' />
              </div>
              <select className='border border-gray-200 rounded-xl px-4 py-2 text-xs font-bold text-[#198182] focus:outline-none appearance-none pr-8 relative bg-transparent'>
                <option>Semua Kategori</option>
              </select>
              <select className='border border-gray-200 rounded-xl px-4 py-2 text-xs font-bold text-[#198182] focus:outline-none appearance-none pr-8 relative bg-transparent'>
                <option>Semua Gender</option>
              </select>
              <button onClick={getNomorLombaData} className='text-xs font-bold text-gray-500 flex items-center gap-x-1 hover:text-gray-700 cursor-pointer'>
                <Icon icon="mdi:refresh" /> Reset
              </button>
            </div>
            
            <button 
              onClick={handleAdd}
              className='bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-x-2 transition-colors cursor-pointer shadow-sm'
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
                  <th className='py-4 px-4 w-40 text-center'>Kategori</th>
                  <th className='py-4 px-4 text-center'>Peserta</th>
                  <th className='py-4 px-4 text-center'>Status</th>
                  <th className='py-4 px-4 rounded-tr-xl text-center'>Aksi</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-100'>
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-gray-400">
                      Memuat data nomor lomba dari server...
                    </td>
                  </tr>
                ) : nomorLombaList.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-gray-400">
                      Belum ada data nomor lomba tersedia.
                    </td>
                  </tr>
                ) : (
                  nomorLombaList.map((row) => (
                    <tr key={row.id} className='hover:bg-gray-50/50 transition-colors'>
                      <td className='py-4 px-6'>
                        <div className='flex items-center gap-x-3'>
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${row.kategori === 'Estafet' ? 'bg-[#F4E6FC] text-[#9B51E0]' : 'bg-[#E6F3F3] text-[#198182]'}`}>
                            <Icon icon="fa-solid:swimmer" className="text-xs" />
                          </div>
                          <span className='text-xs font-bold text-gray-800'>{row.nama}</span>
                        </div>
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
                          <button className='w-8 h-8 border border-[#E63946] text-[#E63946] hover:bg-[#E63946] hover:text-white rounded-lg flex items-center justify-center transition-colors cursor-pointer'>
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
              Menampilkan {nomorLombaList.length} nomor lomba tersedia
            </span>
            <div className='flex items-center gap-x-4'>
              <button className='text-gray-400 hover:text-[#198182] transition-colors cursor-pointer'><Icon icon="mdi:chevron-left" className='text-xl' /></button>
              <button className='text-[#198182] hover:opacity-80 transition-opacity cursor-pointer'><Icon icon="mdi:chevron-right" className='text-xl' /></button>
            </div>
          </div>
        </div>

      </main>

      <ModalNomorLomba 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mode={modalMode}
        initialData={selectedData}
        onSubmit={handleModalSubmit} // 💡 MENYAMBUNGKAN PROP SUBMIT MODAL KE API
      />
    </div>
  )
}