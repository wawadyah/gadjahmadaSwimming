import React from 'react'
import Navbar from '@/components/navbar'
import Image from 'next/image'

export default function LandingPage() {
  return (
    <div className="relative w-full font-sans overflow-x-hidden bg-[#FFF1AA]">
      <Navbar />

      {/* ═══════════════════════════════════════════════════
          SECTION 1 — HERO
          Catatan: overflow-hidden DIHAPUS agar gambar lily bisa tembus ke bawah
      ═══════════════════════════════════════════════════ */}
      <section
        className="relative w-full min-h-screen flex flex-col items-center justify-between pb-0 z-20"
        style={{
          background: 'linear-gradient(180deg,#83A0FF 12%,#AACDF0 17%,#B9DDEA 21%,#E2E2D9 25%,#FBE5CE 31%,#FFF1AA 39%,#FEF0B5 67%,#FAF4DA 76%)'
        }}
      >
        {/* Clouds — centered, fixed 700px */}
        <div className="absolute top-8 inset-x-0 flex justify-center z-0 pointer-events-none overflow-hidden h-full w-full">
          <Image
            src="/main/cloud.png"
            alt="Clouds"
            width={1576}
            height={635}
            className="object-contain opacity-90"
            priority
          />
        </div>

        {/* ── Main Text + Subtitle + Button ── */}
        <div className="relative z-40 flex flex-col items-center justify-center px-4 text-center mt-16 md:mt-32 w-full">
          <Image
            src="/main/text-main.png"
            alt="Lives your strokes in a field of flowers"
            width={800}
            height={300}
            className="w-[90%] max-w-[800px] h-auto object-contain mb-6 drop-shadow-md"
            priority
          />

          <p className="max-w-2xl text-[#124747] font-semibold text-sm md:text-base lg:text-lg mb-8 leading-relaxed">
            Gadjah Mada Swimming Competition 2026 invites you to celebrate your
            passion in the pool. Let&apos;s unfold the journey ahead.
          </p>

          <button className="bg-[#198182] hover:bg-[#126162] text-white px-8 py-3 rounded-lg font-semibold shadow-[0_4px_10px_rgba(25,129,130,0.3)] transition-transform hover:-translate-y-1 flex items-center gap-2">
            Explore the Bloom <span className="text-xl">↓</span>
          </button>
        </div>

        {/* ── Water-lily flowers layer ── 
            💡 z-10 agar berada di paling belakang dari Card dan Teks utama */}
        <div className="absolute -bottom-[450px] inset-x-0 flex justify-center items-end z-10 pointer-events-none h-[250px]">
          <Image
            src="/main/flower.png"
            alt="grass"
            width={1583}
            height={645}
            className="absolute bottom-0 left-0 opacity-80 object-contain"
          />
        </div>

        {/* ── Amplop layer ── 
            💡 z-20 agar berada di atas flower (z-10) dan di bawah card (z-30) */}
        {/* ── Amplop layer ── 
    💡 Perbaikan 1: Mengubah max-w-4xl menjadi max-w-none atau max-w-[1270px] agar menampung ukuran asli */}
          <div className="absolute -bottom-[1050px] left-1/2 transform -translate-x-1/2 z-20 flex flex-col items-center justify-center w-full max-w-none">
            
            {/* ── 3 Container Wadah Gambar ── */}
            <div className="flex flex-row flex-wrap justify-center z-30 w-full">
              <Image
                src="/main/paper.png"
                alt="grass"
                width={729.96}
                height={884.56}
                className="absolute top-60 right-10 object-contain"
              />

              <Image
                src="/main/potret1.png"
                alt="grass"
                width={587.06}
                height={628.2}
                className="absolute top-60 left-10 object-contain"
              />


              <Image
                src="/main/potret2.png"
                alt="grass"
                width={587.06}
                height={628.2}
                className="absolute top-70 left-10 object-contain"
              />

              <Image
                src="/main/kotak1.png"
                alt="grass"
                width={749.84}
                height={524.34}
                className="absolute bottom-12 left-6 object-contain"
              />

              <Image
                src="/main/kotak2.png"
                alt="grass"
                width={749.84}
                height={524.34}
                className="absolute -bottom-8 right-8 object-contain"
              />
            </div>

            {/* 💡 Perbaikan 2: Menambahkan unit 'px' di dalam kurung siku kelas Tailwind */}
            <Image
              src="/main/amplop.png"
              alt="Amplop"
              width={1269.72}
              height={1179}
              className="w-full md:w-[1269.72px] md:h-[1179px] h-auto object-contain"
            />
          </div>

        {/* ── 💡 GLASS COUNTDOWN CARD (85% LEBAR BROWSER) ──
            Menggunakan w-[85%] untuk lebar dinamis, dikombinasikan dengan max-w-[1277px] */}
        <div 
          className="absolute -bottom-[200px] left-1/2 transform -translate-x-1/2 z-30 flex flex-col items-start gap-[10px] px-10 py-5 w-[85%] max-w-[1277px] min-h-[242px] rounded-[50px] backdrop-blur-md"
          style={{
            display: 'flex',
            height: '242px',
            padding: '20px 40px',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: '10px',
            borderRadius: '50px',
            background: 'linear-gradient(200deg, rgba(203, 244, 244, 0.25) 26.89%, rgba(132, 214, 215, 0.25) 45.95%, rgba(191, 255, 255, 0.25) 86.85%)',
            boxShadow: '0 4px 4px 0 rgba(0, 0, 0, 0.25)',
            border: '1px solid rgba(255, 255, 255, 0.2)'
          }}
        >
          {/* Konten Di Dalam Card (Dengan Ikon let-icon dan fa-swimmer) */}
          <div className="flex items-center gap-5 text-[#124747] w-full h-full">
            <div className="p-4 bg-[#198182]/20 rounded-full flex items-center justify-center">
              <svg className="w-12 h-12 fill-current" viewBox="0 0 640 512" xmlns="http://www.w3.org/2000/svg">
                <path d="M528 128a48 48 0 1 0 -48-48 48 48 0 0 0 48 48zm-166.5 73.3a64 64 0 0 0 -61.2-46.3c-23.7 0-45.2 13-55.7 34l-31.5 63a32 32 0 1 0 57.2 28.6l17-34 38.6 30c14.2 11.1 32 17.4 50.4 17.4h67.7l54.8 54.8c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-73.4-73.4zm-147 167c-12.7-5.3-27.1-1.2-35.3 9.7l-48 64c-12 16-8.8 38.6 7.2 50.7s38.6 8.8 50.7-7.2l35.1-46.8 53.6 15.3c15.6 4.5 32.2-2.5 39.7-17l21.2-41.2c-15.1-1.6-30.2-7.3-43-17.1zm331 43.1a254 254 0 0 1 -182-.2 16 16 0 0 0 -13 29.2A286.2 286.2 0 0 0 559 441a16 16 0 0 0 13.5-28.9l-11-5.7zm65-11.4a16 16 0 0 0 -22-6.5l-20.7 11.5A318.5 318.5 0 0 1 200.7 400l-20.1-9a16 16 0 1 0 -13.2 29.2l20.1 9a350.5 350.5 0 0 0 414.8-12.3l20.7-11.5a16 16 0 0 0 6.5-22z"/>
              </svg>
            </div>
            <div>
              <h4 className="font-bold text-xl">Gadjah Mada Swimming Competition 2026</h4>
              <p className="text-sm opacity-90 font-medium">Let&apos;s unfold the journey ahead in the field of flowers.</p>
            </div>
          </div>
        </div>

        {/* Spacer bawah tetap dipertahankan */}
        <div className="h-24 md:h-40 w-full" />
      </section>

      {/* ═══════════════════════════════════════════════════
          SECTION 2 — FOREST
      ═══════════════════════════════════════════════════ */}
      <section className="relative w-full bg-[#FFF1AA] pt-[80px] z-0" style={{ minHeight: '1459px' }}>
        {/* Forest image pinned to top */}
        <div className="absolute top-0 inset-x-0 flex justify-center pointer-events-none z-0">
          <Image
            src="/main/forest.png"
            alt="Forest Background"
            width={1659}
            height={1459}
            className="w-full h-auto object-contain object-top"
            quality={100}
          />
        </div>

        {/* Bottom fade-to-yellow overlay */}
        <div
          className="absolute bottom-0 left-0 w-full h-48 z-10 pointer-events-none"
          style={{ background: 'linear-gradient(to bottom, transparent, #FFF1AA)' }}
        />

        {/* Section 2 content area */}
        <div className="relative z-20 flex flex-col items-center justify-center w-full min-h-[700px] p-8">
          {/* Future Competition content */}
        </div>
      </section>

      {/* SECTION 3, 4, 5 tetap di bawahnya seperti semula... */}
    </div>
  )
}