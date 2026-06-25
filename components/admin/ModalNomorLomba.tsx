'use client'
import React, { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'

interface ModalNomorLombaProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'add' | 'edit';
  initialData?: {
    namaLomba: string;
    kategori: string;
    gender: string;
  } | null;
  // 💡 Tambahkan prop onSubmit agar data bisa disimpan atau diproses ke backend/parent
  onSubmit?: (data: { namaLomba: string; kategori: string; gender: string }) => void;
}

export default function ModalNomorLomba({ isOpen, onClose, mode, initialData, onSubmit }: ModalNomorLombaProps) {
  const [namaLomba, setNamaLomba] = useState('');
  const [kategori, setKategori] = useState('Individu'); // 💡 Diubah dari 'Semua Kategori' agar tidak default disabled
  const [gender, setGender] = useState('Putra');        // 💡 Diubah dari 'Semua Gender' agar tidak default disabled

  useEffect(() => {
    if (isOpen) {
      if (mode === 'edit' && initialData) {
        setNamaLomba(initialData.namaLomba);
        setKategori(initialData.kategori);
        setGender(initialData.gender);
      } else {
        setNamaLomba('');
        setKategori('Individu');
        setGender('Putra');
      }
    }
  }, [isOpen, mode, initialData]);

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (!namaLomba.trim()) {
      alert('Mohon isi nama nomor lomba terlebih dahulu!');
      return;
    }
    
    if (onSubmit) {
      onSubmit({ namaLomba, kategori, gender });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="bg-white w-full max-w-[400px] rounded-3xl p-7 shadow-2xl relative flex flex-col gap-y-4 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Modal */}
        <div className="flex items-center justify-between pb-2">
          <h3 className="text-sm font-bold text-[#124747]">
            {mode === 'add' ? 'Tambah Nomor Lomba' : 'Edit Nomor Lomba'}
          </h3>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-red-500 text-xl font-black p-1 cursor-pointer transition-colors"
          >
            <Icon icon="mdi:close" />
          </button>
        </div>

        {/* Form Inputs */}
        <div className="flex flex-col gap-y-4">
          
          {/* Input Nama Lomba */}
          <div className="flex flex-col gap-y-1.5">
            <label className="text-[11px] font-bold text-[#124747]">Nama Lomba</label>
            <input 
              type="text" 
              placeholder="Isikan nama nomor lomba disini!"
              value={namaLomba}
              onChange={(e) => setNamaLomba(e.target.value)}
              className="w-full bg-[#E6F3F3]/50 border border-[#D1F2DF] rounded-xl px-4 py-3 text-xs font-medium text-gray-700 focus:outline-none focus:border-[#198182] transition-colors" 
            />
          </div>

          {/* Select Kategori */}
          <div className="flex flex-col gap-y-1.5">
            <label className="text-[11px] font-bold text-[#124747]">Pilih Kategori</label>
            <div className="relative">
              <select 
                value={kategori}
                onChange={(e) => setKategori(e.target.value)}
                className="w-full bg-[#E6F3F3]/50 border border-[#D1F2DF] rounded-xl px-4 py-3 text-xs font-medium text-gray-700 focus:outline-none focus:border-[#198182] transition-colors appearance-none cursor-pointer"
              >
                <option value="Individu">Individu</option>
                <option value="Estafet">Estafet</option>
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#198182]">
                <Icon icon="mdi:chevron-down" className="text-lg" />
              </div>
            </div>
          </div>

          {/* Select Gender */}
          <div className="flex flex-col gap-y-1.5">
            <label className="text-[11px] font-bold text-[#124747]">Pilih Gender</label>
            <div className="relative">
              <select 
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full bg-[#E6F3F3]/50 border border-[#D1F2DF] rounded-xl px-4 py-3 text-xs font-medium text-gray-700 focus:outline-none focus:border-[#198182] transition-colors appearance-none cursor-pointer"
              >
                <option value="Putra">Putra</option>
                <option value="Putri">Putri</option>
                <option value="Campuran">Campuran</option>
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#198182]">
                <Icon icon="mdi:chevron-down" className="text-lg" />
              </div>
            </div>
          </div>

        </div>

        {/* Action Button */}
        <div className="flex justify-center mt-4">
          <button 
            onClick={handleSubmit}
            className="bg-[#198182] hover:bg-[#124747] text-white font-bold text-[11px] py-3 px-6 rounded-xl flex items-center justify-center gap-x-2 transition-all cursor-pointer shadow-sm w-full"
          >
            <Icon icon={mode === 'add' ? "mdi:plus" : "mdi:check"} className="text-base" /> 
            {mode === 'add' ? 'Tambah Nomor' : 'Simpan Perubahan Nomor'}
          </button>
        </div>

      </div>
    </div>
  )
}