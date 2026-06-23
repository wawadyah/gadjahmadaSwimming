'use client'
import React, { useState } from 'react'
import { Icon } from '@iconify/react'
import { useRouter } from 'next/navigation'
import Stepper from '@/components/data-peserta/Stepper'
import FormInstitusion from '@/components/data-peserta/FormIntitution'
import FormDokumen from '@/components/data-peserta/FormDokumen'

export default function TambahAtletPage() {
  const router = useRouter();
  const [step, setStep] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);

  // 1. State global untuk menggabungkan seluruh data form
  const [institutionData, setInstitutionData] = useState<any>(null);

  // Fungsi menyimpan data Step 1 & pindah ke Step 2
  const handleNextStep = (data: any) => {
    setInstitutionData(data);
    setStep(2);
  };

  // Fungsi mengirim seluruh data gabungan ke backend Route API Next.js
  const handleSubmitAll = async (athletesData: any[]) => {
    setLoading(true);
    try {
      const payload = {
        institution: institutionData,
        athletes: athletesData
      };

      const res = await fetch('/api/atlet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      const result = await res.json();

      if (!res.ok) throw new Error(result.error || 'Gagal menyimpan data');

      alert('Seluruh data atlet & institusi berhasil disimpan ke server!');
      router.push('/dashboard');
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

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
              <Icon icon="mdi:chevron-left" className="text-2xl" />
            </button>
            <h1 className="text-2xl font-black text-[#124747] tracking-tight">
              Tambah Atlet
            </h1>
          </div>
          <p className="text-xs font-medium text-gray-400 ml-6">
            Informasi lengkap mengenai data peserta terdaftar, nomor lomba, dan aktivitas pembayaran.
          </p>
        </div>

        <div className="w-full bg-transparent mt-4">
          <Stepper currentStep={step} />
          
          <div className="w-full mt-4">
            {step === 1 ? (
              <FormInstitusion onNext={handleNextStep} defaultValues={institutionData} />
            ) : (
              <FormDokumen 
                onBack={() => setStep(1)} 
                onSubmit={handleSubmitAll} 
                isLoading={loading}
              />
            )}
          </div>
        </div>

      </main>
    </div>
  )
}