'use client'
import React, { useState, useEffect, useCallback, useRef } from 'react'
import { Icon } from '@iconify/react'
import SearchableSelect, { SearchableOption } from './SearchableSelect'
import { normalizeInstitution } from '@/lib/formatInstitution'
import { notify } from '@/lib/toast'

interface FormInstitusionProps {
  onNext: (data: any) => void
  defaultValues?: any
}

// Debounce kecil untuk menghindari spam request saat user mengetik cepat
function useDebouncedCallback<T extends (...args: any[]) => void>(fn: T, delayMs: number) {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  return useCallback((...args: Parameters<T>) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => fn(...args), delayMs)
  }, [fn, delayMs])
}

export default function FormInstitusion({ onNext, defaultValues }: FormInstitusionProps) {
  const [institution_type, setInstitutionType] = useState<'SMA' | 'PT'>(defaultValues?.institution_type || 'SMA')

  const [formData, setFormData] = useState({
    name: defaultValues?.name || '',
    address: defaultValues?.address || '',
    city: defaultValues?.city || '',
    province: defaultValues?.province || '',
    postal_code: defaultValues?.postal_code || '',
  })

  // ID wilayah terpilih (dibutuhkan untuk fetch level berikutnya)
  const [provinceId, setProvinceId] = useState<string>('')
  const [regencyId, setRegencyId] = useState<string>('')

  // ── Institusi ──────────────────────────────────────────────
  const [institutionOptions, setInstitutionOptions] = useState<SearchableOption[]>([])
  const [institutionLoading, setInstitutionLoading] = useState(false)
  const [institutionError, setInstitutionError] = useState<string | null>(null)
  const [institutionUnsupported, setInstitutionUnsupported] = useState(false)

  // ── Provinsi ────────────────────────────────────────────────
  const [provinceOptions, setProvinceOptions] = useState<SearchableOption[]>([])
  const [provinceLoading, setProvinceLoading] = useState(false)
  const [provinceError, setProvinceError] = useState<string | null>(null)

  // ── Kabupaten/Kota ──────────────────────────────────────────
  const [regencyOptions, setRegencyOptions] = useState<SearchableOption[]>([])
  const [regencyLoading, setRegencyLoading] = useState(false)
  const [regencyError, setRegencyError] = useState<string | null>(null)

  // ── Kecamatan ───────────────────────────────────────────────
  const [districtOptions, setDistrictOptions] = useState<SearchableOption[]>([])
  const [districtLoading, setDistrictLoading] = useState(false)
  const [districtError, setDistrictError] = useState<string | null>(null)
  const [district, setDistrict] = useState<string>(defaultValues?.district || '')

  // Filter teks client-side (daftar wilayah sudah lengkap di-load, tidak perlu re-fetch per keystroke)
  const [provinceFilterText, setProvinceFilterText] = useState('')
  const [regencyFilterText, setRegencyFilterText] = useState('')
  const [districtFilterText, setDistrictFilterText] = useState('')

  // ── Load daftar provinsi sekali saat mount ───────────────────
  useEffect(() => {
    let cancelled = false
    async function loadProvinces() {
      try {
        setProvinceLoading(true)
        setProvinceError(null)
        const res = await fetch('/api/wilayah?level=province')
        const result = await res.json()
        if (cancelled) return
        if (!result.success) {
          setProvinceError(result.message || 'Gagal memuat data provinsi')
          return
        }
        setProvinceOptions((result.data || []).map((p: any) => ({ id: p.id, name: p.name })))
      } catch {
        if (!cancelled) setProvinceError('Layanan data provinsi sedang tidak tersedia')
      } finally {
        if (!cancelled) setProvinceLoading(false)
      }
    }
    loadProvinces()
    return () => { cancelled = true }
  }, [])

  // ── Reset & load kab/kota saat provinsi berubah ───────────────
  const handleSelectProvince = async (opt: SearchableOption) => {
    setFormData((prev) => ({ ...prev, province: opt.name, city: '' }))
    setProvinceId(opt.id)
    setRegencyId('')
    setRegencyOptions([])
    setDistrictOptions([])
    setDistrict('')

    try {
      setRegencyLoading(true)
      setRegencyError(null)
      const res = await fetch(`/api/wilayah?level=regency&province_id=${opt.id}`)
      const result = await res.json()
      if (!result.success) {
        setRegencyError(result.message || 'Gagal memuat data kabupaten/kota')
        return
      }
      setRegencyOptions((result.data || []).map((r: any) => ({ id: r.id, name: r.name })))
    } catch {
      setRegencyError('Layanan data kabupaten/kota sedang tidak tersedia')
    } finally {
      setRegencyLoading(false)
    }
  }

  // ── Reset & load kecamatan saat kab/kota berubah ──────────────
  const handleSelectRegency = async (opt: SearchableOption) => {
    setFormData((prev) => ({ ...prev, city: opt.name }))
    setRegencyId(opt.id)
    setDistrict('')

    try {
      setDistrictLoading(true)
      setDistrictError(null)
      const res = await fetch(`/api/wilayah?level=district&regency_id=${opt.id}`)
      const result = await res.json()
      if (!result.success) {
        setDistrictError(result.message || 'Gagal memuat data kecamatan')
        return
      }
      setDistrictOptions((result.data || []).map((d: any) => ({ id: d.id, name: d.name })))
    } catch {
      setDistrictError('Layanan data kecamatan sedang tidak tersedia')
    } finally {
      setDistrictLoading(false)
    }
  }

  const handleSelectDistrict = (opt: SearchableOption) => {
    setDistrict(opt.name)
  }

  // ── Search institusi (PT lewat API, SMA otomatis fallback manual) ──
  const searchInstitution = useCallback(async (q: string) => {
    if (q.trim().length < 3) {
      setInstitutionOptions([])
      return
    }
    try {
      setInstitutionLoading(true)
      setInstitutionError(null)
      const res = await fetch(`/api/institusi?type=${institution_type}&q=${encodeURIComponent(q)}`)
      const result = await res.json()

      if (result.unsupported) {
        // SMA: tidak ada sumber data resmi untuk search by nama.
        setInstitutionUnsupported(true)
        setInstitutionOptions([])
        return
      }
      setInstitutionUnsupported(false)

      if (!result.success) {
        setInstitutionError(result.message || 'Gagal mencari institusi')
        setInstitutionOptions([])
        return
      }
      setInstitutionOptions(result.data || [])
    } catch {
      setInstitutionError('Layanan pencarian institusi sedang tidak tersedia')
      setInstitutionOptions([])
    } finally {
      setInstitutionLoading(false)
    }
  }, [institution_type])

  const debouncedSearchInstitution = useDebouncedCallback(searchInstitution, 400)

  // Reset pencarian institusi saat ganti jenjang SMA/PT
  useEffect(() => {
    setInstitutionOptions([])
    setInstitutionError(null)
    setInstitutionUnsupported(institution_type === 'SMA')
    setFormData((prev) => ({ ...prev, name: '' }))
  }, [institution_type])

  const handleSelectInstitution = (opt: SearchableOption) => {
    setFormData((prev) => ({ ...prev, name: normalizeInstitution(opt.name) }))
  }

  const handleFreeTextInstitution = (text: string) => {
    setFormData((prev) => ({ ...prev, name: text }))
  }

  const handleBlurInstitution = () => {
    setFormData((prev) => {
      const normalized = normalizeInstitution(prev.name)
      return normalized === prev.name ? prev : { ...prev, name: normalized }
    })
  }

  const handlePostalCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, postal_code: e.target.value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const normalizedName = normalizeInstitution(formData.name)
    if (!normalizedName) {
      notify.warning('Mohon isi nama institusi terlebih dahulu')
      return
    }
    if (!formData.province || !formData.city) {
      notify.warning('Mohon pilih provinsi dan kabupaten/kota terlebih dahulu')
      return
    }
    onNext({ institution_type, ...formData, name: normalizedName, district })
  }

  return (
    <form onSubmit={handleSubmit} className="w-full bg-white rounded-3xl p-5 sm:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
      <div className="flex justify-end mb-8 sm:mb-12">
        <div className="bg-[#E6F3F3] p-1 rounded-xl flex items-center w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setInstitutionType('SMA')}
            className={`flex-1 sm:flex-initial min-h-10 px-6 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${institution_type === 'SMA' ? 'bg-[#198182] text-white' : 'text-[#198182]'}`}
          >
            SMA
          </button>
          <button
            type="button"
            onClick={() => setInstitutionType('PT')}
            className={`flex-1 sm:flex-initial min-h-10 px-6 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${institution_type === 'PT' ? 'bg-[#198182] text-white' : 'text-[#198182]'}`}
          >
            Perguruan Tinggi
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 md:gap-x-12 gap-y-8 md:gap-y-10">

        {/* Institusi — search PT via API, SMA langsung manual (tidak ada sumber data resmi) */}
        <div className="col-span-2">
          {institutionUnsupported ? (
            <div className="relative">
              <input
                required
                type="text"
                value={formData.name}
                onChange={(e) => handleFreeTextInstitution(e.target.value)}
                onBlur={handleBlurInstitution}
                placeholder="Nama SMA/Sekolah (ketik manual)"
                className="w-full border-b-2 border-gray-100 py-3 focus:border-[#198182] focus:outline-none transition-colors placeholder:text-gray-300 font-medium text-sm text-gray-900"
              />
              <p className="text-[10px] text-gray-400 mt-1.5">
                Pencarian otomatis untuk jenjang SMA belum tersedia — silakan ketik nama sekolah secara manual.
              </p>
            </div>
          ) : (
            <SearchableSelect
              placeholder="Cari nama Perguruan Tinggi..."
              value={formData.name}
              options={institutionOptions}
              isLoading={institutionLoading}
              errorMessage={institutionError}
              allowFreeText
              onSearch={debouncedSearchInstitution}
              onSelect={handleSelectInstitution}
              onFreeTextChange={handleFreeTextInstitution}
              onBlur={handleBlurInstitution}
            />
          )}
        </div>

        {/* Alamat — tetap free text, tidak ada API yang relevan untuk ini */}
        <div className="relative">
          <input
            required
            type="text"
            value={formData.address}
            onChange={(e) => setFormData((prev) => ({ ...prev, address: e.target.value }))}
            placeholder="Alamat"
            className="w-full border-b-2 border-gray-100 py-3 focus:border-[#198182] focus:outline-none transition-colors placeholder:text-gray-300 font-medium text-sm text-gray-900"
          />
        </div>

        {/* Provinsi — daftar lengkap sudah di-load sekali; filter dilakukan di client saat mengetik */}
        <div>
          <SearchableSelect
            placeholder="Pilih Provinsi"
            value={formData.province}
            options={provinceFilterText
              ? provinceOptions.filter((p) => p.name.toLowerCase().includes(provinceFilterText.toLowerCase()))
              : provinceOptions}
            isLoading={provinceLoading}
            errorMessage={provinceError}
            onSearch={setProvinceFilterText}
            onSelect={handleSelectProvince}
          />
        </div>

        {/* Kabupaten/Kota — disabled sampai provinsi dipilih */}
        <div>
          <SearchableSelect
            placeholder={provinceId ? 'Pilih Kabupaten/Kota' : 'Pilih provinsi terlebih dahulu'}
            value={formData.city}
            options={regencyFilterText
              ? regencyOptions.filter((r) => r.name.toLowerCase().includes(regencyFilterText.toLowerCase()))
              : regencyOptions}
            isLoading={regencyLoading}
            errorMessage={regencyError}
            disabled={!provinceId}
            onSearch={setRegencyFilterText}
            onSelect={handleSelectRegency}
          />
        </div>

        {/* Kecamatan — disabled sampai kab/kota dipilih */}
        <div>
          <SearchableSelect
            placeholder={regencyId ? 'Pilih Kecamatan' : 'Pilih kabupaten/kota terlebih dahulu'}
            value={district}
            options={districtFilterText
              ? districtOptions.filter((d) => d.name.toLowerCase().includes(districtFilterText.toLowerCase()))
              : districtOptions}
            isLoading={districtLoading}
            errorMessage={districtError}
            disabled={!regencyId}
            onSearch={setDistrictFilterText}
            onSelect={handleSelectDistrict}
          />
        </div>

        {/* Kode Pos — tetap manual, API wilayah ini tidak selalu menyertakan kode pos di level kecamatan */}
        <div className="relative">
          <input
            required
            type="text"
            value={formData.postal_code}
            onChange={handlePostalCodeChange}
            placeholder="Kode Pos"
            className="w-full border-b-2 border-gray-100 py-3 focus:border-[#198182] focus:outline-none transition-colors placeholder:text-gray-300 font-medium text-sm text-gray-900"
          />
        </div>
      </div>

      <div className="flex justify-end mt-10 sm:mt-16">
        <button
          type="submit"
          className="w-full sm:w-auto min-h-11 bg-[#198182] hover:bg-[#124747] text-white px-10 py-3 rounded-xl font-bold text-sm transition-all shadow-md active:scale-95 cursor-pointer"
        >
          Lanjutkan
        </button>
      </div>
    </form>
  )
}
