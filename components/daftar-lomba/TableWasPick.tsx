'use client'
import React, { useState, useEffect } from 'react'
import ModalPickEstafet from './ModalPickEstafet';
import ModalRiviewRegistration from './ModalRiviewRegistration';
import ModalPaymentPage from './ModalPaymentPage';
import ModalSuccessPayment from './ModalSuccessPayment';
import { fetchWithAuth } from '@/lib/fetchWithAuth';

// Interface untuk data atlet yang telah memiliki registrasi nomor lomba
interface SelectedAthleteData {
  id: string;
  full_name: string;
  gender: string;
  school_name: string;
  registrations: Array<{
    id: string;
    category: {
      name: string;
    };
    seed_time: string;
    status: string;
  }>;
}

// Definisikan props jika komponen ini membutuhkan trigger refresh dari luar (opsional)
export default function TableWasPick() {
  const [atletList, setAtletList] = useState<SelectedAthleteData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAll, setShowAll] = useState(false);

  // State Pengendali Modal bawaan Anda
  const [isEstafetOpen, setIsEstafetOpen] = useState(false);
  const [isRiviewOpen, setIsRiviewOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [isSuksesOpen, setIsSuksesOpen] = useState(false);

  // 💡 State Tambahan: Untuk mencatat atlet mana yang akan ditambahkan nomor lombanya
  const [selectedAthleteId, setSelectedAthleteId] = useState<string | null>(null);
  const [isAddTrackOpen, setIsAddTrackOpen] = useState(false); 

  // 1. Ambil data atlet yang sudah mendaftar nomor lomba dari database
  const fetchRegisteredAthletes = async () => {
    try {
      setLoading(true);
      // Panggil endpoint pendaftaran Anda yang mengembalikan relasi atlet dan nomor lomba pilihan
      const res = await fetchWithAuth('/api/registrations?status=PICKED');
      if (res.ok) {
        const result = await res.json();
        setAtletList(result.data || []);
      }
    } catch (error) {
      console.error("Gagal memuat daftar atlet terdaftar:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegisteredAthletes();
  }, []);

  // 2. Filter Pencarian Berdasarkan Nama atau Nomor Lomba
  const filteredAthletes = (atletList || []).filter(atlet => {
  // Gunakan optional chaining (?.) untuk mengantisipasi jika full_name bernilai null/undefined
  const matchesName = atlet?.full_name 
    ? atlet.full_name.toLowerCase().includes(searchQuery.toLowerCase())
    : false;

  // Amankan registrations dengan fallback array kosong jika null
  const matchesTrack = (atlet?.registrations || []).some(reg => 
    reg?.category?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return matchesName || matchesTrack;
});

  // Batasi baris tampilan default (misal maksimal 2 baris, sisanya tampil saat tombol bawah diklik)
  const displayedAthletes = showAll ? filteredAthletes : filteredAthletes.slice(0, 2);

  // 3. Handler saat tombol "Tambah Nomor Lomba" diklik
  const handleAddTrackClick = (athleteId: string) => {
    setSelectedAthleteId(athleteId);
    // Buka komponen Modal Form Pemilihan Nomor Lomba Anda (contoh: ModalPickTrack / ModalForm)
    setIsAddTrackOpen(true); 
  };

  return (
    <div className="w-full bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4">
      
      {/* Bagian Atas Filter */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-gray-900">
          Daftar Atlet <span className="text-[#2ECC71]">Telah</span> Memilih Nomor Lomba
        </h3>
        
        <div className="flex items-center gap-x-3">
          <input 
            type="text" 
            placeholder="Cari atlet atau nomor lomba..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="border border-gray-200 rounded-xl px-4 py-2 text-xs font-medium focus:outline-none focus:border-[#198182] w-52" 
          />
          <button className="border border-gray-200 p-2 rounded-xl text-xs hover:bg-gray-50">🎛️</button>
          <button 
            onClick={() => setIsEstafetOpen(true)}
            className="bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer"
          >
            Daftar Estafet Lomba +
          </button>
        </div>
      </div>

      {/* Tabel Utama */}
      <div className="w-full overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#E6F3F3]/50 text-[#198182] text-xs font-bold border-b border-gray-100">
              <th className="py-3 px-4 rounded-l-xl w-12 text-center">No.</th>
              <th className="py-3 px-4 w-[30%]">Nama Atlet</th>
              <th className="py-3 px-4 w-24">Kategori</th>
              <th className="py-3 px-4">Nomor Lomba</th>
              <th className="py-3 px-4 w-32">Seed Time</th>
              <th className="py-3 px-4 rounded-r-xl text-center w-40">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100/70">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-xs font-medium text-gray-400">
                  Memuat data pendaftaran nomor lomba...
                </td>
              </tr>
            ) : displayedAthletes.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-xs font-medium text-gray-400">
                  Tidak ada atlet yang memenuhi kriteria pencarian.
                </td>
              </tr>
            ) : (
              displayedAthletes.map((atlet, index) => {
                // Generate inisial nama secara otomatis
                const fullName = atlet?.full_name || 'No Name';
                const initial = fullName
                  .split(' ')
                  .filter(Boolean) // Mencegah error jika ada spasi ganda
                  .map(n => n[0])
                  .join('')
                  .substring(0, 2)
                  .toUpperCase();
                
                return (
                  <tr key={atlet.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-4 text-sm font-bold text-gray-900 text-center">{index + 1}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-x-3">
                        <div className="w-9 h-9 bg-[#E6F3F3] text-[#198182] font-bold text-xs rounded-full flex items-center justify-center flex-shrink-0">
                          {initial}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-gray-900">{atlet.full_name}</span>
                          <span className="text-[10px] font-medium text-gray-400 mt-0.5">{atlet.school_name}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-xs font-medium text-gray-600">
                      {atlet.gender === 'MALE' || atlet.gender === 'Laki-laki' ? 'Putra' : 'Putri'}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex flex-col gap-y-1">
                        {(atlet?.registrations || []).map((reg) => (
                          <span key={reg.id} className="text-[10px] font-semibold bg-...">
                             {reg?.category?.name || '-'}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-xs font-bold text-gray-700">
                      <div className="flex flex-col gap-y-1">
                        {(atlet?.registrations || []).map((reg) => (
                          <span key={reg.id} className="block leading-relaxed h-[18px] tabular-nums">
                            {reg?.seed_time || '00:00:00'}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <button 
                        onClick={() => handleAddTrackClick(atlet.id)}
                        className="border border-[#198182] text-[#198182] hover:bg-[#198182] hover:text-white transition-all text-[11px] font-bold px-4 py-2 rounded-lg flex items-center justify-center gap-x-1 mx-auto cursor-pointer"
                      >
                        Tambah Nomor Lomba <span>→</span>
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Tombol Tampilkan Semua */}
      {filteredAthletes.length > 2 && (
        <button 
          onClick={() => setShowAll(!showAll)}
          className="text-xs font-bold text-[#198182] text-left mt-1 hover:underline cursor-pointer w-fit"
        >
          {showAll ? 'Sembunyikan sebagian' : `Lihat semua ${filteredAthletes.length} atlet`} <span className="text-[9px]">{showAll ? '▲' : '▼'}</span>
        </button>
      )}
    
      {/* 4. MODAL-MODAL KONTROL */}
      <ModalPickEstafet 
        isOpen={isEstafetOpen} 
        onClose={() => setIsEstafetOpen(false)} 
        onSubmit={() => {
            setIsEstafetOpen(false);
            setIsRiviewOpen(true);
        }}
      />

      <ModalRiviewRegistration
        isOpen={isRiviewOpen}
        onClose={() => setIsRiviewOpen(false)}
        onConfirmPay={() => {
            setIsRiviewOpen(false);
            setIsPaymentOpen(true);
        }}
      />

      {/* Teruskan state id atlet terpilih ke Laman Pembayaran dinamis Anda */}
      <ModalPaymentPage 
        isOpen={isPaymentOpen}
        athleteId={selectedAthleteId || undefined}
        onClose={() => setIsPaymentOpen(false)}
        onVerifySuccess={() => {
            setIsPaymentOpen(false);   
            setIsSuksesOpen(true);      
            fetchRegisteredAthletes(); // Refresh data tabel setelah pembayaran terkirim
        }}
      />

      <ModalSuccessPayment 
        isOpen={isSuksesOpen}
        onClose={() => setIsSuksesOpen(false)}
      />

      {/* 💡 SINKRONISASI: Tempelkan komponen Modal Form Pilih Nomor Lomba Anda di bawah ini */}
      {/* <ModalPickTrack 
        isOpen={isAddTrackOpen}
        athleteId={selectedAthleteId}
        onClose={() => {
          setIsAddTrackOpen(false);
          setSelectedAthleteId(null);
        }}
        onSuccess={() => {
          setIsAddTrackOpen(false);
          fetchRegisteredAthletes();
        }}
      /> 
      */}
    </div>
  )
}