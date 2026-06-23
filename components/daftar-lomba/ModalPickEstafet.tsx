'use client'
import React, { useState } from 'react'
import { Icon } from '@iconify/react'

interface ModalPickEstafetProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: () => void;
}

export default function ModalPickEstafet({ isOpen, onClose, onSubmit }: ModalPickEstafetProps) {
  const [competitions, setCompetitions] = useState<number[]>([1]);
  // State for toggling the custom dropdown.
  const [openDropdowns, setOpenDropdowns] = useState<Record<number, boolean>>({ 1: true });

  if (!isOpen) return null;

  const handleAddCompetition = () => {
    setCompetitions([...competitions, competitions.length + 1]);
  };

  const toggleDropdown = (compNum: number) => {
    setOpenDropdowns(prev => ({ ...prev, [compNum]: !prev[compNum] }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="bg-white w-full max-w-[540px] flex flex-col rounded-3xl p-7 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Modal & Tombol Close */}
        <div className="flex items-center justify-between mb-5 shrink-0">
          <h3 className="text-base font-bold text-[#124747]">Pilih Nomor Lomba Estafet</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-lg font-bold p-1 cursor-pointer transition-colors">✕</button>
        </div>

        {/* Scrollable Horizontal Content Container */}
        <div className="flex gap-x-4 overflow-x-auto pb-4 snap-x snap-mandatory custom-scrollbar-horizontal items-start min-h-[300px]">
          {competitions.map((compNum) => (
            <div key={compNum} className="w-[280px] flex-shrink-0 bg-[#E6F3F3]/40 border border-[#E6F3F3] rounded-2xl p-4 flex flex-col gap-y-3 snap-center">
              <h4 className="text-[13px] font-bold text-[#124747] text-center mb-1">
                Nomor Lomba Estafet Ke-{compNum} <span className="text-red-500">*</span>
              </h4>
              
              {/* Dropdown Pilihan Lomba */}
              <div className="relative">
                <select className="w-full bg-white border border-gray-100 rounded-xl px-4 py-3 text-[11px] font-bold text-gray-700 focus:outline-none focus:border-[#198182] transition-colors shadow-2xs appearance-none cursor-pointer">
                  <option value="200m">200m Gaya Campuran</option>
                  <option value="400m">400m Gaya Bebas</option>
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                  <Icon icon="mdi:chevron-down" />
                </div>
              </div>

              {/* Custom Dropdown Daftar Atlet */}
              <div className="flex flex-col">
                <button 
                  onClick={() => toggleDropdown(compNum)}
                  className={`w-full bg-white border border-[#198182] px-4 py-3 text-[11px] font-bold text-gray-700 flex justify-between items-center shadow-2xs cursor-pointer ${openDropdowns[compNum] ? 'rounded-t-xl border-b-0' : 'rounded-xl'}`}
                >
                  Daftar Atlet <Icon icon={openDropdowns[compNum] ? "mdi:chevron-up" : "mdi:chevron-down"} className="text-[#198182] text-lg" />
                </button>

                {openDropdowns[compNum] && (
                  <div className="w-full bg-white border border-gray-100 rounded-b-xl shadow-sm flex flex-col p-2 gap-y-1">
                    <span className="text-[9px] font-medium text-gray-400 px-2 py-1">Daftar Atlet</span>
                    
                    <label className="flex items-center gap-x-3 px-2 py-1.5 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <input type="checkbox" className="w-3.5 h-3.5 rounded border-gray-300 text-[#198182] focus:ring-[#198182]" />
                      <span className="text-[11px] font-medium text-gray-700">Budi Santoso</span>
                    </label>
                    <label className="flex items-center gap-x-3 px-2 py-1.5 hover:bg-gray-50 rounded-lg cursor-pointer bg-[#F4F9F9]">
                      <input type="checkbox" defaultChecked className="w-3.5 h-3.5 rounded border-gray-300 text-[#198182] focus:ring-[#198182]" />
                      <span className="text-[11px] font-bold text-[#198182]">Jaka Kuning</span>
                    </label>
                    <label className="flex items-center gap-x-3 px-2 py-1.5 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <input type="checkbox" className="w-3.5 h-3.5 rounded border-gray-300 text-[#198182] focus:ring-[#198182]" />
                      <span className="text-[11px] font-medium text-gray-700">Salman Agus</span>
                    </label>
                    <label className="flex items-center gap-x-3 px-2 py-1.5 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <input type="checkbox" className="w-3.5 h-3.5 rounded border-gray-300 text-[#198182] focus:ring-[#198182]" />
                      <span className="text-[11px] font-medium text-gray-700">Rasya Anugerah</span>
                    </label>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Tombol Aksi Bawah */}
        <div className="flex items-center gap-x-3 mt-4 shrink-0">
          <button 
            onClick={handleAddCompetition}
            className="flex-1 border border-[#198182] text-[#198182] font-bold text-xs py-3.5 rounded-xl flex items-center justify-center gap-x-2 transition-all active:scale-98 cursor-pointer bg-white hover:bg-[#E6F3F3]/30"
          >
            <span className="text-sm font-black">+</span> Tambah Nomor
          </button>
          
          <button 
            onClick={onSubmit || onClose}
            className="flex-1 bg-[#198182] hover:bg-[#124747] text-white font-bold text-xs py-3.5 rounded-xl flex items-center justify-center gap-x-2 transition-all active:scale-98 shadow-sm cursor-pointer"
          >
            📄 Daftarkan Nomor
          </button>
        </div>

      </div>
      
      {/* Scrollbar styling */}
      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar-horizontal::-webkit-scrollbar {
          height: 6px;
        }
        .custom-scrollbar-horizontal::-webkit-scrollbar-track {
          background: #f1f1f1; 
          border-radius: 10px;
        }
        .custom-scrollbar-horizontal::-webkit-scrollbar-thumb {
          background: #d1d5db; 
          border-radius: 10px;
        }
        .custom-scrollbar-horizontal::-webkit-scrollbar-thumb:hover {
          background: #9ca3af; 
        }
      `}} />
    </div>
  )
}
