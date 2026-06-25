'use client'
import React, { useRef, useState } from 'react'
import { Icon } from '@iconify/react'

interface ModalPaymentPageProps {
  isOpen: boolean;
  athleteId?: string;
  onClose: () => void;
  onVerifySuccess: () => void;
}

export default function ModalPaymentPage({ isOpen, athleteId, onClose, onVerifySuccess }: ModalPaymentPageProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  if (!isOpen) return null;

  // Fungsi untuk memicu jendela pencarian file saat kotak upload di-klik
  const handleBoxClick = () => {
    fileInputRef.current?.click();
  };

  // Fungsi validasi berkas ketika pengguna memilih file
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 1. Validasi format berkas (PDF, PNG, JPG, JPEG)
    const validTypes = ["application/pdf", "image/png", "image/jpeg", "image/jpg"];
    if (!validTypes.includes(file.type)) {
      alert("Format berkas tidak valid! Hanya diperbolehkan berkas PDF, PNG, atau JPG.");
      if (fileInputRef.current) fileInputRef.current.value = ""; // Reset input
      return;
    }

    // 2. Validasi ukuran berkas (Maksimal 10MB)
    const maxSizeInBytes = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSizeInBytes) {
      alert("Ukuran berkas terlalu besar! Maksimal berkas adalah 10MB.");
      if (fileInputRef.current) fileInputRef.current.value = ""; // Reset input
      return;
    }

    setSelectedFile(file);
  };

  // Reset file state jika modal ditutup
  const handleClose = () => {
    setSelectedFile(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      
      {/* Kontainer Utama Card Modal Pembayaran */}
      <div className="bg-white w-full max-w-[460px] rounded-3xl p-7 shadow-2xl relative flex flex-col gap-y-5 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Modal */}
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#124747]">Laman Pembayaran</h3>
          <button 
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-700 text-base font-bold p-1 cursor-pointer transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Informasi Ringkasan Atas */}
        <div className="flex flex-col border-b border-gray-100 pb-3 text-xs font-semibold text-gray-700">
          <h2 className="text-lg font-black text-gray-900 tracking-tight mb-2">#ID-1A0001</h2>
          <div className="flex justify-between">
            <span className="text-gray-500 font-medium">Atlet Mendaftar</span>
            <span className="text-gray-900 font-bold">8</span>
          </div>
          <div className="flex justify-between mt-1.5">
            <span className="text-gray-500 font-medium">Jumlah Nomor Lomba</span>
            <span className="text-gray-900 font-bold">12</span>
          </div>
        </div>

        {/* Total Pembayaran */}
        <div className="flex justify-between items-center py-1 border-b border-gray-100 pb-4">
          <span className="text-sm font-semibold text-gray-800">Total Pembayaran</span>
          <span className="text-base font-black text-gray-900 tracking-tight">Rp2.400.000</span>
        </div>

        {/* Detail Rekening Bank Transfer */}
        <div className="flex flex-col items-center justify-center text-center py-2 px-4">
          <span className="text-xs font-semibold text-gray-800">Rekening</span>
          <h3 className="text-xl font-bold text-gray-900 tracking-wider mt-1.5 tabular-nums">
            09378273629216
          </h3>
          <p className="text-[13px] font-medium text-gray-800 mt-1.5">
            a.n. Farrel Raditya BANK MANDIRI
          </p>
          <button className="text-[10px] font-medium text-gray-400 underline mt-2 hover:text-[#198182] transition-colors cursor-pointer">
            Lihat contoh bukti transfer yang akurat dan benar
          </button>
        </div>

        {/* Kotak File Upload (Attach Bukti Transfer) */}
        <div className="flex flex-col gap-y-2 mt-1">
          {/* Input File Tersembunyi */}
          <input 
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf, .png, .jpg, .jpeg"
            className="hidden"
          />

          <div 
            onClick={handleBoxClick}
            className={`border border-dashed rounded-md p-6 flex flex-row items-center justify-center gap-x-3 bg-white transition-colors cursor-pointer group ${
              selectedFile 
                ? "border-[#198182] bg-teal-50/20" 
                : "border-gray-400 hover:border-[#198182]"
            }`}
          >
            <span className={`transition-colors text-lg ${selectedFile ? "text-[#198182]" : "text-gray-400 group-hover:text-[#198182]"}`}>
              <Icon icon={selectedFile ? "ph:file-check-duotone" : "ph:upload-simple"} />
            </span>
            <span className={`text-[11px] font-medium transition-colors truncate max-w-[280px] ${selectedFile ? "text-[#198182]" : "text-gray-500 group-hover:text-[#198182]"}`}>
              {selectedFile ? selectedFile.name : "Upload Additional file"}
            </span>
          </div>
          
          <div className="flex justify-between text-[9px] font-medium text-gray-400 leading-normal">
            <span>Attach file. File size of your documents should not exceed 10MB</span>
            <span className="text-[#198182] font-semibold">Format: PDF, PNG, JPG</span>
          </div>
        </div>

        {/* Tombol Verifikasi Pendaftaran */}
        <div className="mt-1 flex justify-end">
          <button 
            onClick={onVerifySuccess}
            disabled={!selectedFile} // 💡 Kunci tombol jika file bukti bayar belum diunggah
            className={`font-bold text-xs px-6 py-2.5 rounded-md transition-all shadow-sm ${
              selectedFile 
                ? "bg-[#198182] hover:bg-[#124747] text-white active:scale-98 cursor-pointer" 
                : "bg-gray-100 text-gray-400 cursor-not-allowed"
            }`}
          >
            Verifikasi Pendaftaran
          </button>
        </div>

      </div>
    </div>
  )
}