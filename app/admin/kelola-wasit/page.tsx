'use client'

import SidebarAdmin from '@/components/SidebarAdmin'
import React, { useState } from 'react'
import { Icon } from '@iconify/react'
import Image from 'next/image'
import ModalKelolaWasit from '@/components/admin/ModalKelolaWasit'

export default function AdminKelolaWasitPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'reset' | 'delete'>('add');
  const [selectedWasit, setSelectedWasit] = useState<any>(null);

  const dummyWasit = [
    { no: 1, username: 'wasitgsc001', passwordLength: 12, ditangani: 3 },
    { no: 2, username: 'wasitgsc002', passwordLength: 12, ditangani: 3 },
    { no: 3, username: 'wasitgsc003', passwordLength: 12, ditangani: 3 },
    { no: 4, username: 'wasitgsc004', passwordLength: 12, ditangani: 3 },
  ];

  const handleAction = (mode: 'add' | 'edit' | 'reset' | 'delete', data?: any) => {
    setModalMode(mode);
    if (data) {
      setSelectedWasit({ username: data.username });
    } else {
      setSelectedWasit(null);
    }
    setIsModalOpen(true);
  };

  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <SidebarAdmin />
      
      <main className='pl-[290px] pr-8 py-8 w-full min-h-screen flex flex-col gap-y-6'>
        
        {/* Header Title & Top Right Logo */}
        <div className='flex items-start justify-between'>
          <div className='flex flex-col gap-y-1.5'>
            <h1 className='text-[28px] font-extrabold text-[#198182] tracking-tight'>Kelola Wasit</h1>
            <p className='text-xs text-gray-500 font-medium'>Informasi mengenai akses wasit terhadap pencatatan hasil kompetisi.</p>
          </div>
          <div className='w-16 h-12 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0'>
             <Image src="/images/login/logo_gsc.png" alt="Logo" width={64} height={48} className="object-cover w-full h-full" />
          </div>
        </div>

        {/* Top Card */}
        <div className='w-[300px] bg-white rounded-2xl p-5 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4'>
          <div className='flex items-center gap-x-4'>
            <div className='w-12 h-12 rounded-full bg-[#E6F3F3] text-[#198182] flex items-center justify-center text-2xl flex-shrink-0'>
              <Icon icon="mdi:users" />
            </div>
            <div className='flex flex-col'>
              <span className='text-2xl font-extrabold text-[#198182]'>4</span>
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
          <div className='flex items-center justify-between'>
            <h2 className='text-lg font-bold text-gray-900'>Daftar Wasit</h2>
            
            <div className='flex items-center gap-x-3'>
              <div className='relative'>
                <Icon icon="mdi:magnify" className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg' />
                <input type="text" placeholder="Cari username wasit..." className='pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#198182] w-64' />
              </div>
              <button 
                onClick={() => handleAction('add')}
                className='bg-[#124747] hover:bg-[#198182] text-white text-[11px] font-bold px-5 py-2.5 rounded-xl flex items-center gap-x-2 transition-colors cursor-pointer shadow-sm'
              >
                Tambah Wasit Baru <Icon icon="mdi:plus" className="text-base" />
              </button>
            </div>
          </div>

          {/* Table */}
          <div className='w-full overflow-x-auto mt-2'>
            <table className='w-full text-center border-collapse'>
              <thead>
                <tr className='bg-[#E8F8F0]/60 text-gray-800 text-[11px] font-bold border-b border-[#D1F2DF]'>
                  <th className='py-4 px-4 rounded-tl-xl w-16'>No</th>
                  <th className='py-4 px-4'>Username</th>
                  <th className='py-4 px-4'>Password</th>
                  <th className='py-4 px-4'>Nomor Lomba Ditangani</th>
                  <th className='py-4 px-4 rounded-tr-xl'>Aksi</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-100'>
                {dummyWasit.map((wasit) => (
                  <tr key={wasit.no} className='hover:bg-gray-50/50 transition-colors'>
                    <td className='py-4 px-4 text-xs font-bold text-gray-800'>{wasit.no}</td>
                    <td className='py-4 px-4 text-xs font-bold text-gray-800'>{wasit.username}</td>
                    <td className='py-4 px-4'>
                      <div className='flex items-center justify-center gap-x-2 text-gray-600'>
                        <span className='text-xs font-extrabold tracking-widest'>*************</span>
                        <Icon icon="mdi:eye-off" className='text-[10px] text-gray-400 cursor-pointer hover:text-gray-600' />
                      </div>
                    </td>
                    <td className='py-4 px-4'>
                      <span className='text-[10px] font-bold text-[#2ECC71] bg-[#E8F8F0] px-3 py-1.5 rounded-md'>
                        {wasit.ditangani} Nomor Lomba Ditangani
                      </span>
                    </td>
                    <td className='py-4 px-4'>
                      <div className='flex items-center justify-center gap-x-2'>
                        {/* Edit Button */}
                        <button 
                          onClick={() => handleAction('edit', wasit)}
                          className='w-8 h-8 border border-[#198182] text-[#198182] hover:bg-[#198182] hover:text-white rounded-lg flex items-center justify-center transition-colors cursor-pointer'
                          title="Edit"
                        >
                          <Icon icon="mdi:pencil" className='text-sm' />
                        </button>
                        
                        {/* Delete Button */}
                        <button 
                          onClick={() => handleAction('delete')}
                          className='w-8 h-8 border border-[#E63946] bg-[#E63946] text-white hover:bg-red-600 rounded-lg flex items-center justify-center transition-colors cursor-pointer shadow-sm'
                          title="Hapus"
                        >
                          <Icon icon="mdi:trash-can" className='text-sm' />
                        </button>

                        {/* Reset Password Button */}
                        <button 
                          onClick={() => handleAction('reset', wasit)}
                          className='border border-[#198182] text-[#198182] hover:bg-[#E6F3F3] font-bold text-[10px] px-3 py-1.5 rounded-lg flex items-center gap-x-1.5 transition-colors cursor-pointer'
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

      <ModalKelolaWasit 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mode={modalMode}
        initialData={selectedWasit}
      />
    </div>
  )
}
