'use client'
import React, { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'

export interface NomorLombaFormData {
  id?: string;
  eventNumber?: string;
  educationLevel?: 'SMA' | 'PERGURUAN_TINGGI';
  namaLomba: string;
  kategori: string;
  gender: string;
  stroke: string;
  jarak: string;
  biaya: string;
  maxPeserta: string;
}

interface ModalNomorLombaProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'add' | 'edit';
  initialData?: NomorLombaFormData | null;
  onSubmit?: (data: NomorLombaFormData) => void;
}

const STROKE_OPTIONS = [
  'Gaya Bebas',
  'Gaya Dada',
  'Gaya Kupu-Kupu',
  'Gaya Punggung',
  'Gaya Ganti',
  '4 x 50 M Gaya Bebas Estafet',
  '4 x 50 M Gaya Ganti Estafet',
]

export default function ModalNomorLomba({ isOpen, onClose, mode, initialData, onSubmit }: ModalNomorLombaProps) {
  const [eventNumber, setEventNumber] = useState('');
  const [educationLevel, setEducationLevel] = useState<'SMA' | 'PERGURUAN_TINGGI'>('SMA');
  const [namaLomba, setNamaLomba] = useState('');
  const [kategori, setKategori] = useState('Individu');
  const [gender, setGender] = useState('Putra');
  const [stroke, setStroke] = useState('Gaya Bebas');
  const [jarak, setJarak] = useState('');
  const [biaya, setBiaya] = useState('');
  const [maxPeserta, setMaxPeserta] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (mode === 'edit' && initialData) {
        setEventNumber(initialData.eventNumber || '');
        setEducationLevel(initialData.educationLevel || 'SMA');
        setNamaLomba(initialData.namaLomba);
        setKategori(initialData.kategori);
        setGender(initialData.gender);
        setStroke(initialData.stroke || 'Gaya Bebas');
        setJarak(initialData.jarak || '');
        setBiaya(initialData.biaya || '');
        setMaxPeserta(initialData.maxPeserta || '');
      } else {
        setEventNumber('');
        setEducationLevel('SMA');
        setNamaLomba('');
        setKategori('Individu');
        setGender('Putra');
        setStroke('Gaya Bebas');
        setJarak('');
        setBiaya('');
        setMaxPeserta('');
      }
    }
  }, [isOpen, mode, initialData]);

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (!namaLomba.trim()) {
      alert('Mohon isi nama nomor lomba terlebih dahulu!');
      return;
    }
    if (!jarak || isNaN(parseInt(jarak, 10)) || parseInt(jarak, 10) <= 0) {
      alert('Mohon isi jarak (meter) dengan angka yang valid!');
      return;
    }
    if (!stroke) {
      alert('Mohon pilih gaya renang!');
      return;
    }

    if (eventNumber && (isNaN(parseInt(eventNumber, 10)) || parseInt(eventNumber, 10) <= 0)) {
      alert('Nomor lomba harus berupa angka bulat positif (contoh: 101)!');
      return;
    }

    if (onSubmit) {
      onSubmit({
        id: initialData?.id,
        eventNumber: eventNumber.trim(),
        educationLevel,
        namaLomba,
        kategori,
        gender,
        stroke,
        jarak,
        biaya,
        maxPeserta,
      });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="bg-white w-full max-w-[400px] rounded-3xl p-7 shadow-2xl relative flex flex-col gap-y-4 animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">

        {/* Header Modal */}
        <div className="flex items-center justify-between pb-2">
          <h3 className="text-sm font-bold text-[#124747]">
            {mode === 'add' ? 'Tambah Nomor Lomba' : 'Edit Nomor Lomba'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-red-500 text-xl font-black p-1 cursor-pointer transition-colors"
          >
            <Icon icon="mdi:close" />
          </button>
        </div>

        {/* Form Inputs */}
        <div className="flex flex-col gap-y-4">

          {/* Nomor Lomba & Jenjang */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-y-1.5">
              <label className="text-[11px] font-bold text-[#124747]">Nomor Lomba</label>
              <input
                type="number"
                min={1}
                placeholder="Contoh: 101"
                value={eventNumber}
                onChange={(e) => setEventNumber(e.target.value)}
                className="w-full bg-[#E6F3F3]/50 border border-[#D1F2DF] rounded-xl px-4 py-3 text-xs font-bold text-gray-700 focus:outline-none focus:border-[#198182] transition-colors"
              />
            </div>

            <div className="flex flex-col gap-y-1.5">
              <label className="text-[11px] font-bold text-[#124747]">Jenjang</label>
              <div className="relative">
                <select
                  value={educationLevel}
                  onChange={(e) => setEducationLevel(e.target.value as 'SMA' | 'PERGURUAN_TINGGI')}
                  className="w-full bg-[#E6F3F3]/50 border border-[#D1F2DF] rounded-xl px-3 py-3 text-xs font-medium text-gray-700 focus:outline-none focus:border-[#198182] transition-colors appearance-none cursor-pointer"
                >
                  <option value="SMA">SMA</option>
                  <option value="PERGURUAN_TINGGI">Perguruan Tinggi</option>
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#198182]">
                  <Icon icon="mdi:chevron-down" className="text-lg" />
                </div>
              </div>
            </div>
          </div>

          {/* Input Nama Lomba */}
          <div className="flex flex-col gap-y-1.5">
            <label className="text-[11px] font-bold text-[#124747]">Nama Lomba</label>
            <input
              type="text"
              placeholder="Contoh: 50m Gaya Bebas - Putra"
              value={namaLomba}
              onChange={(e) => setNamaLomba(e.target.value)}
              className="w-full bg-[#E6F3F3]/50 border border-[#D1F2DF] rounded-xl px-4 py-3 text-xs font-medium text-gray-700 focus:outline-none focus:border-[#198182] transition-colors"
            />
          </div>

          {/* Select Kategori */}
          <div className="flex flex-col gap-y-1.5">
            <label className="text-[11px] font-bold text-[#124747]">Pilih Kategori</label>
            <div className="relative">
              <select
                value={kategori}
                onChange={(e) => setKategori(e.target.value)}
                className="w-full bg-[#E6F3F3]/50 border border-[#D1F2DF] rounded-xl px-4 py-3 text-xs font-medium text-gray-700 focus:outline-none focus:border-[#198182] transition-colors appearance-none cursor-pointer"
              >
                <option value="Individu">Individu</option>
                <option value="Estafet">Estafet</option>
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#198182]">
                <Icon icon="mdi:chevron-down" className="text-lg" />
              </div>
            </div>
          </div>

          {/* Select Gaya Renang (stroke) */}
          <div className="flex flex-col gap-y-1.5">
            <label className="text-[11px] font-bold text-[#124747]">Gaya Renang</label>
            <div className="relative">
              <select
                value={stroke}
                onChange={(e) => setStroke(e.target.value)}
                className="w-full bg-[#E6F3F3]/50 border border-[#D1F2DF] rounded-xl px-4 py-3 text-xs font-medium text-gray-700 focus:outline-none focus:border-[#198182] transition-colors appearance-none cursor-pointer"
              >
                {STROKE_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#198182]">
                <Icon icon="mdi:chevron-down" className="text-lg" />
              </div>
            </div>
          </div>

          {/* Input Jarak (meter) */}
          <div className="flex flex-col gap-y-1.5">
            <label className="text-[11px] font-bold text-[#124747]">Jarak (meter)</label>
            <input
              type="number"
              min={1}
              placeholder="Contoh: 50"
              value={jarak}
              onChange={(e) => setJarak(e.target.value)}
              className="w-full bg-[#E6F3F3]/50 border border-[#D1F2DF] rounded-xl px-4 py-3 text-xs font-medium text-gray-700 focus:outline-none focus:border-[#198182] transition-colors"
            />
          </div>

          {/* Select Gender */}
          <div className="flex flex-col gap-y-1.5">
            <label className="text-[11px] font-bold text-[#124747]">Pilih Gender</label>
            <div className="relative">
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full bg-[#E6F3F3]/50 border border-[#D1F2DF] rounded-xl px-4 py-3 text-xs font-medium text-gray-700 focus:outline-none focus:border-[#198182] transition-colors appearance-none cursor-pointer"
              >
                <option value="Putra">Putra</option>
                <option value="Putri">Putri</option>
                <option value="Campuran">Campuran</option>
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#198182]">
                <Icon icon="mdi:chevron-down" className="text-lg" />
              </div>
            </div>
          </div>

          {/* Input Biaya */}
          <div className="flex flex-col gap-y-1.5">
            <label className="text-[11px] font-bold text-[#124747]">Biaya Pendaftaran (Rp)</label>
            <input
              type="number"
              min={0}
              placeholder="Contoh: 100000"
              value={biaya}
              onChange={(e) => setBiaya(e.target.value)}
              className="w-full bg-[#E6F3F3]/50 border border-[#D1F2DF] rounded-xl px-4 py-3 text-xs font-medium text-gray-700 focus:outline-none focus:border-[#198182] transition-colors"
            />
          </div>

          {/* Input Max Peserta */}
          <div className="flex flex-col gap-y-1.5">
            <label className="text-[11px] font-bold text-[#124747]">Maksimal Peserta (opsional)</label>
            <input
              type="number"
              min={1}
              placeholder="Kosongkan jika tidak dibatasi"
              value={maxPeserta}
              onChange={(e) => setMaxPeserta(e.target.value)}
              className="w-full bg-[#E6F3F3]/50 border border-[#D1F2DF] rounded-xl px-4 py-3 text-xs font-medium text-gray-700 focus:outline-none focus:border-[#198182] transition-colors"
            />
          </div>

        </div>

        {/* Action Button */}
        <div className="flex justify-center mt-2">
          <button
            onClick={handleSubmit}
            className="bg-[#198182] hover:bg-[#124747] text-white font-bold text-[11px] py-3 px-6 rounded-xl flex items-center justify-center gap-x-2 transition-all cursor-pointer shadow-sm w-full"
          >
            <Icon icon={mode === 'add' ? "mdi:plus" : "mdi:check"} className="text-base" />
            {mode === 'add' ? 'Tambah Nomor' : 'Simpan Perubahan Nomor'}
          </button>
        </div>

      </div>
    </div>
  )
}
