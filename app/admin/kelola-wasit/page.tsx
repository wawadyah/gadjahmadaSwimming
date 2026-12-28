'use client'

import React, { useState, useEffect, useMemo, useRef } from 'react'
import { Icon } from '@iconify/react'
import { useRouter } from 'next/navigation'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import ModalKelolaWasit, { WasitFormData, ResetPasswordData } from '@/components/admin/ModalKelolaWasit'
import { ConfirmDialog } from '@/components/ui/overlays'
import { CardSkeleton, TableSkeleton } from '@/components/ui/loading'
import {
  AdminPageLayout,
  AdminPageHeader,
  AdminStatCard,
  AdminTableToolbar,
  AdminPagination,
} from '@/components/admin/ui'
import { notify } from '@/lib/toast'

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
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'reset'>('add');
  const [selectedWasit, setSelectedWasit] = useState<{ id: string; name: string; username: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string; username: string } | null>(null);

  const [wasitList, setWasitList] = useState<WasitRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const submitLockRef = useRef(false);

  // Untuk menampilkan/menyembunyikan password — karena password_hash TIDAK
  // pernah dikirim API (hanya hash, satu arah), kolom "Password" di tabel
  // hanya bisa menampilkan placeholder bintang, tidak ada plaintext untuk ditampilkan.
  // Toggle ini sengaja tidak melakukan apa pun selain UI affordance.

  const fetchWasit = async (options?: { background?: boolean }) => {
    const isBg = options?.background ?? false;
    try {
      if (!isBg) setIsLoading(true);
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
      notify.error('Gagal memuat data wasit.');
    } finally {
      if (!isBg) setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWasit();
  }, []);

  const handleAction = (mode: 'add' | 'edit' | 'reset' | 'delete', data?: WasitRow) => {
    if (mode === 'delete' && data) {
      setDeleteTarget({ id: data.id, name: data.name, username: data.username ?? '' });
      return;
    }
    setModalMode(mode === 'delete' ? 'add' : mode);
    if (data) {
      setSelectedWasit({ id: data.id, name: data.name, username: data.username ?? '' });
    } else {
      setSelectedWasit(null);
    }
    setIsModalOpen(true);
  };

  // ---------- Tambah / Edit ----------
  const handleSubmitWasit = async (formData: WasitFormData) => {
    if (submitLockRef.current || isSubmitting) return;
    submitLockRef.current = true;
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

      const result = await res.json().catch(() => ({}));
      if (!res.ok) {
        notify.error(result.message || 'Gagal menyimpan data wasit');
        return;
      }

      notify.success(isEdit ? 'Data wasit berhasil diperbarui.' : 'Wasit baru berhasil ditambahkan.');
      setIsModalOpen(false);
      await fetchWasit({ background: true });
    } catch (error) {
      console.error('Submit wasit error:', error);
      notify.error('Terjadi kesalahan saat menyimpan data wasit');
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  // ---------- Reset Password ----------
  const handleResetPassword = async (data: ResetPasswordData) => {
    if (submitLockRef.current || isSubmitting) return;
    submitLockRef.current = true;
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

      const result = await res.json().catch(() => ({}));
      if (!res.ok) {
        notify.error(result.message || 'Gagal mereset password');
        return;
      }

      notify.success('Password wasit berhasil direset.');
      setIsModalOpen(false);
    } catch (error) {
      console.error('Reset password error:', error);
      notify.error('Terjadi kesalahan saat mereset password');
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  // ---------- Hapus ----------
  const handleDeleteWasit = async (id: string) => {
    if (submitLockRef.current || isSubmitting) return;
    submitLockRef.current = true;
    try {
      setIsSubmitting(true);
      const res = await fetchWithAuth(`/api/users?id=${id}`, { method: 'DELETE' });

      if (res.status === 401) {
        localStorage.removeItem('token');
        router.push('/login');
        return;
      }

      const result = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = result.message || 'Gagal menghapus wasit';
        notify.error(msg);
        throw new Error(msg);
      }

      notify.success('Akun wasit berhasil dihapus.');
      setDeleteTarget(null);
      await fetchWasit({ background: true });
    } catch (error) {
      console.error('Delete wasit error:', error);
      if (!(error instanceof Error && error.message !== 'Failed to fetch')) {
        notify.error('Terjadi kesalahan saat menghapus wasit');
      }
      throw error;
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const filteredWasit = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return wasitList;
    return wasitList.filter((w) => w.username?.toLowerCase().includes(q) || w.name.toLowerCase().includes(q));
  }, [wasitList, searchQuery]);

  const totalAktif = wasitList.filter((w) => w.is_active).length;
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const totalPages = Math.max(1, Math.ceil(filteredWasit.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedWasit = filteredWasit.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <>
      <AdminPageLayout>
        <AdminPageHeader
          title="Kelola Wasit"
          showLogo={false}
          actions={
            <button
              type="button"
              onClick={() => handleAction('add')}
              className='h-10 bg-[#124747] hover:bg-[#198182] text-white text-xs font-bold px-4 rounded-xl inline-flex items-center gap-x-2 transition-colors focus-visible:outline-2 focus-visible:outline-[#198182] cursor-pointer'
            >
              <Icon icon="mdi:plus" className="text-base" />
              <span>Tambah Wasit</span>
            </button>
          }
        />

        {/* Top Card */}
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
          {isLoading && wasitList.length === 0 ? (
            <CardSkeleton minHeightClass="min-h-[112px]" showAvatar lines={1} label="Memuat statistik wasit..." />
          ) : (
            <AdminStatCard
              label="Wasit Aktif"
              value={totalAktif}
              icon="mdi:users"
              tone="info"
            />
          )}
        </div>

        {/* Main Content Area */}
        <div className='gsc-table-card flex flex-col'>
          <div className='p-5 sm:p-6 pb-4 border-b border-gray-100'>
            <AdminTableToolbar
              searchValue={searchQuery}
              onSearchChange={(val) => { setSearchQuery(val); setCurrentPage(1); }}
              searchPlaceholder="Cari username wasit..."
            />
          </div>

          {errorMsg && (
            <div className='mx-5 mt-4 bg-[#FCE8E6] text-[#E63946] text-xs font-bold px-4 py-3 rounded-xl'>
              {errorMsg}
            </div>
          )}

          {/* Table */}
          {isLoading && wasitList.length === 0 ? (
            <div className='p-5'>
              <TableSkeleton rows={5} columns={4} label="Memuat daftar wasit..." />
            </div>
          ) : (
          <div className='w-full overflow-auto max-h-[60vh] custom-scrollbar'>
            <table className='w-full text-center border-collapse'>
              <thead className='sticky top-0 z-10 bg-gray-50 border-b border-gray-100'>
                <tr className='text-gray-600 text-[11px] font-bold uppercase tracking-wider'>
                  <th className='py-3.5 px-4 w-16'>No</th>
                  <th className='py-3.5 px-4'>Username</th>
                  <th className='py-3.5 px-4'>Nomor Lomba Ditangani</th>
                  <th className='py-3.5 px-4'>Aksi</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-100'>
                {paginatedWasit.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-xs text-gray-400">
                      {wasitList.length === 0 ? 'Belum ada wasit terdaftar.' : 'Tidak ada wasit yang cocok dengan pencarian.'}
                    </td>
                  </tr>
                ) : (
                  paginatedWasit.map((wasit, idx) => (
                    <tr key={wasit.id} className='hover:bg-gray-50/50 transition-colors'>
                      <td className='py-4 px-4 text-xs font-bold text-gray-800'>{(safePage - 1) * pageSize + idx + 1}</td>
                      <td className='py-4 px-4 text-xs font-bold text-gray-800'>{wasit.username}</td>
                      <td className='py-4 px-4'>
                        <span className='text-[10px] font-bold text-[#2ECC71] bg-[#E8F8F0] px-3 py-1.5 rounded-md'>
                          {wasit.nomor_lomba_ditangani} Nomor Lomba
                        </span>
                      </td>
                      <td className='py-4 px-4'>
                        <div className='flex items-center justify-center gap-x-2'>
                          <button
                            type="button"
                            aria-label={`Edit wasit ${wasit.username || wasit.name}`}
                            onClick={() => handleAction('edit', wasit)}
                            className='min-h-11 min-w-11 border border-[#198182] text-[#198182] hover:bg-[#198182] hover:text-white rounded-xl flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-blue-gsc cursor-pointer'
                            title="Edit"
                          >
                            <Icon icon="mdi:pencil" className='text-sm' />
                          </button>

                          <button
                            type="button"
                            aria-label={`Hapus wasit ${wasit.username || wasit.name}`}
                            onClick={() => handleAction('delete', wasit)}
                            className='min-h-11 min-w-11 border border-[#E63946] bg-[#E63946] text-white hover:bg-red-600 rounded-xl flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-merah cursor-pointer shadow-sm'
                            title="Hapus"
                          >
                            <Icon icon="mdi:trash-can" className='text-sm' />
                          </button>

                          <button
                            type="button"
                            aria-label={`Reset password wasit ${wasit.username || wasit.name}`}
                            onClick={() => handleAction('reset', wasit)}
                            className='min-h-11 border border-[#198182] text-[#198182] hover:bg-[#E6F3F3] font-bold text-xs px-3.5 py-2 rounded-xl flex items-center gap-x-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-blue-gsc cursor-pointer'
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
          )}

          <AdminPagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredWasit.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={(size) => { setPageSize(size); setCurrentPage(1); }}
            pageSizeOptions={[5, 10, 15, 25]}
          />
        </div>

      </AdminPageLayout>

      <ModalKelolaWasit
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mode={modalMode}
        initialData={selectedWasit}
        onSubmit={handleSubmitWasit}
        onResetPassword={handleResetPassword}
        isSubmitting={isSubmitting}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !isSubmitting) setDeleteTarget(null);
        }}
        variant="destructive"
        title="Hapus Akun Wasit?"
        description={
          deleteTarget
            ? `Akun wasit "${deleteTarget.username || deleteTarget.name}" akan dihapus permanen dan kehilangan akses pencatatan hasil.`
            : 'Akun wasit akan dihapus permanen.'
        }
        confirmLabel="Ya, Hapus Wasit"
        cancelLabel="Batal"
        loading={isSubmitting}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await handleDeleteWasit(deleteTarget.id);
        }}
      />
    
  
    </>
  )
}

