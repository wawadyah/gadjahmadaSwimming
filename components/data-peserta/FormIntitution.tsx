'use client'
import React, { useState } from 'react'

interface FormInstitusionProps {
  onNext: (data: any) => void;
  defaultValues?: any;
}

export default function FormInstitusion({ onNext, defaultValues }: FormInstitusionProps) {
  const [institution_type, setInstitutionType] = useState<'SMA' | 'PT'>(defaultValues?.institution_type || 'SMA');
  const [formData, setFormData] = useState({
    name: defaultValues?.name || '',
    address: defaultValues?.address || '',
    city: defaultValues?.city || '',
    province: defaultValues?.province || '',
    postal_code: defaultValues?.postal_code || '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext({ institution_type, ...formData });
  };

  return (
    <form onSubmit={handleSubmit} className="w-full bg-white rounded-3xl p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
      <div className="flex justify-end mb-12">
        <div className="bg-[#E6F3F3] p-1 rounded-xl flex items-center">
          <button 
            type="button"
            onClick={() => setInstitutionType('SMA')}
            className={`px-6 py-2 rounded-lg text-xs font-bold transition-all ${institution_type === 'SMA' ? 'bg-[#198182] text-white' : 'text-[#198182]'}`}
          >
            SMA
          </button>
          <button 
            type="button"
            onClick={() => setInstitutionType('PT')}
            className={`px-6 py-2 rounded-lg text-xs font-bold transition-all ${institution_type === 'PT' ? 'bg-[#198182] text-white' : 'text-[#198182]'}`}
          >
            Perguruan Tinggi
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-12 gap-y-10">
        <div className="col-span-2 relative">
          <input required type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Institusi" className="w-full border-b-2 border-gray-100 py-3 focus:border-[#198182] focus:outline-none transition-colors placeholder:text-gray-300 font-medium text-sm" />
        </div>
        <div className="relative">
          <input required type="text" name="address" value={formData.address} onChange={handleChange} placeholder="Alamat" className="w-full border-b-2 border-gray-100 py-3 focus:border-[#198182] focus:outline-none transition-colors placeholder:text-gray-300 font-medium text-sm" />
        </div>
        <div className="relative">
          <input required type="text" name="city" value={formData.city} onChange={handleChange} placeholder="Kabupaten Kota" className="w-full border-b-2 border-gray-100 py-3 focus:border-[#198182] focus:outline-none transition-colors placeholder:text-gray-300 font-medium text-sm" />
        </div>
        <div className="relative">
          <input required type="text" name="province" value={formData.province} onChange={handleChange} placeholder="Propinsi" className="w-full border-b-2 border-gray-100 py-3 focus:border-[#198182] focus:outline-none transition-colors placeholder:text-gray-300 font-medium text-sm" />
        </div>
        <div className="relative">
          <input required type="text" name="postal_code" value={formData.postal_code} onChange={handleChange} placeholder="Kode Pos" className="w-full border-b-2 border-gray-100 py-3 focus:border-[#198182] focus:outline-none transition-colors placeholder:text-gray-300 font-medium text-sm" />
        </div>
      </div>

      <div className="flex justify-end mt-16">
        <button 
          type="submit"
          className="bg-[#198182] hover:bg-[#124747] text-white px-10 py-3 rounded-xl font-bold text-sm transition-all shadow-md active:scale-95"
        >
          Lanjutkan
        </button>
      </div>
    </form>
  )
}