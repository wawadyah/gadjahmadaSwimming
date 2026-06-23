'use client'
import React, { useState } from 'react'
import Sidebar from '@/components/Sidebar'
import { Icon } from '@iconify/react'
import { useRouter } from 'next/navigation'
import Stepper from '@/components/data-peserta/Stepper'
import FormInstitusion from '@/components/data-peserta/FormIntitution'
import FormDokumen from '@/components/data-peserta/FormDokumen'

export default function TambahAtletPage() {
  const router = useRouter();
  // State untuk melacak langkah form (default: 1 untuk Institusi)
  const [step, setStep] = useState<number>(1);

  return (
    <div className="flex min-h-screen w-full bg-[#F4F9F9]">

      <main className="flex-1 w-full min-h-screen px-12 py-10"> 
        
        <div className="mb-8">
          <div className="flex items-center gap-x-3 mb-2">
            <button 
              onClick={() => router.back()}
              className="text-[#198182] text-2xl font-black hover:-translate-x-1 transition-transform cursor-pointer pb-0.5"
              aria-label="Kembali"
            >
              <Icon icon="mdi:plus" className="text-lg" />
            </button>
            <h1 className="text-2xl font-black text-[#124747] tracking-tight">
              Tambah Atlet
            </h1>
          </div>
          <p className="text-xs font-medium text-gray-400 ml-6">
            Informasi lengkap mengenai data peserta terdaftar, nomor lomba, dan aktivitas pembayaran.
          </p>
        </div>

        {/* Area Alur Kerja Dan Form Konten */}
        <div className="w-full bg-transparent mt-4">
          {/* Mengirimkan state step saat ini ke dalam penanda stepper */}
          <Stepper currentStep={step} />
          
          {/* Render Form Berdasarkan Step */}
          <div className="w-full mt-4">
            {step === 1 ? (
              <FormInstitusion onNext={() => setStep(2)} />
            ) : (
              <FormDokumen onBack={() => setStep(1)} onSubmit={() => alert('Data berhasil disimpan!')} />
            )}
          </div>
        </div>

      </main>
    </div>
  )
}