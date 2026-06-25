'use client'
import React from 'react'
import { Icon } from '@iconify/react'

interface ModalRiviewRegistrationProps {
  isOpen: boolean;
  athleteId?: string;
  onClose: () => void;
  onConfirmPay: () => void;
}

export default function ModalRiviewRegistration({ isOpen, athleteId, onClose, onConfirmPay }: ModalRiviewRegistrationProps) {
  if (!isOpen) return null;

  // Data dummy yang disesuaikan dengan isi struk ringkasan pada mockup Figma
  const registrasiId = "ID-1A0001";
  const detailAtlet = [
    {
      nama: "Andi Santoso",
      gender: "Putra",
      lomba: [
        { namaLomba: "50m Gaya Bebas", seedTime: "00:02:15" },
        { namaLomba: "100m Gaya Dada", seedTime: "00:02:27" }
      ],
      subTotal: "Rp300.000"
    },
    {
      nama: "Andi Santoso",
      gender: "Putra",
      lomba: [
        { namaLomba: "50m Gaya Bebas", seedTime: "00:02:15" },
        { namaLomba: "100m Gaya Dada", seedTime: "00:02:27" }
      ],
      subTotal: "Rp300.000"
    }
  ];

  return (
    // Backdrop overlay gelap transparan
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      
      {/* Kontainer Utama Card Modal */}
      <div className="bg-white w-full max-w-[460px] rounded-3xl p-7 shadow-2xl relative flex flex-col gap-y-4 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Modal & Tombol Close (X) */}
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-hijau-tua">Ringkasan Pendaftaran</h3>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 text-base font-bold p-1 cursor-pointer transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Informasi ID & Ringkasan Angka Utama */}
        <div className="flex flex-col border-b border-gray-100 pb-3">
          <h2 className="text-lg font-black text-gray-900 tracking-tight">{`#${registrasiId}`}</h2>
          
          <div className="flex flex-col gap-y-1.5 mt-2 text-xs font-semibold text-gray-700">
            <div className="flex justify-between">
              <span className="text-gray-500 font-medium">Atlet Mendaftar</span>
              <span className="text-gray-900 font-bold">8</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 font-medium">Jumlah Nomor Lomba</span>
              <span className="text-gray-900 font-bold">12</span>
            </div>
          </div>
        </div>

        {/* Area Scrollable List Detail Atlet */}
        <div className="flex flex-col gap-y-4 max-h-[280px] overflow-y-auto pr-1">
          {detailAtlet.map((atlet, idx) => (
            <div key={idx} className="bg-[#E6F3F3]/40 border border-[#E6F3F3]/70 rounded-2xl p-4 flex flex-col gap-y-3">
              {/* Judul Nama & Kategori */}
              <h4 className="text-xs font-bold text-gray-800">
                {atlet.nama} <span className="text-gray-400 font-medium">— {atlet.gender}</span>
              </h4>

              {/* List Nomor Lomba & Seed Time */}
              <div className="flex flex-col gap-y-2 text-[11px] font-semibold text-gray-700">
                {atlet.lomba.map((l, lIdx) => (
                  <div key={lIdx} className="flex justify-between items-center">
                    <span className="text-gray-900">{l.namaLomba}</span>
                    <div className="flex items-center gap-x-2">
                      <span className="text-gray-500 tabular-nums">{l.seedTime}</span>
                      <button className="text-gray-800 hover:text-[#198182] cursor-pointer text-sm">
                        <Icon icon="material-symbols:edit-outline-rounded" />
                      </button>
                      <button className="text-gray-800 hover:text-red-500 cursor-pointer text-sm">
                        <Icon icon="mdi:cancel-bold" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Garis Pembatas Tipis Internal */}
              <div className="border-t border-gray-200/50 my-0.5" />

              {/* Subtotal Biaya Per Atlet */}
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-gray-500 font-medium">Pembayaran</span>
                <span className="text-gray-900">{atlet.subTotal}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Footer Total Akumulasi Biaya */}
        <div className="border-t border-gray-100 pt-4 mt-1 flex justify-between items-center">
          <span className="text-sm font-semibold text-gray-800">Total Pembayaran</span>
          <span className="text-lg font-black text-gray-900 tracking-tight">Rp2.400.000</span>
        </div>

        {/* Tombol Konfirmasi Aksi Utama */}
        <div className="mt-2 flex justify-end">
          <button 
            onClick={onConfirmPay}
           className="bg-[#198182] hover:bg-[#124747] text-white font-bold text-xs px-6 py-3 rounded-xl transition-all active:scale-98 shadow-sm cursor-pointer">
            Bayar Pendaftaran
          </button>
        </div>

      </div>
    </div>
  )
}