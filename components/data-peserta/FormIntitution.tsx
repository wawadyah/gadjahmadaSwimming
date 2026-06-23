'use client'
import React, { useState } from 'react'

interface FormInstitusionProps {
  onNext: () => void;
}

export default function FormInstitusion({ onNext }: FormInstitusionProps) {
    const [category, setCategory] = useState<'SMA' | 'PT'>('SMA');

    const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    onNext();
  };

  return (
    <div className="w-full bg-white rounded-3xl p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
      <div className="flex justify-end mb-12">
        <div className="bg-[#E6F3F3] p-1 rounded-xl flex items-center">
          <button 
            onClick={() => setCategory('SMA')}
            className={`px-6 py-2 rounded-lg text-xs font-bold transition-all ${category === 'SMA' ? 'bg-[#198182] text-white' : 'text-[#198182]'}`}
          >
            SMA
          </button>
          <button 
            onClick={() => setCategory('PT')}
            className={`px-6 py-2 rounded-lg text-xs font-bold transition-all ${category === 'PT' ? 'bg-[#198182] text-white' : 'text-[#198182]'}`}
          >
            Perguruan Tinggi
          </button>
        </div>
      </div>

      {/* Input Fields Grid */}
      <div className="grid grid-cols-2 gap-x-12 gap-y-10">
        {/* Institusi - Full Width */}
        <div className="col-span-2 relative">
          <input type="text" placeholder="Institusi" className="w-full border-b-2 border-gray-100 py-3 focus:border-[#198182] focus:outline-none transition-colors placeholder:text-gray-300 font-medium text-sm" />
        </div>

        {/* Baris 2 */}
        <div className="relative">
          <input type="text" placeholder="Alamat" className="w-full border-b-2 border-gray-100 py-3 focus:border-[#198182] focus:outline-none transition-colors placeholder:text-gray-300 font-medium text-sm" />
        </div>
        <div className="relative">
          <input type="text" placeholder="Kabupaten Kota" className="w-full border-b-2 border-gray-100 py-3 focus:border-[#198182] focus:outline-none transition-colors placeholder:text-gray-300 font-medium text-sm" />
        </div>

        {/* Baris 3 */}
        <div className="relative">
          <input type="text" placeholder="Propinsi" className="w-full border-b-2 border-gray-100 py-3 focus:border-[#198182] focus:outline-none transition-colors placeholder:text-gray-300 font-medium text-sm" />
        </div>
        <div className="relative">
          <input type="text" placeholder="Kode Pos" className="w-full border-b-2 border-gray-100 py-3 focus:border-[#198182] focus:outline-none transition-colors placeholder:text-gray-300 font-medium text-sm" />
        </div>
      </div>

      {/* Tombol Lanjutkan */}
      <div className="flex justify-end mt-16">
        <button 
          onClick={handleSubmit}
          className="bg-[#198182] hover:bg-[#124747] text-white px-10 py-3 rounded-xl font-bold text-sm transition-all shadow-md active:scale-95"
        >
          Lanjutkan
        </button>
      </div>
    </div>
  )
}
