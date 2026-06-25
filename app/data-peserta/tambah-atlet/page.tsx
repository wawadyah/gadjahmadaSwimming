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

  
  const uploadFileToSupabase = async (file: File): Promise<string | null> => {
    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetchWithAuth('/api/upload', {
        method: 'POST',
        body: formData, // Mengirim objek FormData utuh (Jangan di-JSON.stringify)
      })

      if (!res.ok) return null
      const result = await res.json()
      return result.imageUrl // Mengembalikan string Public URL Supabase Storage
    } catch (err) {
      console.error('Gagal mengunggah file:', err)
      return null
    }
  }

  const handleSubmitAll = async (athletesData: any[]) => {
  setLoading(true);
  try {
    const formattedInstitution = {
      name: institutionData.name,
      address: institutionData.address,
      city: institutionData.city,
      province: institutionData.province,
      postal_code: institutionData.postalCode,
      institution_type: institutionData.category,
    };

    // Proses multi-upload secara paralel menggunakan data dari komponen FormDokumen Anda
    const formattedAthletes = await Promise.all(
      athletesData.map(async (athlete) => {
        const currentYear = new Date().getFullYear();
        const birthYear = currentYear - parseInt(athlete.age || '16');
        const birthDateObj = new Date(`${birthYear}-01-01`);

        let identityUrl = ""

        // 💡 SINKRONISASI: Menggunakan 'athlete.file' sesuai dengan onChange komponen Anda
        if (athlete.file) {
          identityUrl = await uploadFileToSupabase(athlete.file) || ""
        }

        return {
          full_name: athlete.fullName,
          gender: athlete.gender === 'Perempuan' ? 'FEMALE' : 'MALE',
          birth_date: birthDateObj.toISOString(),
          student_id: athlete.student_id || athlete.studentId || `NISN-${Math.floor(10000000 + Math.random() * 90000000)}`,
          
          // Kirimkan sebagai berkas identitas/siswa aktif ke backend
          identity_card_url: identityUrl,
          identity_card_name: athlete.file?.name || 'Surat_Keterangan_Siswa.png',
          
          // Set field dokumen lainnya sebagai string kosong jika di step form ini belum diunggah
          photo_url: "",
          photo_name: "",
          certificate_url: "",
          certificate_name: ""
        };
      })
    );

    const payload = {
      institution: formattedInstitution,
      athletes: formattedAthletes
    };

    const res = await fetchWithAuth('/api/athletes', { 
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const result = await res.json();
      throw new Error(result.message || 'Gagal menyimpan data');
    }

    alert('Seluruh data atlet & dokumen berhasil disimpan ke server!');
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