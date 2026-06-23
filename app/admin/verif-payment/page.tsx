'use client'

import SidebarAdmin from '@/components/SidebarAdmin'
import React, { useState } from 'react'
import { Icon } from '@iconify/react'
import Image from 'next/image'
import ModalRingkasanPembayaran from '@/components/admin/ModalRingkasanPembayaran'

export default function VerifPaymentPage() {
  const [isRingkasanOpen, setIsRingkasanOpen] = useState(false);

  const dummyCards = Array(6).fill({
    inv: 'INV-2026-1A0001',
    status: 'Ditinjau',
    manager: 'Farrel Raditya',
    nomorIndividu: 12,
    nomorEstafet: 2,
    total: 'Rp1.575.000'
  });

  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <SidebarAdmin />
      
      <main className='pl-[290px] pr-8 py-8 w-full min-h-screen flex flex-col gap-y-6'>
        
        {/* Header Title & Top Right Logo */}
        <div className='flex items-start justify-between'>
          <div className='flex flex-col gap-y-1.5'>
            <h1 className='text-[28px] font-extrabold text-[#198182] tracking-tight'>Verifikasi Pembayaran</h1>
            <p className='text-xs text-gray-500 font-medium'>Ringkasan Informasi pendaftaran dan aktivitas tim Anda</p>
          </div>
          <div className='w-16 h-12 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0'>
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
                <span className='text-2xl font-extrabold text-[#198182]'>25</span>
                <span className='text-[11px] font-bold text-gray-500 leading-tight'>Pembayaran<br/>Menunggu Verif</span>
              </div>
            </div>
            <div className='bg-gray-50 rounded-lg px-3 py-2'>
              <span className='text-[9px] font-bold text-gray-700'>• 5 Dokumen Baru Diunggah Hari Ini</span>
            </div>
          </div>

          {/* Card 2 */}
          <div className='bg-white rounded-2xl p-4 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-3 justify-between'>
            <div className='flex items-center gap-x-4'>
              <div className='w-10 h-10 rounded-full bg-[#FCE8E6] text-[#E63946] flex items-center justify-center text-xl'>
                <Icon icon="mdi:clock-outline" />
              </div>
              <div className='flex flex-col'>
                <span className='text-2xl font-extrabold text-[#198182]'>25</span>
                <span className='text-[11px] font-bold text-gray-500 leading-tight'>Pembayaran<br/>Perlu Revisi</span>
              </div>
            </div>
            <div className='bg-[#FFF9E6]/50 rounded-lg px-3 py-2 flex flex-col gap-y-0.5'>
              <span className='text-[9px] font-bold text-[#124747]'>• 2 Dokumen Menunggu Perbaikan</span>
              <span className='text-[9px] font-bold text-[#198182]'>• 4 Revisi Dokumen Dikirim</span>
            </div>
          </div>

          {/* Card 3 */}
          <div className='bg-white rounded-2xl p-4 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4 justify-between'>
            <div className='flex items-center gap-x-4'>
              <div className='w-10 h-10 rounded-full bg-[#E8F8F0] text-[#2ECC71] flex items-center justify-center text-xl'>
                <Icon icon="ep:success-filled" />
              </div>
              <div className='flex flex-col'>
                <span className='text-2xl font-extrabold text-[#198182]'>312</span>
                <span className='text-[11px] font-bold text-gray-500 leading-tight'>Pembayaran<br/>Terverifikasi</span>
              </div>
            </div>
            <div className='bg-gray-50 rounded-lg px-3 py-2'>
              <span className='text-[9px] font-medium text-gray-500 leading-tight block'>Dokumen telah diverifikasi karena sudah sesuai dengan ketentuan</span>
            </div>
          </div>

          {/* Card 4 - Tagihan */}
          <div className='bg-white rounded-2xl p-4 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col justify-between items-start gap-y-2'>
            <div className='flex items-center gap-x-3'>
              <div className='w-10 h-10 rounded-full bg-[#FCE8E6] text-[#E63946] flex items-center justify-center text-xl flex-shrink-0'>
                <Icon icon="mdi:clock-outline" />
              </div>
              <div className='flex flex-col'>
                <span className='text-lg font-extrabold text-[#C20003]'>Rp2.500.000</span>
                <span className='text-[9px] font-bold text-[#198182] leading-tight'>Pembayaran<br/>Menunggu Verifikasi</span>
              </div>
            </div>
            <div className='bg-[#FCE8E6]/50 border border-[#FADBD8] rounded-lg px-3 py-2 mt-auto w-full'>
              <span className='text-[9px] font-bold text-gray-700 block'>8 Nomor Lomba Individu</span>
              <span className='text-[9px] font-bold text-gray-700 block'>3 Nomor Lomba Estafet</span>
            </div>
          </div>
        </div>

        {/* Content Container */}
        <div className='bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-6'>
          
          {/* Tabs & Search Filter */}
          <div className='flex items-center justify-between border-b border-gray-100'>
            <div className='flex items-center gap-x-8'>
              <button className='text-xs font-bold text-[#198182] border-b-2 border-[#198182] pb-3 px-2'>Menunggu Verifikasi</button>
              <button className='text-xs font-bold text-[#2ECC71] pb-3 px-2'>Perlu Revisi</button>
              <button className='text-xs font-bold text-[#2ECC71] pb-3 px-2'>Terverifikasi</button>
              <button className='text-xs font-bold text-[#198182] pb-3 px-2'>Semua</button>
            </div>
            <div className='flex items-center gap-x-3 pb-3'>
              <div className='relative'>
                <Icon icon="mdi:magnify" className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg' />
                <input type="text" placeholder="Cari atlet..." className='pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#198182]' />
              </div>
              <button className='border border-gray-200 text-gray-700 text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-x-2'>
                <Icon icon="mdi:filter-variant" /> Lainnya
              </button>
            </div>
          </div>

          {/* Sub Filters */}
          <div className='flex items-center gap-x-3'>
            <select className='border border-gray-200 rounded-xl px-4 py-2 text-xs font-bold text-[#198182] focus:outline-none appearance-none pr-8 relative bg-transparent'>
              <option>Semua Manager</option>
            </select>
            <select className='border border-gray-200 rounded-xl px-4 py-2 text-xs font-bold text-[#198182] focus:outline-none appearance-none pr-8 bg-transparent'>
              <option>Semua Sekolah</option>
            </select>
            <select className='border border-gray-200 rounded-xl px-4 py-2 text-xs font-bold text-[#198182] focus:outline-none appearance-none pr-8 bg-transparent'>
              <option>Semua Kategori</option>
            </select>
            <button className='text-xs font-bold text-gray-500 flex items-center gap-x-1 hover:text-gray-700'>
              <Icon icon="mdi:refresh" /> Reset
            </button>
          </div>

          {/* Cards Grid */}
          <div className='grid grid-cols-3 gap-5'>
            {dummyCards.map((card, idx) => (
              <div key={idx} className='bg-white border border-gray-200 rounded-2xl p-4 shadow-sm flex flex-col gap-y-3'>
                
                <div className='flex items-center justify-between border-b border-gray-100 pb-2'>
                  <span className='text-sm font-extrabold text-gray-900'>{card.inv}</span>
                  <span className='text-[10px] font-bold text-[#F39C12] bg-[#FFF9E6] px-2 py-1 rounded-md flex items-center gap-x-1'>
                    <Icon icon="mdi:alert" /> {card.status}
                  </span>
                </div>

                <div className='flex items-center gap-x-3'>
                  <div className='flex-1 flex flex-col gap-y-2'>
                    <div className='flex flex-col'>
                      <span className='text-[9px] font-medium text-gray-500'>Manager</span>
                      <span className='text-[11px] font-bold text-[#198182] flex items-center gap-x-1'><Icon icon="mdi:account" /> {card.manager}</span>
                    </div>
                    
                    <div className='flex items-center gap-x-4'>
                      <div className='flex flex-col'>
                        <span className='text-[9px] font-medium text-gray-500'>Nomor Individu</span>
                        <span className='text-[11px] font-bold text-gray-900'>{card.nomorIndividu} nomor</span>
                      </div>
                      <div className='flex flex-col'>
                        <span className='text-[9px] font-medium text-gray-500'>Nomor Estafet</span>
                        <span className='text-[11px] font-bold text-gray-900'>{card.nomorEstafet} nomor</span>
                      </div>
                    </div>

                    <div className='flex flex-col mt-1'>
                      <span className='text-[9px] font-medium text-gray-500'>Total Tagihan</span>
                      <span className='text-sm font-extrabold text-[#198182]'>{card.total}</span>
                    </div>
                  </div>

                  {/* Kotak Lihat Bukti */}
                  <div className='w-24 h-28 bg-[#5F7F7A] rounded-xl flex flex-col items-center justify-center text-white cursor-pointer hover:bg-[#4E6C68] transition-colors'>
                    <Icon icon="mdi:eye" className='text-3xl mb-1' />
                    <span className='text-[10px] font-bold'>Lihat Bukti</span>
                  </div>
                </div>

                {/* Buttons Action */}
                <div className='flex items-center gap-x-2 mt-2 pt-3 border-t border-gray-100'>
                  <button 
                    onClick={() => setIsRingkasanOpen(true)}
                    className='flex-1 bg-[#198182] hover:bg-[#124747] text-white text-[10px] font-bold py-2 rounded-lg flex items-center justify-center gap-x-1 transition-colors'
                  >
                    Lihat Detail <Icon icon="mdi:arrow-right" />
                  </button>
                  <button className='border border-[#E63946] text-[#E63946] hover:bg-[#FCE8E6] text-[10px] font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-x-1 transition-colors'>
                    Tolak <Icon icon="mdi:close-circle-outline" />
                  </button>
                  <button className='border border-[#2ECC71] text-[#2ECC71] hover:bg-[#E8F8F0] text-[10px] font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-x-1 transition-colors'>
                    Terima <Icon icon="mdi:check" />
                  </button>
                </div>

              </div>
            ))}
          </div>

        </div>

      </main>

      <ModalRingkasanPembayaran 
        isOpen={isRingkasanOpen}
        onClose={() => setIsRingkasanOpen(false)}
      />
    </div>
  )
}
