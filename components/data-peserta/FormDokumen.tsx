'use client'
import React, { useState, useRef } from 'react'
import { Icon } from '@iconify/react'

export interface AthleteData {
  id: number;
  fullName: string;
  age: string;
  gender: 'Laki-laki' | 'Perempuan';
  file?: File;
}

interface FormDokumenProps {
  onBack?: () => void;
  onSubmit: (athletes: AthleteData[]) => void;
  isLoading?: boolean;
}

export default function FormDokumen({ onBack, onSubmit, isLoading }: FormDokumenProps) {
  const [athletes, setAthletes] = useState<AthleteData[]>([
    { id: 1, fullName: '', age: '', gender: 'Laki-laki' }
  ]);
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleInputChange = (index: number, field: keyof AthleteData, value: string) => {
    const updated = [...athletes];
    updated[index] = { ...updated[index], [field]: value };
    setAthletes(updated);
  };

  const handleAddAthlete = () => {
    const newAthlete: AthleteData = {
      id: athletes.length + 1,
      fullName: '',
      age: '',
      gender: 'Laki-laki'
    };
    setAthletes([...athletes, newAthlete]);
    setTimeout(() => { scrollToIndex(athletes.length); }, 100);
  };

  const scrollToIndex = (index: number) => {
    if (!scrollRef.current) return;
    const container = scrollRef.current;
    const child = container.children[index] as HTMLElement;
    if (child) {
      child.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      setActiveIndex(index);
    }
  };

  // Validasi sebelum seluruh data dilempar ke server
  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Cek apakah ada field nama atau umur yang masih kosong di list
    const hasEmptyField = athletes.some(ath => !ath.fullName.trim() || !ath.age);
    if (hasEmptyField) {
      alert("Harap lengkapi semua data nama dan umur atlet di setiap kartu terlebih dahulu!");
      return;
    }

    onSubmit(athletes);
  };

  return (
    <form onSubmit={handleFinalSubmit} className="w-full relative min-h-[620px] flex flex-col justify-between">
      <div className="w-full relative group flex-1">
        
        {/* Navigation Arrows */}
        {activeIndex > 0 && (
          <button 
            type="button" 
            onClick={() => scrollToIndex(activeIndex - 1)} 
            className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#198182] text-white rounded-full flex items-center justify-center shadow-md hover:bg-[#124747] z-20 cursor-pointer"
          >
            <Icon icon="mdi:chevron-left" className="text-2xl" />
          </button>
        )}
        {activeIndex < athletes.length - 1 && (
          <button 
            type="button" 
            onClick={() => scrollToIndex(activeIndex + 1)} 
            className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#198182] text-white rounded-full flex items-center justify-center shadow-md hover:bg-[#124747] z-20 cursor-pointer"
          >
            <Icon icon="mdi:chevron-right" className="text-2xl" />
          </button>
        )}

        {/* Carousel Container */}
        <div 
          ref={scrollRef} 
          className="w-full flex overflow-x-auto snap-x snap-mandatory gap-x-6 pb-6 hide-scrollbar scroll-smooth"
        >
          {athletes.map((athlete, index) => (
            <div 
              key={athlete.id} 
              className="w-full max-w-[600px] mx-auto shrink-0 snap-center bg-gray-50/50 rounded-2xl p-6 border border-gray-100 flex flex-col h-[460px] justify-between"
            >
              <div className="overflow-y-auto pr-1">
                <h2 className="text-[#124747] font-black text-base mb-4">
                  Data Atlet #{athlete.id}
                </h2>

                <div className="flex flex-col gap-y-4 mb-6">
                  <div className="relative border-b border-gray-200 focus-within:border-[#198182] transition-colors py-1">
                    <label className="block text-[10px] font-medium text-gray-400 mb-0.5">Nama Lengkap</label>
                    <input 
                      required 
                      type="text" 
                      placeholder="Masukkan nama lengkap atlet..." 
                      value={athlete.fullName} 
                      onChange={(e) => handleInputChange(index, 'fullName', e.target.value)} 
                      className="w-full bg-transparent text-xs font-semibold text-gray-800 outline-hidden placeholder:text-gray-300 placeholder:font-normal" 
                    />
                  </div>

                  <div className="relative border-b border-gray-200 focus-within:border-[#198182] transition-colors py-1">
                    <label className="block text-[10px] font-medium text-gray-400 mb-0.5">Umur</label>
                    <input 
                      required 
                      type="number" 
                      placeholder="Masukkan umur..." 
                      value={athlete.age} 
                      onChange={(e) => handleInputChange(index, 'age', e.target.value)} 
                      className="w-full bg-transparent text-xs font-semibold text-gray-800 outline-hidden placeholder:text-gray-300 placeholder:font-normal" 
                    />
                  </div>
                </div>

                {/* Gender Toggle */}
                <div className="flex bg-[#124747] rounded-xl p-1 mb-6 max-w-xs shadow-inner">
                  <button 
                    type="button" 
                    onClick={() => handleInputChange(index, 'gender', 'Laki-laki')} 
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${athlete.gender === 'Laki-laki' ? 'bg-[#198182] text-white shadow-xs' : 'text-gray-400'}`}
                  >
                    Laki-laki
                  </button>
                  <button 
                    type="button" 
                    onClick={() => handleInputChange(index, 'gender', 'Perempuan')} 
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${athlete.gender === 'Perempuan' ? 'bg-[#198182] text-white shadow-xs' : 'text-gray-400'}`}
                  >
                    Perempuan
                  </button>
                </div>

                {/* Upload Section */}
                <div>
                  <h3 className="text-[#124747] font-bold text-xs mb-1">Unggah Dokumen Berkas</h3>
                  <p className="text-[10px] font-medium text-gray-400 mb-2">Surat Keterangan Mahasiswa/Siswa Aktif</p>
                  <label className="border-2 border-dashed border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center bg-white hover:bg-gray-50 transition-colors cursor-pointer relative overflow-hidden">
                    <input 
                      type="file" 
                      accept=".pdf,.jpg,.jpeg,.png" 
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleInputChange(index, 'file', file as any);
                      }}
                    />
                    <Icon icon="mdi:tray-arrow-up" className="text-gray-300 text-2xl mb-1" />
                    <span className="text-[10px] font-bold text-[#198182]">
                      {athlete.file ? athlete.file.name : 'Upload File'}
                    </span>
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Global Actions: Berada di luar carousel di sisi terbawah kontainer */}
      <div className="w-full border-t border-gray-100 pt-4 mt-2 flex items-center justify-between">
        <button 
          type="button" 
          onClick={onBack}
          className="text-gray-400 hover:text-gray-600 text-xs font-bold px-4 py-2 transition-colors cursor-pointer"
        >
          Kembali ke Step 1
        </button>

        <div className="flex items-center gap-x-4">
          <button 
            type="button" 
            onClick={handleAddAthlete} 
            className="bg-transparent border border-[#198182] text-[#198182] hover:bg-[#F4F9F9] flex items-center gap-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            <Icon icon="mdi:plus" className="text-base" /> Tambah Kartu Atlet
          </button>
          
          <button 
            type="submit" 
            disabled={isLoading} 
            className="bg-[#198182] hover:bg-[#124747] text-white flex items-center gap-x-1.5 px-5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs disabled:opacity-50 cursor-pointer"
          >
            <Icon icon="mdi:content-save-outline" className="text-base" /> 
            {isLoading ? 'Sedang Memproses...' : 'Simpan Seluruh Atlet'}
          </button>
        </div>
      </div>
    </form>
  )
}