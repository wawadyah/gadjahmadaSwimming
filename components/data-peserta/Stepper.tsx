'use client'
import React from 'react'
import { Icon } from '@iconify/react'

interface StepperProps {
  currentStep?: number;
}

export default function Stepper({ currentStep = 1 }: StepperProps) {
  return (
    <div className="w-full flex items-start mb-10 select-none gap-x-2">
      
      {/* Step 1: Institusi */}
      <div className="flex flex-1 items-start gap-x-3">
        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0 transition-colors duration-300 ${
          currentStep > 1 ? 'bg-[#2ECC71]' : currentStep === 1 ? 'bg-blue-600' : 'bg-slate-400'
        }`}>
          {currentStep > 1 ? <Icon icon="mdi:check" className="text-sm" /> : 1}
        </div>
        <div className="flex flex-col flex-1">
          <div className="flex items-center gap-x-3 w-full">
            <span className="text-xs font-bold text-gray-800 whitespace-nowrap">
              Institusi
            </span>
            <div className={`flex-1 h-[2px] transition-colors duration-300 ${
              currentStep > 1 ? 'bg-[#2ECC71]' : (currentStep === 1 ? 'bg-blue-400' : 'bg-gray-300')
            }`}></div>
          </div>
          <span className="text-[10px] text-gray-500 mt-1 max-w-[200px] leading-relaxed">
            Pastikan seluruh detail institusi sudah benar!
          </span>
        </div>
      </div>

      {/* Step 2: Data Diri & Dokumen */}
      <div className="flex flex-1 items-start gap-x-3">
        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0 transition-colors duration-300 ${
          currentStep > 2 ? 'bg-[#2ECC71]' : currentStep === 2 ? 'bg-blue-600' : 'bg-slate-400'
        }`}>
          {currentStep > 2 ? <Icon icon="mdi:check" className="text-sm" /> : 2}
        </div>
        <div className="flex flex-col flex-1">
          <div className="flex items-center gap-x-3 w-full">
            <span className="text-xs font-bold text-gray-800 whitespace-nowrap">
              Data Diri & Dokumen
            </span>
            <div className={`flex-1 h-[2px] transition-colors duration-300 ${
              currentStep > 2 ? 'bg-[#2ECC71]' : (currentStep === 2 ? 'bg-blue-400' : 'bg-gray-300')
            }`}></div>
          </div>
          <span className="text-[10px] text-gray-500 mt-1 max-w-[220px] leading-relaxed">
            Unggah data diri anda dalam jumlah banyak dengan menambahkan melalui tombol!
          </span>
        </div>
      </div>

    </div>
  )
}
