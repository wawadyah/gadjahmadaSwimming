'use client'
import React, { useState, useRef } from 'react'
import { Icon } from '@iconify/react'

interface AthleteData {
  id: number;
  fullName: string;
  age: string;
  gender: 'Laki-laki' | 'Perempuan';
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

  return (
    <div className="w-full relative group">
      {/* Navigation Arrows */}
      {activeIndex > 0 && (
        <button type="button" onClick={() => scrollToIndex(activeIndex - 1)} className="absolute left-[calc(50%-333px-70px)] top-1/2 -translate-y-1/2 w-12 h-12 bg-[#198182] text-white rounded-full flex items-center justify-center shadow-lg hover:bg-[#124747] z-20"><Icon icon="mdi:chevron-left" className="text-3xl" /></button>
      )}
      {activeIndex < athletes.length - 1 && (
        <button type="button" onClick={() => scrollToIndex(activeIndex + 1)} className="absolute right-[calc(50%-333px-70px)] top-1/2 -translate-y-1/2 w-12 h-12 bg-[#198182] text-white rounded-full flex items-center justify-center shadow-lg hover:bg-[#124747] z-20"><Icon icon="mdi:chevron-right" className="text-3xl" /></button>
      )}

      {/* Carousel */}
      <div ref={scrollRef} className="w-full flex overflow-x-auto snap-x snap-mandatory gap-x-8 pb-10 hide-scrollbar px-[calc(50%-333.5px)] scroll-smooth">
        {athletes.map((athlete, index) => (
          <div key={athlete.id} className="w-[667px] shrink-0 snap-center bg-white rounded-3xl p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 flex flex-col relative h-[600px]">
            <div className="flex-1 overflow-y-auto pr-4 pb-20 custom-scrollbar">
              <h2 className="text-[#124747] font-bold text-lg mb-8">Data Atlet {athlete.id}</h2>

              <div className="flex flex-col gap-y-6 mb-10">
                <input required type="text" placeholder="Nama Lengkap" value={athlete.fullName} onChange={(e) => handleInputChange(index, 'fullName', e.target.value)} className="w-full border-b-2 border-gray-100 py-3 focus:border-[#198182] focus:outline-none placeholder:text-gray-400 font-medium text-sm" />
                <input required type="number" placeholder="Umur" value={athlete.age} onChange={(e) => handleInputChange(index, 'age', e.target.value)} className="w-full border-b-2 border-gray-100 py-3 focus:border-[#198182] focus:outline-none placeholder:text-gray-400 font-medium text-sm" />
              </div>

              {/* Gender */}
              <div className="flex bg-[#124747] rounded-xl overflow-hidden mb-10 w-full p-1.5 shadow-inner">
                <button type="button" onClick={() => handleInputChange(index, 'gender', 'Laki-laki')} className={`flex-1 py-3.5 text-sm font-bold rounded-lg transition-all ${athlete.gender === 'Laki-laki' ? 'bg-[#198182] text-white shadow-sm' : 'text-gray-400'}`}>Laki-laki</button>
                <button type="button" onClick={() => handleInputChange(index, 'gender', 'Perempuan')} className={`flex-1 py-3.5 text-sm font-bold rounded-lg transition-all ${athlete.gender === 'Perempuan' ? 'bg-[#198182] text-white shadow-sm' : 'text-gray-400'}`}>Perempuan</button>
              </div>

              {/* Dokumen 1 */}
              <div className="mb-8">
                <h3 className="text-[#124747] font-bold text-sm mb-1">Unggah Dokumen</h3>
                <p className="text-xs font-bold text-gray-700 mb-3">Surat Keterangan Mahasiswa/Siswa Aktif</p>
                <div className="border-2 border-dashed border-gray-200 rounded-2xl p-10 flex flex-col items-center justify-center bg-gray-50/50 hover:bg-gray-100/80 transition-colors"><Icon icon="mdi:tray-arrow-up" className="text-gray-400 text-3xl mb-3" /><span className="text-xs font-medium text-gray-400">Upload File</span></div>
              </div>
            </div>

            {/* Actions */}
            <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-white via-white to-transparent pt-8 pb-2 flex items-center justify-start gap-x-6 z-10 px-10">
              <button type="button" onClick={handleAddAthlete} className="bg-[#198182] text-white flex items-center gap-x-2 px-8 py-3.5 rounded-xl text-sm font-bold hover:bg-[#124747]"><Icon icon="mdi:plus" className="text-xl" /> Tambah Daftar Atlet</button>
              <button type="button" disabled={isLoading} onClick={() => onSubmit(athletes)} className="bg-white border-2 border-gray-100 text-[#198182] flex items-center gap-x-2 px-8 py-3.5 rounded-xl text-sm font-bold hover:bg-gray-50 shadow-sm disabled:opacity-50">
                <Icon icon="mdi:content-save-outline" className="text-xl" /> {isLoading ? 'Menyimpan...' : 'Simpan Daftar Atlet'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}