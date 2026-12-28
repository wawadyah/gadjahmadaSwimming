'use client'
import React, { useState, useRef } from 'react'
import { Icon } from '@iconify/react'
import { useRouter } from 'next/navigation'
import Stepper from '@/components/data-peserta/Stepper'
import FormInstitusion from '@/components/data-peserta/FormIntitution'
import FormDokumen, { AthleteData } from '@/components/data-peserta/FormDokumen'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { notify } from '@/lib/toast'

export default function TambahAtletPage() {
  const router = useRouter()
  const [step, setStep] = useState<number>(1)
  const [loading, setLoading] = useState<boolean>(false)
  const [institutionData, setInstitutionData] = useState<any>(null)
  const submitLockRef = useRef(false)

  const handleNextStep = (data: any) => {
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

  // Upload satu file ke /api/upload, sertakan nama atlet & jenis dokumen
  // agar nama file di Supabase mengikuti format "NAMA ATLET_JENIS DOKUMEN"
  // (penamaan final dilakukan di server, lihat app/api/upload/route.ts)
  const uploadFile = async (file: File, fullName: string, docType: string): Promise<string> => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('full_name', fullName)
    formData.append('doc_type', docType)

    const res = await fetchWithAuth('/api/upload', {
      method: 'POST',
      body: formData,
      // Jangan set Content-Type — biarkan browser set multipart boundary otomatis
    })

    if (!res.ok) {
      const isJson = res.headers.get('content-type')?.includes('application/json')
      if (isJson) {
        const err = await res.json()
        throw new Error(err.message || 'Gagal upload file')
      } else {
        const text = await res.text()
        if (text.includes('413') || text.toLowerCase().includes('too large')) {
          throw new Error('Gagal upload: Ukuran file terlalu besar (Maksimal 5MB/file dan ditolak oleh server).')
        }
        throw new Error(`Gagal upload file (Server Error ${res.status}).`)
      }
    }

    const result = await res.json()
    return result.imageUrl as string
  }

  const handleSubmitAll = async (athletesData: AthleteData[]) => {
    if (submitLockRef.current || loading) return
    submitLockRef.current = true
    setLoading(true)
    try {
      const formattedAthletes = await Promise.all(
        athletesData.map(async (athlete) => {
          const uploadedDocs = await Promise.all(
            athlete.files
              .filter(slot => slot.file !== null)
              .map(async (slot) => {
                const url = await uploadFile(slot.file!, athlete.fullName, slot.doc_type)
                return {
                  doc_type: slot.doc_type,
                  file_path: url,
                  file_name: slot.file!.name,
                }
              })
          )

          const currentYear = new Date().getFullYear()
          const birthYear = currentYear - parseInt(athlete.age || '16')
          const birth_date = new Date(`${birthYear}-01-01`).toISOString()

          return {
            full_name: athlete.fullName,
            gender: athlete.gender === 'Perempuan' ? 'FEMALE' : 'MALE',
            birth_date,
            student_id: athlete.student_id,
            documents: uploadedDocs,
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

      const isJson = res.headers.get('content-type')?.includes('application/json')
      if (isJson) {
        const result = await res.json()
        if (!res.ok) throw new Error(result.message || 'Gagal menyimpan data')
      } else {
        if (!res.ok) throw new Error(`Gagal menyimpan data (Server Error ${res.status})`)
      }

      notify.success('Data atlet dan dokumen berhasil disimpan!')
      router.push('/data-peserta')
    } catch (error: any) {
      notify.error(error?.message || 'Gagal menyimpan data atlet.')
    } finally {
      submitLockRef.current = false
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen w-full bg-[#F4F9F9]">
      <main className="flex-1 w-full min-h-screen px-4 sm:px-8 lg:px-12 py-6 sm:py-10 relative">

        <div className="mb-8">
          <div className="flex items-center gap-x-3 mb-2">
            <button onClick={() => step === 2 ? setStep(1) : router.back()}
              className="text-[#198182] text-2xl font-black hover:-translate-x-1 transition-transform cursor-pointer p-1.5 min-w-10 min-h-10 inline-flex items-center justify-center rounded-lg"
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
