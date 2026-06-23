'use client'

import SidebarAdmin from '@/components/SidebarAdmin'
import React from 'react'
import { Icon } from '@iconify/react'
import Image from 'next/image'

export default function AdminDashboard() {
  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <SidebarAdmin />
      
      <main className='pl-[290px] pr-8 py-8 w-full min-h-screen flex flex-col gap-y-6'>
        
        {/* Header Title & Top Right Logo */}
        <div className='flex items-start justify-between'>
          <div className='flex flex-col gap-y-1.5'>
            <h1 className='text-[28px] font-extrabold text-[#198182] tracking-tight'>Dashboard</h1>
            <p className='text-xs text-gray-500 font-medium'>Ringkasan Informasi pendaftaran dan aktivitas tim Anda</p>
          </div>
          {/* Assuming there's a logo on top right based on the design */}
          <div className='w-16 h-12 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0'>
             <Image src="/images/login/logo_gsc.png" alt="Logo" width={64} height={48} className="object-cover w-full h-full" />
          </div>
        </div>

        {/* 4 Top Cards */}
        <div className='grid grid-cols-4 gap-4'>
          {/* Card 1 */}
          <div className='bg-white rounded-2xl p-5 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4 justify-between'>
            <div className='flex items-center gap-x-4'>
              <div className='w-12 h-12 rounded-full bg-[#E6F3F3] text-[#198182] flex items-center justify-center text-2xl'>
                <Icon icon="mdi:users" />
              </div>
              <div className='flex flex-col'>
                <span className='text-3xl font-extrabold text-[#198182]'>165</span>
                <span className='text-xs font-bold text-gray-500 leading-tight'>Total Atlet<br/>Terdaftar</span>
              </div>
            </div>
            <div className='bg-gray-50 rounded-lg px-3 py-2'>
              <span className='text-[10px] font-bold text-gray-700'>+ 12 Atlet baru minggu ini</span>
            </div>
          </div>

          {/* Card 2 */}
          <div className='bg-white rounded-2xl p-5 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4 justify-between'>
            <div className='flex items-center gap-x-4'>
              <div className='w-12 h-12 rounded-full bg-[#E8F8F0] text-[#2ECC71] flex items-center justify-center text-2xl'>
                <Icon icon="gridicons:user" />
              </div>
              <div className='flex flex-col'>
                <span className='text-3xl font-extrabold text-[#198182]'>67</span>
                <span className='text-xs font-bold text-gray-500 leading-tight'>Manajer<br/>Terdaftar</span>
              </div>
            </div>
            <div className='bg-[#FFF9E6]/50 rounded-lg px-3 py-2 flex flex-col'>
              <span className='text-[10px] font-bold text-[#C20003]'>9 Akun Belum Terverifikasi</span>
              <span className='text-[10px] font-medium text-gray-600'>58 Akun Terverifikasi</span>
            </div>
          </div>

          {/* Card 3 */}
          <div className='bg-white rounded-2xl p-5 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4 justify-between'>
            <div className='flex items-center gap-x-4'>
              <div className='w-12 h-12 rounded-full bg-[#FFF9E6] text-[#F39C12] flex items-center justify-center text-2xl'>
                <Icon icon="fa-solid:swimmer" />
              </div>
              <div className='flex flex-col'>
                <span className='text-3xl font-extrabold text-[#198182]'>25</span>
                <span className='text-xs font-bold text-gray-500 leading-tight'>Total Atlet<br/>Terdaftar</span>
              </div>
            </div>
            <div className='bg-gray-50 rounded-lg px-3 py-2'>
              <span className='text-[9px] font-medium text-gray-500 leading-tight block'>Total seluruh atlet yang didaftarkan oleh tim/klub</span>
            </div>
          </div>

          {/* Card 4 */}
          <div className='bg-white rounded-2xl p-5 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4 justify-between'>
            <div className='flex items-center gap-x-4'>
              <div className='w-12 h-12 rounded-full bg-[#E6F3F3] text-[#198182] flex items-center justify-center text-2xl'>
                <Icon icon="mdi:users" />
              </div>
              <div className='flex flex-col'>
                <span className='text-3xl font-extrabold text-[#198182]'>25</span>
                <span className='text-xs font-bold text-gray-500 leading-tight'>Total Atlet<br/>Terdaftar</span>
              </div>
            </div>
            <div className='bg-gray-50 rounded-lg px-3 py-2'>
              <span className='text-[9px] font-medium text-gray-500 leading-tight block'>Total seluruh atlet yang didaftarkan oleh tim/klub</span>
            </div>
          </div>
        </div>

        {/* Main Content Grid (Aktivitas Wasit & Laporan/Perlu Tindakan) */}
        <div className='grid grid-cols-3 gap-6 items-start'>
          
          {/* Left Panel: Aktivitas Wasit */}
          <div className='col-span-2 flex flex-col gap-y-4'>
            <h2 className='text-lg font-bold text-gray-900 ml-1'>Aktivitas Wasit</h2>
            <div className='bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col'>
              
              <div className='flex flex-col gap-y-6'>
                {[1, 2, 3, 4, 5].map((item, index) => (
                  <div key={index} className='flex items-start gap-x-4 border-b border-gray-50 pb-4 last:border-0 last:pb-0'>
                    <div className='w-10 h-10 rounded-xl bg-[#DFFFFF] flex items-center justify-center text-[#198182] text-xl flex-shrink-0'>
                      <Icon icon="fa7-solid:file-import" />
                    </div>
                    <div className='flex flex-col flex-1 mt-0.5'>
                      <p className='text-[13px] font-bold text-gray-800 leading-tight'>
                        Wasit 001 Telah Menambahkan Hasil Nomor Lomba 010 Heat 3
                      </p>
                      <p className='text-[11px] text-gray-500 font-medium mt-1'>Batas komplain pertandingan hanya 15 Menit!</p>
                    </div>
                    <span className='text-[11px] font-bold text-gray-900 mt-1'>08.53</span>
                  </div>
                ))}
              </div>

              {/* Pagination Arrows */}
              <div className='flex justify-end gap-x-4 mt-6 pt-4 border-t border-gray-100'>
                <button className='text-gray-400 hover:text-[#198182] transition-colors cursor-pointer'><Icon icon="mdi:chevron-left" className='text-xl' /></button>
                <button className='text-[#198182] hover:opacity-80 transition-opacity cursor-pointer'><Icon icon="mdi:chevron-right" className='text-xl' /></button>
              </div>

            </div>
          </div>

          {/* Right Panel: Laporan Singkat & Perlu Tindakan */}
          <div className='col-span-1 flex flex-col gap-y-6'>
            
            {/* Laporan Singkat */}
            <div className='flex flex-col gap-y-3'>
              <h2 className='text-lg font-bold text-gray-900 ml-1'>Laporan Singkat</h2>
              <div className='bg-white rounded-2xl p-5 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4'>
                <div className='flex items-center gap-x-4'>
                  <div className='w-10 h-10 rounded-full bg-[#E6F3F3] text-[#198182] flex items-center justify-center text-xl flex-shrink-0'>
                    <Icon icon="mdi:users" />
                  </div>
                  <div className='flex flex-col'>
                    <span className='text-2xl font-extrabold text-[#124747]'>276</span>
                    <span className='text-[11px] font-bold text-[#198182] leading-tight'>Total Pendaftaran<br/>Nomor Lomba</span>
                  </div>
                </div>

                <div className='border-t-2 border-dashed border-gray-100 my-1'></div>

                <div className='flex items-center gap-x-4'>
                  <div className='w-8 h-8 rounded-full bg-[#2ECC71] text-white flex items-center justify-center text-lg flex-shrink-0 shadow-sm'>
                    <Icon icon="ep:success-filled" />
                  </div>
                  <div className='flex flex-col gap-y-1.5'>
                    <span className='text-[11px] font-bold text-gray-600'>Nomor Lomba</span>
                    <span className='text-lg font-extrabold text-[#198182] tracking-tight'>Rp50.750.000</span>
                    <span className='bg-[#198182] text-white text-[9px] font-bold px-2 py-0.5 rounded w-fit'># Terverifikasi</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Perlu Tindakan */}
            <div className='flex flex-col gap-y-3'>
              <h2 className='text-lg font-bold text-gray-900 ml-1'>Perlu Tindakan</h2>
              <div className='bg-white rounded-2xl p-5 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-3'>
                
                {/* Yellow Alert 1 */}
                <div className='bg-[#FFF9E6] border border-[#FDEBD0] rounded-xl p-3.5 flex items-center justify-between cursor-pointer hover:shadow-sm transition-all'>
                  <div className='flex items-center gap-x-3'>
                    <div className='w-8 h-8 rounded-full bg-[#FAD7A1] text-[#D35400] flex items-center justify-center text-lg flex-shrink-0'>
                      <Icon icon="ion:document" />
                    </div>
                    <div className='flex flex-col'>
                      <span className='text-[11px] font-bold text-gray-900'>4 Dokumen Atlet Perlu Ditinjau</span>
                      <span className='text-[9px] font-medium text-gray-600'>Segera verifikasi 4 dokumen atlet terbaru</span>
                    </div>
                  </div>
                  <Icon icon="mdi:arrow-right" className='text-[#D35400]' />
                </div>

                {/* Red Alert 1 */}
                <div className='bg-[#FCE8E6] border border-[#FADBD8] rounded-xl p-3.5 flex items-center justify-between cursor-pointer hover:shadow-sm transition-all'>
                  <div className='flex items-center gap-x-3'>
                    <div className='w-8 h-8 rounded-full bg-[#F5B7B1] text-[#C20003] flex items-center justify-center text-lg flex-shrink-0'>
                      <Icon icon="ion:document" />
                    </div>
                    <div className='flex flex-col'>
                      <span className='text-[11px] font-bold text-gray-900'>4 Dokumen Atlet Harus Direvisi</span>
                      <span className='text-[9px] font-medium text-gray-600'>Pantau Atlet yang Sudah Merevisi Dokumen</span>
                    </div>
                  </div>
                  <Icon icon="mdi:arrow-right" className='text-[#C20003]' />
                </div>

                {/* Yellow Alert 2 */}
                <div className='bg-[#FFF9E6] border border-[#FDEBD0] rounded-xl p-3.5 flex items-center justify-between cursor-pointer hover:shadow-sm transition-all'>
                  <div className='flex items-center gap-x-3'>
                    <div className='w-8 h-8 rounded-full bg-[#FAD7A1] text-[#D35400] flex items-center justify-center text-lg flex-shrink-0'>
                      <Icon icon="ion:document" />
                    </div>
                    <div className='flex flex-col'>
                      <span className='text-[11px] font-bold text-gray-900'>7 Pembayaran Perlu Ditinjau</span>
                      <span className='text-[9px] font-medium text-gray-600'>Unggah ulang dokumen yang belum terverifikasi</span>
                    </div>
                  </div>
                  <Icon icon="mdi:arrow-right" className='text-[#D35400]' />
                </div>

                {/* Red Alert 2 */}
                <div className='bg-[#FCE8E6] border border-[#FADBD8] rounded-xl p-3.5 flex items-center justify-between cursor-pointer hover:shadow-sm transition-all'>
                  <div className='flex items-center gap-x-3'>
                    <div className='w-8 h-8 rounded-full bg-[#F5B7B1] text-[#C20003] flex items-center justify-center text-lg flex-shrink-0'>
                      <Icon icon="ion:document" />
                    </div>
                    <div className='flex flex-col'>
                      <span className='text-[11px] font-bold text-gray-900'>7 Pembayaran Harus Direvisi</span>
                      <span className='text-[9px] font-medium text-gray-600'>Pantau Atlet yang Sudah Merevisi Pembayaran</span>
                    </div>
                  </div>
                  <Icon icon="mdi:arrow-right" className='text-[#C20003]' />
                </div>

              </div>
            </div>

          </div>

        </div>

      </main>
    </div>
  )
}
