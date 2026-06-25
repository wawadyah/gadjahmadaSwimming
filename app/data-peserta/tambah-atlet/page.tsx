'use client'
import React, { useState } from 'react'
import { Icon } from '@iconify/react'
import { useRouter } from 'next/navigation'
import Stepper from '@/components/data-peserta/Stepper'
import FormInstitusion from '@/components/data-peserta/FormIntitution'
import FormDokumen, { AthleteData } from '@/components/data-peserta/FormDokumen'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

export default function TambahAtletPage() {
  const router = useRouter()
  const [step, setStep] = useState<number>(1)
  const [loading, setLoading] = useState<boolean>(false)
  const [institutionData, setInstitutionData] = useState<any>(null)

  const handleNextStep = (data: any) => {
    // Normalisasi field dari FormInstitusion ke format yang diharapkan API
    const normalized = {
      name: data.name,
      address: data.address,
      city: data.city,
      province: data.province,
      postal_code: data.postalCode || data.postal_code,
      category: data.category || data.institution_type || 'SMA',
    }
    setInstitutionData(normalized)
    setStep(2)
  }

  // Upload satu file ke /api/upload, return public URL
  const uploadFile = async (file: File): Promise<string> => {
    const formData = new FormData()
    formData.append('file', file)

    const res = await fetchWithAuth('/api/upload', {
      method: 'POST',
      body: formData,
      // Jangan set Content-Type — biarkan browser set multipart boundary otomatis
    })

    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.message || 'Gagal upload file')
    }

    const result = await res.json()
    return result.imageUrl as string
  }

  const handleSubmitAll = async (athletesData: AthleteData[]) => {
    setLoading(true)
    try {
      // Upload semua file dari semua atlet secara paralel
      const formattedAthletes = await Promise.all(
        athletesData.map(async (athlete) => {
          // Upload setiap file slot yang terisi
          const uploadedDocs = await Promise.all(
            athlete.files
              .filter(slot => slot.file !== null) // hanya yang ada filenya
              .map(async (slot) => {
                const url = await uploadFile(slot.file!)
                return {
                  doc_type: slot.doc_type,
                  file_path: url,
                  file_name: slot.file!.name,
                }
              })
          )

          // Hitung tahun lahir dari umur
          const currentYear = new Date().getFullYear()
          const birthYear = currentYear - parseInt(athlete.age || '16')
          const birth_date = new Date(`${birthYear}-01-01`).toISOString()

          return {
            full_name: athlete.fullName,
            gender: athlete.gender === 'Perempuan' ? 'FEMALE' : 'MALE',
            birth_date,
            student_id: athlete.student_id,
            documents: uploadedDocs, // array dokumen hasil upload
          }
        })
      )

      const payload = {
        institution: institutionData,
        athletes: formattedAthletes,
      }

      console.log('Payload dikirim:', JSON.stringify(payload, null, 2))

      const res = await fetchWithAuth('/api/athletes', {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      const result = await res.json()
      if (!res.ok) throw new Error(result.message || 'Gagal menyimpan data')

      alert('Seluruh data atlet & dokumen berhasil disimpan!')
      router.push('/manager/data-peserta')
    } catch (error: any) {
      alert(`Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen w-full bg-[#F4F9F9]">
      <main className="flex-1 w-full min-h-screen px-12 py-10">

        <div className="mb-8">
          <div className="flex items-center gap-x-3 mb-2">
            <button onClick={() => router.back()}
              className="text-[#198182] text-2xl font-black hover:-translate-x-1 transition-transform cursor-pointer pb-0.5"
              aria-label="Kembali">
              <Icon icon="mdi:chevron-left" className="text-2xl" />
            </button>
            <h1 className="text-2xl font-black text-[#124747] tracking-tight">Tambah Atlet</h1>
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
