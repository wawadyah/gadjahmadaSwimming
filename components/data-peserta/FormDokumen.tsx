'use client'
import React, { useState, useRef } from 'react'
import { Icon } from '@iconify/react'

interface AthleteData {
  id: number;
  gender: 'Laki-laki' | 'Perempuan';
}

interface FormDokumenProps {
  onBack?: () => void;
  onSubmit?: () => void;
}

export default function FormDokumen({ onBack, onSubmit }: FormDokumenProps) {
  const [athletes, setAthletes] = useState<AthleteData[]>([{ id: 1, gender: 'Laki-laki' }]);
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleAddAthlete = () => {
    const newAthlete: AthleteData = {
      id: athletes.length + 1,
      gender: 'Laki-laki'
    };
    setAthletes([...athletes, newAthlete]);
    // Scroll to new athlete after a short delay to allow render
    setTimeout(() => {
      scrollToIndex(athletes.length);
    }, 100);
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

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const container = scrollRef.current;
    // Calculate active index based on scroll position
    const scrollLeft = container.scrollLeft;
    const cardWidthWithGap = 667 + 32; // w-[667px] + gap-x-8 (32px)
    const newIndex = Math.round(scrollLeft / cardWidthWithGap);
    if (newIndex !== activeIndex && newIndex >= 0 && newIndex < athletes.length) {
      setActiveIndex(newIndex);
    }
  };

  return (
    <div className="w-full relative group">
      {/* Navigation Arrows */}
      {activeIndex > 0 && (
        <button 
          onClick={() => scrollToIndex(activeIndex - 1)}
          className="absolute left-[calc(50%-333px-70px)] top-1/2 -translate-y-1/2 w-12 h-12 bg-[#198182] text-white rounded-full flex items-center justify-center shadow-lg hover:bg-[#124747] transition-all z-20"
        >
          <Icon icon="mdi:chevron-left" className="text-3xl" />
        </button>
      )}
      
      {activeIndex < athletes.length - 1 && (
        <button 
          onClick={() => scrollToIndex(activeIndex + 1)}
          className="absolute right-[calc(50%-333px-70px)] top-1/2 -translate-y-1/2 w-12 h-12 bg-[#198182] text-white rounded-full flex items-center justify-center shadow-lg hover:bg-[#124747] transition-all z-20"
        >
          <Icon icon="mdi:chevron-right" className="text-3xl" />
        </button>
      )}

      {/* Carousel Container */}
      <div 
        ref={scrollRef}
        onScroll={handleScroll}
        className="w-full flex overflow-x-auto snap-x snap-mandatory gap-x-8 pb-10 hide-scrollbar px-[calc(50%-333.5px)] scroll-smooth"
      >
        {athletes.map((athlete, index) => (
          <div key={athlete.id} className="w-[667px] shrink-0 snap-center bg-white rounded-3xl p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 flex flex-col relative h-[600px] transition-opacity duration-300">
            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-y-auto pr-4 pb-20 custom-scrollbar">
              <h2 className="text-[#124747] font-bold text-lg mb-8">Data Atlet {athlete.id}</h2>

              {/* Inputs */}
              <div className="flex flex-col gap-y-6 mb-10">
                <input 
                  type="text" 
                  placeholder="Nama Lengkap" 
                  className="w-full border-b-2 border-gray-100 py-3 focus:border-[#198182] focus:outline-none transition-colors placeholder:text-gray-400 font-medium text-sm" 
                />
                <input 
                  type="text" 
                  placeholder="Umur" 
                  className="w-full border-b-2 border-gray-100 py-3 focus:border-[#198182] focus:outline-none transition-colors placeholder:text-gray-400 font-medium text-sm" 
                />
              </div>

              {/* Gender Toggle */}
              <div className="flex bg-[#124747] rounded-xl overflow-hidden mb-10 w-full p-1.5 shadow-inner">
                <button 
                  onClick={() => {
                    const newAthletes = [...athletes];
                    newAthletes[index].gender = 'Laki-laki';
                    setAthletes(newAthletes);
                  }}
                  className={`flex-1 py-3.5 text-sm font-bold rounded-lg transition-all duration-300 ${
                    athlete.gender === 'Laki-laki' ? 'bg-[#198182] text-white shadow-sm' : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  Laki-laki
                </button>
                <button 
                  onClick={() => {
                    const newAthletes = [...athletes];
                    newAthletes[index].gender = 'Perempuan';
                    setAthletes(newAthletes);
                  }}
                  className={`flex-1 py-3.5 text-sm font-bold rounded-lg transition-all duration-300 ${
                    athlete.gender === 'Perempuan' ? 'bg-[#198182] text-white shadow-sm' : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  Perempuan
                </button>
              </div>

              {/* Unggah Dokumen 1 */}
              <div className="mb-8">
                <h3 className="text-[#124747] font-bold text-sm mb-1">Unggah Dokumen</h3>
                <p className="text-xs font-bold text-gray-700 mb-3">
                  Surat Keterangan Mahasiswa/Siswa Aktif (format PDF dengan maksimal ukuran 15MB)
                </p>
                <div className="border-2 border-dashed border-gray-200 rounded-2xl p-10 flex flex-col items-center justify-center cursor-pointer bg-gray-50/50 hover:bg-gray-100/80 transition-colors group">
                   <Icon icon="mdi:tray-arrow-up" className="text-gray-400 text-3xl mb-3 group-hover:text-[#198182] transition-colors" />
                   <span className="text-xs font-medium text-gray-400 group-hover:text-gray-600">Upload Additional file</span>
                </div>
                <p className="text-[10px] text-gray-400 mt-2">Attach file. File size of your documents should not exceed 10MB</p>
              </div>

              {/* Unggah Dokumen 2 */}
              <div className="mb-6">
                <p className="text-xs font-bold text-gray-700 mb-3">
                  Surat Akta Kelahiran (format PDF dengan maksimal ukuran 15MB)
                </p>
                <div className="border-2 border-dashed border-gray-200 rounded-2xl p-10 flex flex-col items-center justify-center cursor-pointer bg-gray-50/50 hover:bg-gray-100/80 transition-colors group">
                   <Icon icon="mdi:tray-arrow-up" className="text-gray-400 text-3xl mb-3 group-hover:text-[#198182] transition-colors" />
                   <span className="text-xs font-medium text-gray-400 group-hover:text-gray-600">Upload Additional file</span>
                </div>
                <p className="text-[10px] text-gray-400 mt-2">Attach file. File size of your documents should not exceed 10MB</p>
              </div>
              
              {/* Padding ekstra di bawah agar tidak tertutup tombol sticky */}
              <div className="h-10"></div>
            </div>

            {/* Sticky Bottom Actions */}
            <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-white via-white to-transparent pt-8 pb-2 flex items-center justify-start gap-x-6 z-10 px-10">
              <button 
                onClick={handleAddAthlete}
                className="bg-[#198182] text-white flex items-center justify-center gap-x-2 px-8 py-3.5 rounded-xl text-sm font-bold shadow-lg hover:bg-[#124747] transition-all active:scale-95"
              >
                <Icon icon="mdi:plus" className="text-xl" /> Tambah Daftar Atlet
              </button>
              <button 
                onClick={onSubmit}
                className="bg-white border-2 border-gray-100 text-[#198182] flex items-center justify-center gap-x-2 px-8 py-3.5 rounded-xl text-sm font-bold shadow-[0_4px_20px_rgb(0,0,0,0.06)] hover:bg-gray-50 hover:border-gray-200 transition-all active:scale-95"
              >
                <Icon icon="mdi:content-save-outline" className="text-xl" /> Simpan Daftar Atlet
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Custom Styles */}
      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1; 
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #d1d5db; 
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #9ca3af; 
        }
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}} />
    </div>
  )
}
