'use client'

import React, { useState, useEffect } from 'react'
import Navbar from '@/components/navbar'
import Image from 'next/image'
// import RahasiaCarousel from '@/components/RahasiaCarousel' (dihapus sementara)
import { Icon } from '@iconify/react'

const FAQ_DATA = [
  {
    question: "Apakah ada batas maksimal nomor perlombaan yang dapat diikuti?",
    answer: "Tidak ada. Peserta dapat mengikuti nomor perlombaan sebanyak yang diinginkan asalkan sesuai ketentuan yang berlaku, serta disesuaikan dengan kemampuan masing-masing peserta."
  },
  {
    question: "Apakah ada minimal nomor perlombaan yang harus diikuti?",
    answer: "Setiap peserta wajib mengikuti paling sedikit 1 (satu) nomor perlombaan sesuai ketentuan yang berlaku."
  },
  {
    question: "Apakah peserta dapat mengubah nomor perlombaan setelah mendaftar?",
    answer: "Tidak. Perubahan nomor atau kategori perlombaan setelah proses pendaftaran tidak diperkenankan. Oleh karena itu, peserta diharapkan memastikan kembali nomor perlombaan yang dipilih sebelum melakukan pendaftaran."
  },
  {
    question: "Apakah peserta boleh hanya mengikuti nomor estafet saja?",
    answer: "Tidak. Peserta wajib mengikuti minimal satu nomor individu untuk dapat mengikuti nomor estafet."
  },
  {
    question: "Apakah satu sekolah atau perguruan tinggi boleh mengirim lebih dari satu tim estafet?",
    answer: "Ya. Setiap sekolah atau perguruan tinggi diperbolehkan mendaftarkan lebih dari satu tim estafet."
  },
  {
    question: "Apakah perhitungan Juara kategori SMA dan Perguruan Tinggi digabung?",
    answer: "Tidak. Penentuan juara untuk kategori Perguruan Tinggi dan kategori SMA/SMK sederajat dilakukan secara terpisah sesuai dengan kategori yang diikuti oleh peserta."
  },
  {
    question: "Apakah sertifikat juara GSC 2026 dapat digunakan untuk mendukung pendaftaran SNBP?",
    answer: "Ya. Juara GSC 2026 akan memperoleh sertifikat kejuaraan yang dapat digunakan sebagai dokumen pendukung prestasi dengan tetap mengacu pada ketentuan dan kebijakan SNBP yang berlaku pada tahun pelaksanaan."
  },
  {
    question: "Bagaimana dengan biaya transportasi dan akomodasi peserta?",
    answer: "Seluruh biaya transportasi dan akomodasi selama mengikuti GSC 2026 menjadi tanggung jawab masing-masing peserta."
  },
   {
    question: "Apakah biaya pendaftaran dapat dikembalikan jika peserta mengundurkan diri?",
    answer: "Tidak. Peserta yang telah melakukan pendaftaran dan mengundurkan diri tidak dapat mengajukan pengembalian biaya pendaftaran (refund)."
  },
]

const CAROUSEL_CARDS = [
  "Gaya Kupu-Kupu <br/> 100m Putra",
  "Gaya Bebas <br/> 100m Putra",
  "Gaya Dada <br/> 100m Putra",
  "Gaya Bebas <br/> 50m Putra",
  "Gaya Kupu-kupu <br/> 100m Putri",
  "Gaya Dada <br/> 100m Putri",
]

const ScatteredCards = () => (
  <div className="w-[2200px] h-[500px] relative shrink-0">
    <div className="w-[280px] sm:w-[320px] absolute left-[50px] top-[20%] px-2 py-4 backdrop-blur-md rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg cursor-pointer transition-transform hover:scale-105" style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}>
      <p className="text-[#124747] font-bold text-center"><span className="text-4xl font-normal">Gaya Kupu-Kupu <br/> 100m Putra</span></p>
    </div>
    <div className="w-[280px] sm:w-[320px] absolute left-[400px] top-[10%] px-2 py-4 backdrop-blur-md rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg cursor-pointer transition-transform hover:scale-105 z-10" style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}>
      <p className="text-[#124747] font-bold text-center"><span className="text-4xl font-normal opacity-80">Gaya Bebas <br/> 100m Putra</span></p>
    </div>
    <div className="w-[280px] sm:w-[320px] absolute left-[750px] top-[60%] px-2 py-4 backdrop-blur-md rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg cursor-pointer transition-transform hover:scale-105 z-10" style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}>
      <p className="text-[#124747] font-bold text-center"><span className="text-4xl font-normal opacity-80">Gaya Dada <br/> 100m Putra</span></p>
    </div>
    <div className="w-[280px] sm:w-[320px] absolute left-[1100px] top-[5%] px-2 py-4 backdrop-blur-md rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg cursor-pointer transition-transform hover:scale-105 z-10" style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}>
      <p className="text-[#124747] font-bold text-center"><span className="text-4xl font-normal opacity-80">Gaya Bebas <br/> 50m Putra</span></p>
    </div>
    <div className="w-[280px] sm:w-[320px] absolute left-[1450px] top-[70%] px-2 py-4 backdrop-blur-md rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg cursor-pointer transition-transform hover:scale-105 z-10" style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}>
      <p className="text-[#124747] font-bold text-center"><span className="text-4xl font-normal opacity-80">Gaya Kupu-kupu <br/> 100m Putri</span></p>
    </div>
    <div className="w-[280px] sm:w-[320px] absolute left-[1800px] top-[30%] px-2 py-4 backdrop-blur-md rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg cursor-pointer transition-transform hover:scale-105 z-10" style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}>
      <p className="text-[#124747] font-bold text-center"><span className="text-4xl font-normal opacity-80">Gaya Dada <br/> 100m Putri</span></p>
    </div>
  </div>
)

export default function LandingPage() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null)

  // COUNTDOWN LOGIC
  const [timeLeft, setTimeLeft] = useState({
    days: '00',
    hours: '00',
    minutes: '00',
  });

  useEffect(() => {
    // Tanggal penutupan: 20 Agustus 2026, 23:59:00 WIB (GMT+7)
    const targetDate = new Date('2026-08-20T23:59:00+07:00').getTime();

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate - now;

      if (distance < 0) {
        clearInterval(interval);
        setTimeLeft({ days: '00', hours: '00', minutes: '00' });
      } else {
        const d = Math.floor(distance / (1000 * 60 * 60 * 24));
        const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));

        setTimeLeft({
          days: d.toString().padStart(2, '0'),
          hours: h.toString().padStart(2, '0'),
          minutes: m.toString().padStart(2, '0'),
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index)
  }

  return (
    <div className="relative w-full min-h-screen flex flex-col font-sans overflow-x-hidden bg-[#FFF1AA]">
      {/* Pembungkus Navbar agar fixed di atas layar dan berada di indeks paling atas */}
      <div className="fixed top-0 left-0 right-0 z-[100]">
        <Navbar />
      </div>

      {/* ═══════════════════════════════════════════════════
          SECTION 1 — HERO
      ═══════════════════════════════════════════════════ */}
      <section
        id="home"
        className="relative w-full min-h-screen md:h-screen md:max-h-[900px] flex flex-col items-center justify-between pt-24 pb-12 overflow-visible"
        style={{
          background: 'linear-gradient(180deg,#83A0FF 12%,#AACDF0 17%,#B9DDEA 21%,#E2E2D9 25%,#FBE5CE 31%,#FFF1AA 39%,#FEF0B5 67%,#FAF4DA 76%)'
        }}
      >
        <div className="absolute top-4 inset-x-0 flex justify-center z-0 pointer-events-none h-full w-full">
          <Image
            src="/main/cloud.png"
            alt="Clouds"
            width={1436}
            height={635}
            className="object-contain opacity-90 w-full h-auto"
            priority
          />
        </div>

        <div className="relative z-50 flex flex-col items-center justify-center px-4 text-center w-full mt-4">
          <Image
            src="/main/text-main.png"
            alt="Lives your strokes in a field of flowers"
            width={922.86}
            height={256}
            className="w-[85%] max-w-[720px] h-auto object-contain mb-4 drop-shadow-md"
            priority
          />
          <p className="max-w-xl text-[#124747] font-semibold text-xs sm:text-sm md:text-base mb-6 leading-relaxed px-2">
            Gadjah Mada Swimming Competition 2026 invites you to celebrate your
            passion in the pool. Let&apos;s unfold the journey ahead.
          </p>
          <button className="bg-[#198182] hover:bg-[#126162] text-white px-4 py-2 rounded-lg font-semibold shadow-[0_4px_10px_rgba(25,129,130,0.3)] transition-transform hover:-translate-y-1 flex items-center gap-2 text-xs sm:text-sm md:text-base">
            Explore the Bloom <span className="text-lg">↓</span>
          </button>
        </div>

        <div className="relative w-full px-4 sm:px-6 flex justify-center mt-12 md:mt-20 mb-4 inset-0 -bottom-20">
          <div 
            className="relative z-40 flex flex-col items-start justify-center px-6 py-4 w-[90%] md:min-w-[87%] min-h-[140px] md:min-h-[180px] rounded-[24px] md:rounded-[35px] backdrop-blur-md shadow-lg"
            style={{
              background: 'linear-gradient(200deg, rgba(203, 244, 244, 0.25) 26.89%, rgba(132, 214, 215, 0.4) 45.95%, rgba(191, 255, 255, 0.25) 86.85%)',
              border: '1px solid rgba(255, 255, 255, 0.2)'
            }}
          >
            <div className="flex flex-col md:flex-row items-center justify-between w-full gap-8 md:gap-4 text-[#124747] px-2 md:px-8 py-2">
              
              {/* Kiri: Info Penutupan */}
              <div className="flex flex-col items-center md:items-start text-center md:text-left">
                <p className="text-xs md:text-sm font-medium opacity-90 mb-2">Registration Closes In</p>
                <div className="flex items-center gap-3">
                  <Icon icon="mdi:clock-outline" className="text-4xl md:text-5xl text-[#124747]" />
                  <div className="flex flex-col">
                    <span className="font-extrabold text-sm md:text-lg">20 Agustus 2026</span>
                    <span className="font-bold text-xs md:text-sm">23.59 WIB</span>
                  </div>
                </div>
              </div>

              {/* Tengah: Countdown Boxes */}
              <div className="flex items-center gap-4 md:gap-6 mt-4 md:mt-0">
                {/* Hari */}
                <div className="flex flex-col items-center gap-2">
                  <div className="w-16 h-16 md:w-[85px] md:h-[85px] rounded-2xl md:rounded-[24px] bg-white/30 backdrop-blur-md border border-white/50 shadow-inner flex items-center justify-center">
                    <span className="text-3xl md:text-[40px] font-black text-[#124747] drop-shadow-sm leading-none">{timeLeft.days}</span>
                  </div>
                  <span className="text-[11px] md:text-sm font-bold tracking-wide">Days</span>
                </div>
                
                {/* Jam */}
                <div className="flex flex-col items-center gap-2">
                  <div className="w-16 h-16 md:w-[85px] md:h-[85px] rounded-2xl md:rounded-[24px] bg-white/30 backdrop-blur-md border border-white/50 shadow-inner flex items-center justify-center">
                    <span className="text-3xl md:text-[40px] font-black text-[#124747] drop-shadow-sm leading-none">{timeLeft.hours}</span>
                  </div>
                  <span className="text-[11px] md:text-sm font-bold tracking-wide">Hours</span>
                </div>

                {/* Menit */}
                <div className="flex flex-col items-center gap-2">
                  <div className="w-16 h-16 md:w-[85px] md:h-[85px] rounded-2xl md:rounded-[24px] bg-white/30 backdrop-blur-md border border-white/50 shadow-inner flex items-center justify-center">
                    <span className="text-3xl md:text-[40px] font-black text-[#124747] drop-shadow-sm leading-none">{timeLeft.minutes}</span>
                  </div>
                  <span className="text-[11px] md:text-sm font-bold tracking-wide">Minutes</span>
                </div>
              </div>

              {/* Kanan: Regist Button (berupa Icon & Text) */}
              <div className="flex items-center gap-6 md:gap-8 mt-4 md:mt-0">
                <div className="hidden md:block w-[2px] h-20 bg-[#124747]/30 rounded-full"></div>
                <a href="#" className="flex flex-col items-center gap-2 cursor-pointer hover:scale-105 transition-transform group">
                  <div className="w-16 h-16 md:w-[85px] md:h-[85px] rounded-2xl md:rounded-[24px] bg-white/30 backdrop-blur-md border border-white/50 shadow-inner flex items-center justify-center group-hover:bg-[#198182]/20 transition-colors">
                    <Icon icon="fa6-solid:person-swimming" className="text-3xl md:text-[40px] text-[#124747]" />
                  </div>
                  <span className="text-[11px] md:text-sm font-bold tracking-wide">Regist Now!</span>
                </a>
              </div>

            </div>
          </div>

          <div className="absolute -bottom-[120px] sm:-bottom-[200px] md:-bottom-[290px] inset-x-0 flex justify-center items-end z-10 pointer-events-none w-full">
            <Image
              src="/main/flower.png"
              alt="grass"
              width={1583}
              height={645}
              className="w-full h-auto object-cover object-bottom"
            />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          SECTION 2 — FOREST + KOLAM
      ═══════════════════════════════════════════════════ */}
      <section className="relative overflow-visible w-full mt-10 md:mt-0">
        <div className="relative w-full leading-[0]">
          <Image
            src="/main/forest.png"
            alt="forest"
            width={1659}
            height={1495}
            className="relative z-0 w-full h-auto object-cover object-bottom block"
          />
          <div className="absolute top-0 inset-x-0 z-20 pointer-events-none transform -translate-y-[20%] sm:-translate-y-[200px]">
            <Image
              src="/main/amplopp.png"
              alt="Amplop"
              width={1659}
              height={1495}
              className="w-full h-auto object-contain block"
            />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          SECTION 3 — KOLAM
      ═══════════════════════════════════════════════════ */}
      <section id="competition" className="relative z-40 w-full -mt-[10%] sm:-mt-[200px] md:-mt-[280px]">
        <div className="absolute -top-[40%] sm:-top-80 inset-x-0 z-10 pointer-events-none w-full">
          <Image
            src="/main/transition.png"
            alt="transition effect"
            width={2106}
            height={656}
            className="w-full h-auto object-cover object-top block transform scale-150 md:scale-200 origin-top"
          />
        </div>
        
        <Image
          src="/main/kolam.gif"
          alt="kolam swimming"
          width={1659}
          height={1495}
          className="w-full h-auto object-cover object-bottom block relative z-0"
          style={{
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 15%, black 85%, transparent 100%)',
            maskImage: 'linear-gradient(to bottom, transparent 0%, black 15%, black 85%, transparent 100%)',
          }}
        />

        <div className="absolute top-[25%] sm:top-[30%] inset-x-0 z-30 pointer-events-auto w-full overflow-hidden">
          
          <style>{`
            @keyframes marquee {
              0% { transform: translateX(0); }
              100% { transform: translateX(-50%); }
            }
            .animate-marquee {
              animation: marquee 30s linear infinite;
            }
            .animate-marquee:hover {
              animation-play-state: paused;
            }
          `}</style>

          <div className="w-full h-[500px] flex items-center relative">
            <div className="flex w-max animate-marquee">
              <ScatteredCards />
              <ScatteredCards />
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          SECTION 4 — MAP & TIMELINE (Fully Responsive)
      ═══════════════════════════════════════════════════ */}
      <section id="timeline" className="relative z-50 w-full -mt-[15%] sm:-mt-[300px] md:-mt-[400px]">
        <div className="relative w-full h-auto">
          <Image
            src="/main/map-timeline.png"
            alt="Map Timeline"
            width={1422}
            height={1205.61}
            className="w-full h-auto object-cover object-top block origin-top"
          />

          {/* Wrapper untuk Card-card agar flex/grid di mobile, berposisi absolute di desktop */}
          <div className="absolute inset-0 z-40 flex flex-col gap-6 p-4 md:p-0 md:block pointer-events-none">
            
            {/* CARD 1 — Tutup Pendaftaran */}
            <div className="relative md:absolute top-auto md:top-[50%] left-auto md:left-[28%] md:transform md:-translate-x-1/2 md:-translate-y-1/2 w-full max-w-[340px] sm:max-w-[420px] md:w-[450px] lg:w-[520px] mx-auto md:mx-0 pointer-events-auto">
              <div className="absolute -bottom-50 right-2 md:right-4 z-0 w-16 h-16 sm:w-24 sm:h-24 md:w-[120px] md:h-[120px]">
                <Image src="/main/icon-map.png" alt="Icon Map Center" width={120} height={120} className="w-full h-auto object-contain" />
              </div>
              <div 
                className="absolute -bottom-30 left-20 z-10 flex flex-col items-center text-center gap-2 sm:gap-4 backdrop-blur-md rounded-[20px] md:rounded-[26px] p-4 sm:p-6 md:p-[28px_31px]"
                style={{
                  background: 'linear-gradient(200deg, rgba(203, 244, 244, 0.4) 26.89%, rgba(132, 214, 215, 0.4) 45.95%, rgba(191, 255, 255, 0.4) 86.85%)', 
                  boxShadow: '0 20px 50px -10px rgba(0, 0, 0, 0.3)', border: '1px solid rgba(255, 255, 255, 0.45)'
                }} 
              >
                <p className="text-[#0D6768] font-semibold text-sm sm:text-base md:text-2xl tracking-wide">Pendaftaran</p>
                <p className="text-[#124747] font-bold text-base sm:text-lg md:text-2xl leading-tight">5 Juli - 20 Agustus<br/> 2026</p>
              </div>
            </div>
            
            {/* CARD 2 — Pendaftaran */}
            <div className="relative md:absolute top-auto md:top-[30%] left-auto md:left-[40%] md:transform md:-translate-x-1/2 md:-translate-y-1/2 w-full max-w-[340px] sm:max-w-[420px] md:w-[450px] lg:w-[520px] mx-auto md:mx-0 pointer-events-auto">
              <div className="absolute -bottom-50 right-2 md:right-4 z-0 w-16 h-16 sm:w-24 sm:h-24 md:w-[120px] md:h-[120px]">
                <Image src="/main/icon-map.png" alt="Icon Map Center" width={120} height={120} className="w-full h-auto object-contain" />
              </div>
              <div 
                className="absolute -bottom-30 left-20 z-10 flex flex-col items-center text-center gap-2 sm:gap-4 backdrop-blur-md rounded-[20px] md:rounded-[26px] p-4 sm:p-6 md:p-[28px_31px]"
                style={{
                  background: 'linear-gradient(200deg, rgba(203, 244, 244, 0.4) 26.89%, rgba(132, 214, 215, 0.4) 45.95%, rgba(191, 255, 255, 0.4) 86.85%)', 
                  boxShadow: '0 20px 50px -10px rgba(0, 0, 0, 0.3)', border: '1px solid rgba(255, 255, 255, 0.45)'
                }} 
              >
                <p className="text-[#0D6768] font-semibold text-2xl sm:text-base md:text-2xl tracking-wide">Tutup pendaftaran</p>
                <p className="text-[#124747] font-bold text-base sm:text-lg md:text-2xl leading-tight">20 Agustus 2026<br/> 23.59 WIB</p>
              </div>
            </div>

            {/* CARD 3 — Pelaksanaan Lomba */}
            <div className="relative md:absolute top-auto md:top-[30%] left-auto md:left-[70%] md:transform md:-translate-x-1/2 md:-translate-y-1/2 w-full max-w-[340px] sm:max-w-[420px] md:w-[450px] lg:w-[520px] mx-auto md:mx-0 pointer-events-auto">
              <div className="absolute -bottom-50 right-2 md:right-4 z-0 w-16 h-16 sm:w-24 sm:h-24 md:w-[120px] md:h-[120px]">
                <Image src="/main/icon-map.png" alt="Icon Map Center" width={120} height={120} className="w-full h-auto object-contain" />
              </div>
              <div 
                className="absolute -bottom-30 left-20 z-10 flex flex-col items-center text-center gap-2 sm:gap-4 backdrop-blur-md rounded-[20px] md:rounded-[26px] p-4 sm:p-6 md:p-[28px_31px]"
                style={{
                  background: 'linear-gradient(200deg, rgba(203, 244, 244, 0.4) 26.89%, rgba(132, 214, 215, 0.4) 45.95%, rgba(191, 255, 255, 0.4) 86.85%)', 
                  boxShadow: '0 20px 50px -10px rgba(0, 0, 0, 0.3)', border: '1px solid rgba(255, 255, 255, 0.45)'
                }} 
              >
                <p className="text-[#0D6768] font-semibold text-2xl sm:text-base md:text-2xl tracking-wide">Technical Meeting</p>
                <p className="text-[#124747] font-bold text-base sm:text-lg md:text-2xl leading-tight">28 Agustus 2026</p>
              </div>
            </div>

            {/* CARD 4 — Pelaksanaan Lomba */}
            <div className="relative md:absolute top-auto md:bottom-[40%] left-auto md:left-[60%] md:transform md:-translate-x-1/2 md:-translate-y-1/2 w-full max-w-[340px] sm:max-w-[420px] md:w-[450px] lg:w-[520px] mx-auto md:mx-0 pointer-events-auto">
              <div className="absolute -bottom-50 right-2 md:right-4 z-0 w-16 h-16 sm:w-24 sm:h-24 md:w-[120px] md:h-[120px]">
                <Image src="/main/icon-map.png" alt="Icon Map Center" width={120} height={120} className="w-full h-auto object-contain" />
              </div>
              <div 
                className="absolute -bottom-30 left-20 z-10 flex flex-col items-center text-center gap-2 sm:gap-4 backdrop-blur-md rounded-[20px] md:rounded-[26px] p-4 sm:p-6 md:p-[28px_31px]"
                style={{
                  background: 'linear-gradient(200deg, rgba(203, 244, 244, 0.4) 26.89%, rgba(132, 214, 215, 0.4) 45.95%, rgba(191, 255, 255, 0.4) 86.85%)', 
                  boxShadow: '0 20px 50px -10px rgba(0, 0, 0, 0.3)', border: '1px solid rgba(255, 255, 255, 0.45)'
                }} 
              >
                <p className="text-[#0D6768] font-semibold text-2xl sm:text-base md:text-2xl tracking-wide">Pelaksanaan Lomba</p>
                <p className="text-[#124747] font-bold text-base sm:text-lg md:text-2xl leading-tight">29 Agustus 2026</p>
              </div>
            </div>
          </div>
        </div>

        {/* Judul Gambar Timeline di Atas */}
        <div className="absolute top-4 left-4 sm:top-10 sm:left-10 md:top-20 md:left-20 z-10 w-[40%] max-w-[350px]">
          <Image
            src="/main/timeline-GSC-assets.png"
            alt="Timeline Assets"
            width={755.16}
            height={214}
            className="w-full h-auto object-contain"
          />
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          SECTION 5 — MOUNTAIN (3 Assets Berjejer Kiri-Kanan)
      ═══════════════════════════════════════════════════ */}
      <section className="relative z-40 w-full -mt-[0%] sm:-mt-[200px] md:-mt-[400px]">
        {/* Anchor point buatan agar saat scroll via navbar halamannya agak lebih tinggi */}
        <div  className="absolute -top-[100px] sm:-top-[200px] md:-top-[250px] left-0 w-full h-[10px] pointer-events-none" />
        
        <div>
          <Image
            src="/main/mountain.png"
            alt="mountain"
            width={1422}
            height={1205.61}
            className="w-full h-auto object-cover object-top block"
          />
        </div>
        <div className="absolute top-[15%] sm:top-24 md:top-40 right-0 w-[45%] max-w-[320px] md:max-w-[550px]">
          <Image 
            src="/main/swimeye-text.png"
            alt="mountain text"
            width={558.88}
            height={214.12}
            className="w-full h-auto object-contain"
          />
        </div>

        {/* 💡 MODIFIKASI: 3 Asset Gambar Berjejer Kanan & Kiri (Memiliki Gap & Bleeding) */}
        <div id="swimeye" className=" absolute inset-x-0 top-[35%] md:top-[25%] flex flex-col justify-center items-center z-10 w-full overflow-visible" style={{ perspective: '1200px' }}>
          <div className="flex flex-col md:flex-row justify-center items-center w-full md:min-w-[130vw] lg:min-w-[150vw] gap-10 md:gap-24 lg:gap-32" style={{ transformStyle: 'preserve-3d' }}>
            
            {/* Gambar 1 (Kiri - Miring ke Kanan, Didorong ke Kiri) */}
            <div 
              className="bg-white/30 backdrop-blur-md p-2 md:p-4 rounded-3xl border border-white/20 shadow-lg pointer-events-auto transition-transform hover:scale-[1.05] z-10 hidden md:block"
              style={{ transform: 'rotateY(35deg) scale(1.1) translateX(-5%)' }}
            >
              <Image 
                src="/main/asset_gambar1.png"
                alt="Asset Gambar 1"
                width={700}
                height={400}
                className="rounded-2xl object-cover" 
              />
            </div>

            {/* Gambar 2 (Tengah - Diperbesar) */}
            <div 
              className="bg-white/30 backdrop-blur-md p-2 md:p-4 rounded-3xl border border-white/20 shadow-2xl pointer-events-auto transition-transform  z-30 w-[95%] md:w-auto"
              
            >
              <Image 
                src="/main/asset_gambar1.png"
                alt="Asset Gambar 2"
                width={700}
                height={400}
                className="rounded-2xl object-cover" 
              />
            </div>

            {/* Gambar 3 (Kanan - Miring ke Kiri, Didorong ke Kanan) */}
            <div 
              className="bg-white/30 backdrop-blur-md p-2 md:p-4 rounded-3xl border border-white/20 shadow-lg pointer-events-auto transition-transform hover:scale-[1.05] z-10 hidden md:block"
              style={{ transform: 'rotateY(-35deg) scale(1.1) translateX(5%)' }}
            >
              <Image 
                src="/main/asset_gambar1.png"
                alt="Asset Gambar 3"
                width={700}
                height={400}
                className="rounded-2xl object-cover" 
              />
            </div>

          </div>
          
          <p 
            className="mt-8 md:mt-16 px-4 max-w-4xl z-20"
            style={{
              textAlign: 'center',
              textShadow: '0 4px 68.9px #FFCF66, 0 4px 38.2px #7C5500',
              WebkitTextStrokeWidth: '0.5px',
              WebkitTextStrokeColor: 'rgba(201, 140, 7, 0.50)',
              fontFamily: '"Instrument Sans", sans-serif',
              fontSize: '28px',
              fontStyle: 'normal',
              fontWeight: 600,
              lineHeight: 'normal',
              background: 'linear-gradient(146deg, #FFF0D1 48.69%, #FFEABB 113.58%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Relive the excitement of Gadjah Mada Swimming Competition through the blooming journey of myriad Indonesian swimmers!
          </p>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          SECTION 6 — LIGHT, MAIN CARD, FAQ, & FOOTER
      ═══════════════════════════════════════════════════ */}
      <section id="faq" className="relative z-50 w-full min-h-[85vw] 2xl:min-h-[1200px] -mt-[15%] sm:-mt-[200px] md:-mt-[400px] flex flex-col items-center">
        
        {/* Pembungkus Konten Atas (Headline & FAQ) agar tetap presisi memiliki padding kiri-kanan */}
        <div className="w-full max-w-[1400px] px-4 flex flex-col items-center">
          
          {/* Efek Cahaya Latar Belakang */}
          <div className="absolute inset-x-0 -top-10 sm:-top-30 bottom-0 pointer-events-none z-20">
            <Image
              src="/main/light.png"
              alt="light effect"
              fill
              className="object-cover object-top"
            />
          </div>

          {/* 💳 CARD GLASS 1: HEADLINE & TOMBOL */}
          <div 
            className="relative w-[95%] md:w-[80%] max-w-[1120px] -mt-12 md:-mt-20 py-6 px-4 md:py-10 md:px-12 backdrop-blur-md flex flex-col items-center justify-center overflow-hidden z-30 rounded-[20px] md:rounded-[26px]"
            style={{
              background: 'linear-gradient(200deg, rgba(203, 244, 244, 0.4) 26.89%, rgba(132, 214, 215, 0.4) 45.95%, rgba(191, 255, 255, 0.4) 86.85%)', 
              boxShadow: '0 20px 50px -10px rgba(0, 0, 0, 0.3)',
              border: '1px solid rgba(255, 255, 255, 0.45)', 
            }}
          >
            <div className="relative w-full max-w-[1017px] h-[60px] sm:h-[120px] md:h-[214px] mb-4 mt-2">
              <Image 
                src="/main/text-headline-.png"
                alt="Text Headline"
                fill
                className="object-contain" 
                sizes="(max-width: 768px) 100vw, 1000px"
                priority
              />
            </div>

            <p className="text-[#124747] text-center font-semibold text-xs sm:text-sm md:text-base max-w-2xl mx-auto mb-6 md:mb-8 leading-relaxed">
              The lanes are set for your best performance. 
              Be part of Gadjah Mada Swimming Competition alongside a myriad of swimmers from across Indonesia. 
              Secure your spot today, access the official guidebook, and let your journey bloom.
            </p>
                
            <div className="flex flex-col sm:flex-row justify-center gap-4 w-full sm:w-auto z-40">
              <a 
                href="https://bit.ly/GuideBookGSC2026"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-6 py-3 text-white font-semibold text-xs sm:text-sm md:text-base transition-transform hover:scale-105 active:scale-95"
                style={{
                  borderRadius: '11.52px',
                  border: '1.44px solid var(--text-gradasi, #2DACAD)',
                  background: 'var(--button-color-fix, linear-gradient(182deg, #2DACAD 49.83%, #124747 114.51%))',
                  boxShadow: '0 5.76px 5.76px 0 rgba(0, 0, 0, 0.10)'
                }}
              >
                <Icon icon="mdi:file-document-outline" className="text-xl sm:text-2xl" />
                GSC Guidebook
              </a>
              <button
                className="flex items-center justify-center gap-2 px-6 py-3 text-white font-semibold text-xs sm:text-sm md:text-base transition-transform hover:scale-105 active:scale-95"
                style={{
                  borderRadius: '11.52px',
                  border: '1.44px solid var(--text-gradasi, #2DACAD)',
                  background: 'var(--button-color-fix, linear-gradient(182deg, #2DACAD 49.83%, #124747 114.51%))',
                  boxShadow: '0 5.76px 5.76px 0 rgba(0, 0, 0, 0.10)'
                }}
              >
                Register Now!
                <Icon icon="mdi:arrow-right" className="text-xl sm:text-2xl" />
              </button>
                </div>

                
          </div>


          {/* 💳 CARD GLASS 2: FAQ ACCORDION */}
          <div className="relative w-full max-w-[1000px] mt-20 md:mt-40 py-10 px-2 sm:px-6 md:px-12 flex flex-col items-center justify-center overflow-visible z-40 mb-20 pointer-events-auto">
            
            {/* Asset Kertas - Diatur secara Absolute */}
            <Image 
                src="/main/paper-1.png"
                alt="Paper Background"
                width={1100}
                height={800}
                className="absolute z-0 object-contain pointer-events-none" 
                style={{
                  // Silakan atur posisi kertas secara bebas di sini:
                  top: '-60%',
                  left: '50%',
                  transform: 'translateX(-20%) translateY(10%)',
                  width: '80%',
                  height: '80%',
                  maxWidth: 'none'
                }}
                priority
            />

            <Image 
                src="/main/paper-3.png"
                alt="Paper Background"
                width={1100}
                height={800}
                className="absolute z-0 object-contain pointer-events-none" 
                style={{
                  // Silakan atur posisi kertas secara bebas di sini:
                  top: '10%',
                  left: '-10%',
                  transform: 'translateX(-20%) translateY(10%)',
                  width: '90%',
                  height: '90%',
                  maxWidth: 'none'
                }}
                priority
            />

             <Image 
                src="/main/paper-4.png"
                alt="Paper Background"
                width={1100}
                height={800}
                className="absolute z-0 object-contain pointer-events-none" 
                style={{
                  // Silakan atur posisi kertas secara bebas di sini:
                  top: '20%',
                  right: '-50%',
                  transform: 'translateX(-20%) translateY(10%)',
                  width: '90%',
                  height: '90%',
                  maxWidth: 'none'
                }}
                priority
            />

            <Image 
                src="/main/FAQ-paper.png"
                alt="Paper Background"
                width={1100}
                height={800}
                className="absolute z-0 object-contain pointer-events-none" 
                style={{
                  // Silakan atur posisi kertas secara bebas di sini:
                  top: '-60%',
                  left: '-20%',
                  transform: 'translateX(0%) translateY(20%)',
                  width: '90%',
                  height: '90%',
                  maxWidth: 'none'
                }}
                priority
            />

            <Image 
                src="/main/paper-2.png"
                alt="Paper Background 2"
                width={1100}
                height={800}
                className="absolute z-0 object-contain pointer-events-none" 
                style={{
                  // Silakan atur posisi kertas secara bebas di sini:
                  top: '0%',
                  right: '-45%',
                  transform: 'translateX(0%) translateY(-30%)',
                  width: '90%',
                  height: '90%',
                  maxWidth: 'none'
                }}
                priority
            />

            <div className="relative z-10 w-full flex flex-col gap-4 h-[850px] md:h-[950px]">
              {FAQ_DATA.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div key={index} className="w-full flex flex-col">
                    <button
                      onClick={() => toggleFaq(index)}
                      className="w-full flex items-center justify-between text-left px-4 py-3 sm:px-6 sm:py-4 bg-[#cbefef]/60 hover:bg-[#84d6d7]/50 transition-all duration-300 border border-white/40 shadow-sm"
                      style={{
                        borderRadius: isOpen ? '14px 14px 0px 0px' : '14px',
                      }}
                    >
                      <span className="text-[#124747] font-bold text-xs sm:text-sm md:text-base pr-4">
                        {faq.question}
                      </span>
                      <Icon 
                        icon="ep:arrow-up-bold" 
                        className={`text-[#124747] text-base md:text-lg transition-transform duration-300 shrink-0 ${isOpen ? 'rotate-0' : 'rotate-180'}`} 
                      />
                    </button>

                    <div
                      className="overflow-hidden transition-all duration-300 ease-in-out border-x border-b border-white/20 backdrop-blur-sm"
                      style={{
                        maxHeight: isOpen ? '300px' : '0px',
                        opacity: isOpen ? 1 : 0,
                        borderRadius: '0px 0px 14px 14px',
                        background: 'linear-gradient(135deg, rgba(203, 244, 244, 0.15) 0%, rgba(191, 255, 255, 0.2) 100%)',
                      }}
                    >
                      <div className="p-4 sm:p-6 text-[#165252] font-semibold text-xs sm:text-sm md:text-base leading-relaxed">
                        {faq.answer}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════
            FOOTER 
            (Sekarang relative w-full dan memiliki mt-20 agar memberi jarak setelah FAQ)
        ═══════════════════════════════════════════════════ */}
        <footer 
          className="relative w-full px-6 sm:px-12 md:px-20 pt-10 pb-8 mt-auto z-50"
          style={{
            borderRadius: '60px 60px 0 0',
            background: 'linear-gradient(8deg, #124747 -4.1%, #2DACAD 113.94%)',
            boxShadow: '0 -32px 61.2px 0 rgba(201, 140, 7, 0.25)'
          }}
        >
            
          {/* Top Section */}
          <div className="flex flex-col gap-y-1 sm:gap-y-2 mb-12 sm:mb-20">
            <h2 className="text-[#F4C553] font-serif font-bold text-[22px] sm:text-3xl md:text-[34px] tracking-wide">
              Gadjah Mada Swimming Competition 2026
            </h2>
            <p className="text-[#F4C553] text-xs sm:text-sm font-medium opacity-95">
              © 2026 GSC. All rights reserved.
            </p>
          </div>

          {/* Bottom Section */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-y-6">
            
            {/* Social Tags */}
            <div className="flex items-center gap-x-6 sm:gap-x-8">
              <a href="https://instagram.com/ukmrenang_ugm" target="_blank" rel="noopener noreferrer" className="flex items-center gap-x-2 text-[#F4C553] hover:opacity-80 transition-opacity">
                <Icon icon="mdi:instagram" className="text-[26px] sm:text-[32px]" />
                <span className="font-bold text-sm sm:text-base">ukmrenang_ugm</span>
              </a>
              <a href="https://instagram.com/gsc_ugm" target="_blank" rel="noopener noreferrer" className="flex items-center gap-x-2 text-[#F4C553] hover:opacity-80 transition-opacity">
                <Icon icon="mdi:instagram" className="text-[26px] sm:text-[32px]" />
                <span className="font-bold text-sm sm:text-base">gsc_ugm</span>
              </a>
            </div>

            {/* Right Icons */}
            <div className="flex items-center gap-x-4 sm:gap-x-6 text-[#F4C553]">
              <a href="#" className="hover:opacity-80 transition-opacity">
                <Icon icon="simple-icons:linktree" className="text-[22px] sm:text-[26px]" />
              </a>
              <a href="#" className="hover:opacity-80 transition-opacity">
                <Icon icon="ic:baseline-tiktok" className="text-[24px] sm:text-[28px]" />
              </a>
              <a href="#" className="hover:opacity-80 transition-opacity">
                <Icon icon="mdi:whatsapp" className="text-[26px] sm:text-[30px]" />
              </a>
              <a href="#" className="hover:opacity-80 transition-opacity">
                <Icon icon="mdi:email" className="text-[26px] sm:text-[30px]" />
              </a>
            </div>
            
          </div>
        </footer>
      </section>
    </div>
  )
}