'use client'

import SidebarSuperadmin from '@/components/SidebarSuperadmin'
import React, { useState } from 'react'
import { Icon } from '@iconify/react'
import Image from 'next/image'
import ModalKelolaAdmin from '@/components/superadmin/ModalKelolaAdmin'

export default function SuperadminKelolaAdminPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'reset' | 'delete'>('add');
  const [selectedAdmin, setSelectedAdmin] = useState<{ username: string } | null>(null);

  const dummyAdmin = [
    { no: 1, username: 'admingsc001', passwordLength: 12 },
    { no: 2, username: 'admingsc002', passwordLength: 12 },
    { no: 3, username: 'admingsc003', passwordLength: 12 },
    { no: 4, username: 'admingsc004', passwordLength: 12 },
  ];

  const handleAction = (mode: 'add' | 'edit' | 'reset' | 'delete', data?: { username: string }) => {
    setModalMode(mode);
    if (data) {
      setSelectedAdmin({ username: data.username });
    } else {
      setSelectedAdmin(null);
    }
    setIsModalOpen(true);
  };

  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <SidebarSuperadmin />
      
      <main className='pl-4 md:pl-[290px] pr-4 md:pr-8 pt-20 md:py-8 pb-8 w-full max-w-full min-h-screen flex flex-col gap-y-6 overflow-x-hidden'>
        
        {/* Header Title & Top Right Logo */}
        <div className='flex items-start justify-between'>
          <div className='flex flex-col gap-y-1.5'>
            <h1 className='text-[28px] font-extrabold text-[#198182] tracking-tight'>Kelola Admin</h1>
            <p className='text-xs text-gray-500 font-medium'>Atur admin untuk mengendalikan akun</p>
          </div>
          <Image src="/logo_gsc.png" alt="Logo" width={59} height={59} className="object-contain" />
        </div>

        {/* Top Card */}
        <div className='w-[300px] gsc-card p-5 flex flex-col gap-y-4'>
          <div className='flex items-center gap-x-4'>
            <div className='w-12 h-12 rounded-full bg-[#E6F3F3] text-[#198182] flex items-center justify-center text-2xl flex-shrink-0'>
              <Icon icon="mdi:account-multiple" />
            </div>
            <div className='flex flex-col'>
              <span className='text-2xl font-extrabold text-[#198182]'>5</span>
              <span className='text-[11px] font-bold text-gray-500 leading-tight'>Total Admin<br/>Aktif</span>
            </div>
          </div>
          <div className='bg-[#FFF9E6]/50 border border-[#FDEBD0] rounded-lg px-3 py-2'>
            <span className='text-[9px] font-medium text-gray-800 leading-tight block text-justify'>Jangan sembarangan berikan hak akses admin ke orang lain!</span>
          </div>
        </div>

        {/* Main Content Area */}
        <div className='gsc-card p-6 flex flex-col gap-y-6'>
          
          {/* Action & Filter Bar */}
          <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-3'>
            <h2 className='text-lg font-bold text-gray-900'>Daftar Kelola Admin</h2>
            
            <div className='flex flex-col sm:flex-row items-stretch sm:items-center gap-3'>
              <div className='relative'>
                <Icon icon="mdi:magnify" className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg' />
                <input type="text" placeholder="Cari username admin..." className='pl-9 pr-4 py-2.5 min-h-11 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#198182] w-full sm:w-64' />
              </div>
              <button 
                type="button"
                onClick={() => handleAction('add')}
                className='min-h-11 bg-[#124747] hover:bg-[#198182] text-white text-[11px] font-bold px-5 py-2.5 rounded-xl flex items-center justify-center gap-x-2 transition-colors cursor-pointer shadow-sm'
              >
                Tambah Admin Baru <Icon icon="mdi:plus" className="text-base" />
              </button>
            </div>
          </div>

          {/* Table */}
          <div className='w-full overflow-x-auto mt-2'>
            <table className='w-full text-center border-collapse min-w-[600px]'>
              <thead>
                <tr className='bg-[#E8F8F0]/60 text-gray-800 text-[11px] font-bold border-b border-[#D1F2DF]'>
                  <th className='py-4 px-4 rounded-tl-xl w-16'>No</th>
                  <th className='py-4 px-4'>Username</th>
                  <th className='py-4 px-4'>Password</th>
                  <th className='py-4 px-4 rounded-tr-xl'>Aksi</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-100'>
                {dummyAdmin.map((admin) => (
                  <tr key={admin.no} className='hover:bg-gray-50/50 transition-colors'>
                    <td className='py-4 px-4 text-xs font-bold text-gray-800'>{admin.no}</td>
                    <td className='py-4 px-4 text-xs font-bold text-gray-800'>{admin.username}</td>
                    <td className='py-4 px-4'>
                      <div className='flex items-center justify-center gap-x-2 text-gray-600'>
                        <span className='text-xs font-extrabold tracking-widest'>*************</span>
                        <Icon icon="mdi:eye-off" className='text-[10px] text-gray-400 cursor-pointer hover:text-gray-600' />
                      </div>
                    </td>
                    <td className='py-4 px-4'>
                      <div className='flex items-center justify-center gap-x-2'>
                        {/* Edit Button */}
                        <button 
                          type="button"
                          onClick={() => handleAction('edit', admin)}
                          className='w-11 h-11 border border-[#198182] text-[#198182] hover:bg-[#198182] hover:text-white rounded-lg flex items-center justify-center transition-colors cursor-pointer'
                          title="Edit"
                          aria-label={`Edit ${admin.username}`}
                        >
                          <Icon icon="mdi:pencil" className='text-sm' />
                        </button>
                        
                        {/* Delete Button */}
                        <button 
                          type="button"
                          onClick={() => handleAction('delete', admin)}
                          className='w-11 h-11 border border-[#E63946] bg-[#E63946] text-white hover:bg-red-600 rounded-lg flex items-center justify-center transition-colors cursor-pointer shadow-sm'
                          title="Hapus"
                          aria-label={`Hapus ${admin.username}`}
                        >
                          <Icon icon="mdi:trash-can" className='text-sm' />
                        </button>

                        {/* Reset Password Button */}
                        <button 
                          type="button"
                          onClick={() => handleAction('reset', admin)}
                          className='min-h-11 border border-[#198182] text-[#198182] hover:bg-[#E6F3F3] font-bold text-[10px] px-3.5 py-2 rounded-lg flex items-center gap-x-1.5 transition-colors cursor-pointer'
                        >
                          <Icon icon="mdi:refresh" className='text-sm' /> Reset
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>

      </main>

      <ModalKelolaAdmin 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mode={modalMode}
        initialData={selectedAdmin}
      />
    </div>
  )
}

