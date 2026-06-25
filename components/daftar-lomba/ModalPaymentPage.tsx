'use client'
import React, { useRef, useState, useEffect } from 'react'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

interface ModalPaymentPageProps {
  isOpen: boolean;
  athleteId?: string;
  onClose: () => void;
  onVerifySuccess: () => void;
}

interface PaymentSummary {
  athlete_name: string;
  total_categories: number;
  total_fee: number;
}

export default function ModalPaymentPage({ isOpen, athleteId, onClose, onVerifySuccess }: ModalPaymentPageProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [summary, setSummary] = useState<PaymentSummary | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && athleteId) {
      const fetchPaymentSummary = async () => {
        try {
          setLoadingData(true);
          // Panggil API registrations dengan query parameter athlete_id Anda
          const res = await fetchWithAuth(`/api/registrations?athlete_id=${athleteId}`);
          if (res.ok) {
            const result = await res.json();
            
            // Hitung ringkasan nomor lomba & total biaya dari data registrasi PENDING milik atlet tersebut
            const pendingRegs = result.data?.filter((r: any) => r.athlete_id === athleteId && r.status === 'PENDING') || [];
            const totalFee = pendingRegs.reduce((sum: number, r: any) => sum + parseFloat(r.fee_amount || 0), 0);
            const athleteName = pendingRegs[0]?.athlete?.full_name || "Nama Atlet";

            setSummary({
              athlete_name: athleteName,
              total_categories: pendingRegs.length,
              total_fee: totalFee
            });
          }
        } catch (error) {
          console.error("Gagal memuat ringkasan pembayaran:", error);
        } finally {
          setLoadingData(false);
        }
      };

      fetchPaymentSummary();
    }
  }, [isOpen, athleteId]);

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

  const handleVerifyPayment = async () => {
    if (!selectedFile || !athleteId) return;

    try {
      setSubmitting(true);

      // LANGKAH A: Upload file bukti transfer ke Supabase melalui API gateway kita
      const formData = new FormData();
      formData.append('file', selectedFile);

      const uploadRes = await fetchWithAuth('/api/upload', {
        method: 'POST',
        body: formData, // Jangan di-JSON.stringify karena ini biner FormData
      });

      if (!uploadRes.ok) throw new Error('Gagal mengunggah bukti transfer ke server storage');
      const uploadResult = await uploadRes.json();
      const proofUrl = uploadResult.imageUrl; // Dapatkan URL publik dari Supabase

      // LANGKAH B: Kirim payload update ke server untuk memproses verifikasi atau memperbarui data payment
      const updateRes = await fetchWithAuth('/api/payments', {
        method: 'POST',
        body: JSON.stringify({
          athlete_id: athleteId,
          receipt_url: proofUrl,
          amount: summary?.total_fee
        }),
      });

      if (!updateRes.ok) {
        const errData = await updateRes.json();
        throw new Error(errData.message || 'Gagal menyimpan status pembayaran');
      }

      alert('Bukti transfer berhasil dikirim. Menunggu verifikasi admin!');
      setSelectedFile(null);
      onVerifySuccess(); // Trigger untuk membuka ModalSuccessPayment & refresh tabel utama

    } catch (error: any) {
      alert(error.message || 'Terjadi kesalahan sistem');
    } finally {
      setSubmitting(false);
    }
  };

  // Reset file state jika modal ditutup
  const handleClose = () => {
    setSelectedFile(null);
    onClose();
  };

  const displayId = athleteId ? `#ID-${athleteId.substring(0, 6).toUpperCase()}` : '#ID-000000';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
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

        {loadingData ? (
          <div className="py-12 text-center text-xs text-gray-400 font-medium">
            Memuat kalkulasi nomor lomba & tagihan atlet...
          </div>
        ) : (
          <>
            {/* Informasi Ringkasan Dinamis */}
            <div className="flex flex-col border-b border-gray-100 pb-3 text-xs font-semibold text-gray-700">
              <h2 className="text-lg font-black text-gray-900 tracking-tight mb-2">{displayId}</h2>
              <div className="flex justify-between">
                <span className="text-gray-500 font-medium">Atlet Mendaftar</span>
                <span className="text-gray-900 font-bold">{summary?.athlete_name || '-'}</span>
              </div>
              <div className="flex justify-between mt-1.5">
                <span className="text-gray-500 font-medium">Jumlah Nomor Lomba</span>
                <span className="text-gray-900 font-bold">{summary?.total_categories || 0} Nomor</span>
              </div>
            </div>

            {/* Total Pembayaran Dinamis */}
            <div className="flex justify-between items-center py-1 border-b border-gray-100 pb-4">
              <span className="text-sm font-semibold text-gray-800">Total Pembayaran</span>
              <span className="text-base font-black text-gray-900 tracking-tight">
                Rp{(summary?.total_fee || 0).toLocaleString('id-ID')}
              </span>
            </div>

            {/* Detail Rekening Bank */}
            <div className="flex flex-col items-center justify-center text-center py-2 px-4">
              <span className="text-xs font-semibold text-gray-800">Rekening Resmi Kompetisi</span>
              <h3 className="text-xl font-bold text-gray-900 tracking-wider mt-1.5 tabular-nums">
                09378273629216
              </h3>
              <p className="text-[13px] font-medium text-gray-800 mt-1.5">
                a.n. Farrel Raditya BANK MANDIRI
              </p>
            </div>

            {/* Kotak File Upload */}
            <div className="flex flex-col gap-y-2 mt-1">
              <input 
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".pdf, .png, .jpg, .jpeg"
                className="hidden"
                disabled={submitting}
              />

              <div 
                onClick={!submitting ? handleBoxClick : undefined}
                className={`border border-dashed rounded-md p-6 flex flex-row items-center justify-center gap-x-3 bg-white transition-colors cursor-pointer group ${
                  selectedFile 
                    ? "border-[#198182] bg-teal-50/20" 
                    : "border-gray-400 hover:border-[#198182]"
                } ${submitting ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <span className={`transition-colors text-lg ${selectedFile ? "text-[#198182]" : "text-gray-400 group-hover:text-[#198182]"}`}>
                  <Icon icon={selectedFile ? "ph:file-check-duotone" : "ph:upload-simple"} />
                </span>
                <span className={`text-[11px] font-medium transition-colors truncate max-w-[280px] ${selectedFile ? "text-[#198182]" : "text-gray-500 group-hover:text-[#198182]"}`}>
                  {selectedFile ? selectedFile.name : "Upload Bukti Transfer Pembayaran"}
                </span>
              </div>
              
              <div className="flex justify-between text-[9px] font-medium text-gray-400 leading-normal">
                <span>Ukuran berkas maksimal 10MB</span>
                <span className="text-[#198182] font-semibold">Format: PDF, PNG, JPG</span>
              </div>
            </div>

            {/* Tombol Verifikasi Pendaftaran */}
            <div className="mt-1 flex justify-end">
              <button 
                onClick={handleVerifyPayment}
                disabled={!selectedFile || submitting}
                className={`font-bold text-xs px-6 py-2.5 rounded-md transition-all shadow-sm ${
                  selectedFile && !submitting
                    ? "bg-[#198182] hover:bg-[#124747] text-white active:scale-98 cursor-pointer" 
                    : "bg-gray-100 text-gray-400 cursor-not-allowed"
                }`}
              >
                {submitting ? 'Memproses...' : 'Verifikasi Pendaftaran'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
