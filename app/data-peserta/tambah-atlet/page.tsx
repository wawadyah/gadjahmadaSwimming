'use client'
import React, { useState } from 'react'
import { Icon } from '@iconify/react'
import { useRouter } from 'next/navigation'
import Stepper from '@/components/data-peserta/Stepper'
import FormInstitusion from '@/components/data-peserta/FormIntitution'
import FormDokumen from '@/components/data-peserta/FormDokumen'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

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

  const handleSubmitAll = async (athletesData: any[]) => {
  setLoading(true);
  try {
    // 1. Transformasi & Normalisasi data Institusi agar cocok dengan skema Prisma
    const formattedInstitution = {
      name: institutionData.name,
      address: institutionData.address,
      city: institutionData.city,
      province: institutionData.province,
      postal_code: institutionData.postalCode, // Mengubah camelCase dari UI
      institution_type: institutionData.category, // Mengubah 'category' menjadi 'institution_type'
    };

    // 2. Transformasi array data atlet agar pas dengan kolom database Anda
    const formattedAthletes = athletesData.map((athlete) => {
      // Kalkulasi birth_date berdasarkan field 'age' yang dikirim frontend
      const currentYear = new Date().getFullYear();
      const birthYear = currentYear - parseInt(athlete.age || '16');
      const birthDateObj = new Date(`${birthYear}-01-01`); // Set default tanggal lahir 1 Januari

      return {
        full_name: athlete.fullName, // Mengubah camelCase ke snake_case database
        gender: athlete.gender === 'Perempuan' ? 'FEMALE' : 'MALE', // Sinkronisasi ENUM
        birth_date: birthDateObj.toISOString(), // Wajib ISO String untuk @db.Date
        student_id: athlete.student_id || `NISN-${Math.floor(10000000 + Math.random() * 90000000)}`, // Fallback jika student_id kosong
      };
    });

    // 3. Bungkus menjadi satu payload final
    const payload = {
      institution: formattedInstitution,
      athletes: formattedAthletes
    };

    console.log("Payload Final Siap Dikirim via fetchWithAuth:", payload);

    // 4. Kirim menggunakan fetchWithAuth kustom Anda
    // Catatan: Biasanya fetchWithAuth sudah otomatis menambahkan headers 'Content-Type' 
    // dan token Bearer di bawah layar, jadi Anda tinggal mengirimkan method dan body.
    const res = await fetchWithAuth('/api/athletes', { 
      method: 'POST',
      body: JSON.stringify(payload),
    });

    // Jika fetchWithAuth Anda tidak otomatis melempar error saat response !ok, 
    // kita handle secara manual di sini:
    if (!res.ok) {
      const result = await res.json();
      throw new Error(result.message || 'Gagal menyimpan data');
    }

    alert('Seluruh data atlet & institusi berhasil disimpan ke server!');
    router.push('/dashboard');
  } catch (error: any) {
    alert(`Error Pengiriman: ${error.message}`);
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