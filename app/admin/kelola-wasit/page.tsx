'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { Icon } from '@iconify/react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import ModalKelolaWasit, { WasitFormData, ResetPasswordData } from '@/components/admin/ModalKelolaWasit'

interface WasitRow {
  id: string;
  name: string;
  username: string | null;
  email: string;
  role: string;
  phone: string | null;
  is_active: boolean;
  created_at: string;
  nomor_lomba_ditangani: number;
}

export default function AdminKelolaWasitPage() {
  const router = useRouter()

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'reset' | 'delete'>('add');
  const [selectedWasit, setSelectedWasit] = useState<{ id: string; name: string; username: string } | null>(null);

  const [wasitList, setWasitList] = useState<WasitRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Untuk menampilkan/menyembunyikan password — karena password_hash TIDAK
  // pernah dikirim API (hanya hash, satu arah), kolom "Password" di tabel
  // hanya bisa menampilkan placeholder bintang, tidak ada plaintext untuk ditampilkan.
  // Toggle ini sengaja tidak melakukan apa pun selain UI affordance.

  const fetchWasit = async () => {
    try {
      setIsLoading(true);
      setErrorMsg('');
      const res = await fetchWithAuth('/api/users?role=REFEREE', { method: 'GET' });

      if (res.status === 401) {
        localStorage.removeItem('token');
        router.push('/login');
        return;
      }
      if (!res.ok) throw new Error('Gagal mengambil data wasit');

      const result = await res.json();
      setWasitList(result.data || []);
    } catch (error) {
      console.error('Fetch wasit error:', error);
      setErrorMsg('Gagal memuat data wasit. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWasit();
  }, []);

  const handleAction = (mode: 'add' | 'edit' | 'reset' | 'delete', data?: WasitRow) => {
    setModalMode(mode);
    if (data) {
      setSelectedWasit({ id: data.id, name: data.name, username: data.username ?? '' });
    } else {
      setSelectedWasit(null);
    }
    setIsModalOpen(true);
  };

  // ---------- Tambah / Edit ----------
  const handleSubmitWasit = async (formData: WasitFormData) => {
    try {
      setIsSubmitting(true);
      const isEdit = modalMode === 'edit';
      const url = '/api/users';
      const method = isEdit ? 'PUT' : 'POST';

      const body = isEdit
        ? { id: formData.id, name: formData.name, username: formData.username, phone: formData.phone }
        : {
            name: formData.name,
            username: formData.username,
            email: formData.email,
            password: formData.password,
            phone: formData.phone,
            newRole: 'REFEREE',
          };

      const res = await fetchWithAuth(url, { method, body: JSON.stringify(body) });

      if (res.status === 401) {
        localStorage.removeItem('token');
        router.push('/login');
        return;
      }

      const result = await res.json();
      if (!res.ok) {
        alert(result.message || 'Gagal menyimpan data wasit');
        return;
      }

      setIsModalOpen(false);
      fetchWasit();
    } catch (error) {
      console.error('Submit wasit error:', error);
      alert('Terjadi kesalahan saat menyimpan data wasit');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ---------- Reset Password ----------
  const handleResetPassword = async (data: ResetPasswordData) => {
    try {
      setIsSubmitting(true);
      const res = await fetchWithAuth('/api/users/reset-password', {
        method: 'PATCH',
        body: JSON.stringify(data),
      });

      if (res.status === 401) {
        localStorage.removeItem('token');
        router.push('/login');
        return;
      }

      const result = await res.json();
      if (!res.ok) {
        alert(result.message || 'Gagal mereset password');
        return;
      }

      alert('Password wasit berhasil direset');
      setIsModalOpen(false);
    } catch (error) {
      console.error('Reset password error:', error);
      alert('Terjadi kesalahan saat mereset password');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ---------- Hapus ----------
  const handleDeleteWasit = async (id: string) => {
    try {
      setIsSubmitting(true);
      const res = await fetchWithAuth(`/api/users?id=${id}`, { method: 'DELETE' });

      if (res.status === 401) {
        localStorage.removeItem('token');
        router.push('/login');
        return;
      }

      const result = await res.json();
      if (!res.ok) {
        alert(result.message || 'Gagal menghapus wasit');
        return;
      }

      setIsModalOpen(false);
      fetchWasit();
    } catch (error) {
      console.error('Delete wasit error:', error);
      alert('Terjadi kesalahan saat menghapus wasit');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredWasit = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return wasitList;
    return wasitList.filter((w) => w.username?.toLowerCase().includes(q) || w.name.toLowerCase().includes(q));
  }, [wasitList, searchQuery]);

  const totalAktif = wasitList.filter((w) => w.is_active).length;

  return (
    <>
      <main className='px-4 md:pl-[290px] md:pr-8 py-6 md:py-8 w-full min-h-screen flex flex-col gap-y-6'>

        {/* Header Title & Top Right Logo */}
        <div className='flex items-start justify-between'>
          <div className='flex flex-col gap-y-1.5'>
            <h1 className='text-[28px] font-extrabold text-[#198182] tracking-tight'>Kelola Wasit</h1>
            <p className='text-xs text-gray-500 font-medium'>Informasi mengenai akses wasit terhadap pencatatan hasil kompetisi.</p>
          </div>
          <Image src="/logo_gsc.png" alt="Logo" width={59} height={59} className="object-contain" />
        </div>

        {/* Top Card */}
        <div className='w-[300px] bg-white rounded-2xl p-5 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4'>
          <div className='flex items-center gap-x-4'>
            <div className='w-12 h-12 rounded-full bg-[#E6F3F3] text-[#198182] flex items-center justify-center text-2xl flex-shrink-0'>
              <Icon icon="mdi:users" />
            </div>
            <div className='flex flex-col'>
              <span className='text-2xl font-extrabold text-[#198182]'>{isLoading ? '...' : totalAktif}</span>
              <span className='text-[11px] font-bold text-gray-500 leading-tight'>Wasit<br/>Telah Aktif</span>
            </div>
          </div>
          <div className='bg-[#FFF9E6]/50 border border-[#FDEBD0] rounded-lg px-3 py-2'>
            <span className='text-[9px] font-medium text-gray-800 leading-tight block text-justify'>Jangan sembarangan berikan hak akses wasit ke orang lain!</span>
          </div>
        </div>

        {/* Main Content Area */}
        <div className='bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-6'>

          {/* Action & Filter Bar */}
          <div className='flex flex-col md:flex-row md:items-center justify-between gap-4'>
            <h2 className='text-lg font-bold text-gray-900'>Daftar Wasit</h2>

            <div className='flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto'>
              <div className='relative w-full sm:w-auto'>
                <Icon icon="mdi:magnify" className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg' />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari username wasit..."
                  className='pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#198182] w-full sm:w-64'
                />
              </div>
              <button
                onClick={() => handleAction('add')}
                className='bg-[#124747] hover:bg-[#198182] text-white text-[11px] font-bold px-5 py-2.5 rounded-xl flex items-center justify-center gap-x-2 transition-colors cursor-pointer shadow-sm w-full sm:w-auto'
              >
                Tambah Wasit Baru <Icon icon="mdi:plus" className="text-base" />
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className='bg-[#FCE8E6] text-[#E63946] text-xs font-bold px-4 py-3 rounded-xl'>
              {errorMsg}
            </div>
          )}

          {/* Table */}
          <div className='w-full overflow-x-auto mt-2'>
            <table className='w-full text-center border-collapse'>
              <thead>
                <tr className='bg-[#E8F8F0]/60 text-gray-800 text-[11px] font-bold border-b border-[#D1F2DF]'>
                  <th className='py-4 px-4 rounded-tl-xl w-16'>No</th>
                  <th className='py-4 px-4'>Username</th>
                  <th className='py-4 px-4'>Password</th>
                  <th className='py-4 px-4'>Nomor Lomba Ditangani</th>
                  <th className="py-4 px-4 text-center">No. Telepon</th>
                  <th className='py-4 px-4 rounded-tr-xl'>Aksi</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-100'>
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-xs text-gray-400">
                      Memuat data wasit dari server...
                    </td>
                  </tr>
                ) : filteredWasit.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-xs text-gray-400">
                      {wasitList.length === 0 ? 'Belum ada wasit terdaftar.' : 'Tidak ada wasit yang cocok dengan pencarian.'}
                    </td>
                  </tr>
                ) : (
                  filteredWasit.map((wasit, idx) => (
                    <tr key={wasit.id} className='hover:bg-gray-50/50 transition-colors'>
                      <td className='py-4 px-4 text-xs font-bold text-gray-800'>{idx + 1}</td>
                      <td className='py-4 px-4 text-xs font-bold text-gray-800'>{wasit.username}</td>
                      <td className='py-4 px-4'>
                        <div className='flex items-center justify-center gap-x-2 text-gray-600'>
                          <span className='text-xs font-extrabold tracking-widest'>*************</span>
                          <Icon icon="mdi:eye-off" className='text-[10px] text-gray-400' />
                        </div>
                      </td>
                      <td className='py-4 px-4'>
                        <span className='text-[10px] font-bold text-[#2ECC71] bg-[#E8F8F0] px-3 py-1.5 rounded-md'>
                          {wasit.nomor_lomba_ditangani} Nomor Lomba Ditangani
                        </span>
                      </td>
                      <td className='py-4 px-4'>
                        <div className='flex items-center justify-center gap-x-2'>
                          <button
                            onClick={() => handleAction('edit', wasit)}
                            className='w-8 h-8 border border-[#198182] text-[#198182] hover:bg-[#198182] hover:text-white rounded-lg flex items-center justify-center transition-colors cursor-pointer'
                            title="Edit"
                          >
                            <Icon icon="mdi:pencil" className='text-sm' />
                          </button>

                          <button
                            onClick={() => handleAction('delete', wasit)}
                            className='w-8 h-8 border border-[#E63946] bg-[#E63946] text-white hover:bg-red-600 rounded-lg flex items-center justify-center transition-colors cursor-pointer shadow-sm'
                            title="Hapus"
                          >
                            <Icon icon="mdi:trash-can" className='text-sm' />
                          </button>

                          <button
                            onClick={() => handleAction('reset', wasit)}
                            className='border border-[#198182] text-[#198182] hover:bg-[#E6F3F3] font-bold text-[10px] px-3 py-1.5 rounded-lg flex items-center gap-x-1.5 transition-colors cursor-pointer'
                          >
                            <Icon icon="mdi:refresh" className='text-sm' /> Reset
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </div>

      </main>

      <ModalKelolaWasit
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mode={modalMode}
        initialData={selectedWasit}
        onSubmit={handleSubmitWasit}
        onResetPassword={handleResetPassword}
        onDelete={handleDeleteWasit}
        isSubmitting={isSubmitting}
      />
    
  
    </>
  )
}

