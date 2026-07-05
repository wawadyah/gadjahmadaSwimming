import React from 'react'
import Navbar from '@/components/navbar'
import Image from 'next/image'
import RahasiaCarousel from '@/components/RahasiaCarousel'
import MountainCarousel from '@/components/MountainCarousel'

export default function LandingPage() {
  return (
    <div className="relative w-full font-sans overflow-x-hidden bg-[#FFF1AA]">
      <Navbar />

      {/* ═══════════════════════════════════════════════════
          SECTION 1 — HERO
      ═══════════════════════════════════════════════════ */}
      <section
        className="relative w-full h-screen max-h-[900px] flex flex-col items-center justify-between pt-24 pb-12 z-40 overflow-visible"
        style={{
          background: 'linear-gradient(180deg,#83A0FF 12%,#AACDF0 17%,#B9DDEA 21%,#E2E2D9 25%,#FBE5CE 31%,#FFF1AA 39%,#FEF0B5 67%,#FAF4DA 76%)'
        }}
      >
        {/* Clouds Background */}
        <div className="absolute top-4 inset-x-0 flex justify-center z-0 pointer-events-none h-full w-full">
          <Image
            src="/main/cloud.png"
            alt="Clouds"
            width={1436}
            height={635}
            className="object-contain opacity-90 "
            priority
          />
        </div>

        {/* ── Main Text + Subtitle + Button ── */}
        <div className="relative z-50 flex flex-col items-center justify-center px-4 text-center w-full mt-4">
          <Image
            src="/main/text-main.png"
            alt="Lives your strokes in a field of flowers"
            width={922.86}
            height={256}
            className="w-[85%] max-w-[720px] h-auto object-contain mb-4 drop-shadow-md"
            priority
          />

          <p className="max-w-xl text-[#124747] font-semibold text-sm md:text-base mb-6 leading-relaxed">
            Gadjah Mada Swimming Competition 2026 invites you to celebrate your
            passion in the pool. Let&apos;s unfold the journey ahead.
          </p>

          <button className="bg-[#198182] hover:bg-[#126162] text-white px-4 py-2 rounded-lg font-semibold shadow-[0_4px_10px_rgba(25,129,130,0.3)] transition-transform hover:-translate-y-1 flex items-center gap-2 text-sm md:text-base">
            Explore the Bloom <span className="text-lg">↓</span>
          </button>
        </div>

        {/* ── 📦 KONTEN CONTAINER BAWAH ── */}
        <div className="relative w-full px-6 z-50 flex justify-center mt-auto mb-4">
          {/* ── 💳 LAYER 3: GLASS CARD ── */}
          <div 
            className="relative z-30 flex flex-col items-start justify-center px-8 py-4 min-w-[87%] min-h-[180px] mt-4 rounded-[35px] backdrop-blur-md shadow-lg"
            style={{
              background: 'linear-gradient(200deg, rgba(203, 244, 244, 0.25) 26.89%, rgba(132, 214, 215, 0.25) 45.95%, rgba(191, 255, 255, 0.25) 86.85%)',
              border: '1px solid rgba(255, 255, 255, 0.2)'
            }}
          >
            <div className="flex items-center gap-5 text-[#124747] w-full">
              <div className="p-3 bg-[#198182]/20 rounded-full flex items-center justify-center shrink-0">
                <svg className="w-10 h-10 fill-current" viewBox="0 0 640 512" xmlns="http://www.w3.org/2000/svg">
                  <path d="M528 128a48 48 0 1 0 -48-48 48 48 0 0 0 48 48zm-166.5 73.3a64 64 0 0 0 -61.2-46.3c-23.7 0-45.2 13-55.7 34l-31.5 63a32 32 0 1 0 57.2 28.6l17-34 38.6 30c14.2 11.1 32 17.4 50.4 17.4h67.7l54.8 54.8c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-73.4-73.4zm-147 167c-12.7-5.3-27.1-1.2-35.3 9.7l-48 64c-12 16-8.8 38.6 7.2 50.7s38.6 8.8 50.7-7.2l35.1-46.8 53.6 15.3c15.6 4.5 32.2-2.5 39.7-17l21.2-41.2c-15.1-1.6-30.2-7.3-43-17.1zm331 43.1a254 254 0 0 1 -182-.2 16 16 0 0 0 -13 29.2A286.2 286.2 0 0 0 559 441a16 16 0 0 0 13.5-28.9l-11-5.7zm65-11.4a16 16 0 0 0 -22-6.5l-20.7 11.5A318.5 318.5 0 0 1 200.7 400l-20.1-9a16 16 0 1 0 -13.2 29.2l20.1 9a350.5 350.5 0 0 0 414.8-12.3l20.7-11.5a16 16 0 0 0 6.5-22z"/>
                </svg>
              </div>
              <div>
                <h4 className="font-bold text-lg">Gadjah Mada Swimming Competition 2026</h4>
                <p className="text-xs opacity-90 font-medium">Let&apos;s unfold the journey ahead in the field of flowers.</p>
              </div>
            </div>
          </div>

          {/* ── 🌸 LAYER 1: FLOWER BACKGROUND ── */}
          <div className="absolute -bottom-[290px] inset-x-0 flex justify-center items-end z-0 pointer-events-none w-full">
            <Image
              src="/main/flower.png"
              alt="grass"
              width={1583}
              height={645}
              className="w-full h-full object-cover object-bottom"
            />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          SECTION 2 — FOREST + KOLAM
      ═══════════════════════════════════════════════════ */}
      <section className="relative z-30 overflow-visible w-full">
        <div className="relative w-full leading-[0] font-size-[0]">
          <Image
            src="/main/forest.png"
            alt="forest"
            width={1659}
            height={1495}
            className="w-full h-auto object-cover object-bottom block"
          />
          {/* ── ✉️ LAYER 2: AMPLOP ── */}
          <div className="absolute top-0 inset-x-0 z-20 pointer-events-none transform -translate-y-[200px]">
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
      <section className="relative z-40 w-full -mt-[100px] sm:-mt-[200px] md:-mt-[280px]">
        <div className="absolute -top-80 inset-x-0 z-10 pointer-events-none w-full">
          <Image
            src="/main/transition.png"
            alt="transition effect"
            width={2106}
            height={656}
            className="w-full h-auto object-cover object-top block transform scale-200 origin-top"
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

        <div className="absolute top-[30%] inset-x-0 z-30 pointer-events-auto w-full">
          <RahasiaCarousel />
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          SECTION 4 — MAP & TIMELINE (Ikon Map Diletakkan di Sini)
      ═══════════════════════════════════════════════════ */}
      <section className="relative z-50 w-full -mt-[100px] sm:-mt-[300px] md:-mt-[400px]">
        {/* Kontainer Relatif khusus untuk Peta agar koordinat tengahnya akurat */}
        <div className="relative w-full h-auto">
          <Image
            src="/main/map-timeline.png"
            alt="Map Timeline"
            width={1422}
            height={1205.61}
            className="w-full h-auto object-cover object-top block origin-top"
          />

          {/* 📍 ICON MAP (Tepat di Tengah-Tengah Gambar Peta) */}
        {/* ── 🌍 KONTAINER UTAMA (Pusat Koordinat di Atas Peta) ── */}
        {/* Lebar dinaikkan sedikit ke 520px agar memberi ruang ekor ikon di kanan bawah */}
            <div className="absolute top-[50%] left-[28%] transform -translate-x-1/2 -translate-y-1/2 z-40 w-[520px] h-[300px]">

            {/* 📍 LAYER 1: ICON MAP (Dipatok di kanan bawah kontainer) */}
            <div className="absolute bottom-0 right-4 z-0 w-[120px] h-[120px] ">
                <Image 
                src="/main/icon-map.png"
                alt="Icon Map Center"
                width={120}
                height={120}
                className="w-full h-auto object-contain"
                />
            </div>

            {/* 💳 LAYER 2: GLASS CARD (Dipatok di kiri atas kontainer, menimpa ikon) */}
            <div 
                className="absolute top-15 left-40 z-10 flex  flex-col items-center text-center gap-4 backdrop-blur-md"
                style={{
                borderRadius: '26px',
                padding: '28px 31px', 
                background: 'linear-gradient(200deg, rgba(203, 244, 244, 0.4) 26.89%, rgba(132, 214, 215, 0.4) 45.95%, rgba(191, 255, 255, 0.4) 86.85%)', 
                boxShadow: '0 20px 50px -10px rgba(0, 0, 0, 0.3)',
                border: '1px solid rgba(255, 255, 255, 0.45)', 
                }} 
            >
                <p className="text-[#0D6768] font-semibold text-xl tracking-wide uppercase">Tutup Pendaftaran</p>
                <p className="text-[#124747] font-bold text-2xl leading-tight">20 Agustus 2026 <br/> 23:59 WIB</p>
            </div>

            </div>
            
        <div className="absolute top-[15%] right-0 transform -translate-x-1/2 -translate-y-1/2 z-40 w-[520px] h-[300px]">

            {/* 📍 LAYER 1: ICON MAP (Dipatok di kanan bawah kontainer) */}
            <div className="absolute -bottom-50 left-70 z-0 w-[120px] h-[120px] ">
                <Image 
                src="/main/icon-map.png"
                alt="Icon Map Center"
                width={120}
                height={120}
                className="w-full h-auto object-contain"
                />
            </div>

            {/* 💳 LAYER 2: GLASS CARD (Dipatok di kiri atas kontainer, menimpa ikon) */}
            <div 
                className="absolute -bottom-30 left-10 z-10 flex  flex-col items-center text-center gap-4 backdrop-blur-md"
                style={{
                borderRadius: '26px',
                padding: '28px 31px', 
                background: 'linear-gradient(200deg, rgba(203, 244, 244, 0.4) 26.89%, rgba(132, 214, 215, 0.4) 45.95%, rgba(191, 255, 255, 0.4) 86.85%)', 
                boxShadow: '0 20px 50px -10px rgba(0, 0, 0, 0.3)',
                border: '1px solid rgba(255, 255, 255, 0.45)', 
                }} 
            >
                <p className="text-[#0D6768] font-semibold text-xl tracking-wide uppercase">Pendaftaran</p>
                <p className="text-[#124747] font-bold text-2xl leading-tight">5 Juli - 20 Agustus 2026<br/> 23:59 WIB</p>
            </div>


    
        </div>

        <div className="absolute bottom-[35%] right-0 transform -translate-x-1/2 -translate-y-1/2 z-40 w-[520px] h-[300px]">

            {/* 📍 LAYER 1: ICON MAP (Dipatok di kanan bawah kontainer) */}
            <div className="absolute -bottom-50 left-70 z-0 w-[120px] h-[120px] ">
                <Image 
                src="/main/icon-map.png"
                alt="Icon Map Center"
                width={120}
                height={120}
                className="w-full h-auto object-contain"
                />
            </div>

            {/* 💳 LAYER 2: GLASS CARD (Dipatok di kiri atas kontainer, menimpa ikon) */}
            <div 
                className="absolute -bottom-30 left-10 z-10 flex  flex-col items-center text-center gap-4 backdrop-blur-md"
                style={{
                borderRadius: '26px',
                padding: '28px 31px', 
                background: 'linear-gradient(200deg, rgba(203, 244, 244, 0.4) 26.89%, rgba(132, 214, 215, 0.4) 45.95%, rgba(191, 255, 255, 0.4) 86.85%)', 
                boxShadow: '0 20px 50px -10px rgba(0, 0, 0, 0.3)',
                border: '1px solid rgba(255, 255, 255, 0.45)', 
                }} 
            >
                <p className="text-[#0D6768] font-semibold text-xl tracking-wide uppercase">Pelaksanaan Lomba</p>
                <p className="text-[#124747] font-bold text-2xl leading-tight">29 Agustus 2026</p>
                <p className='text-[##124747] font-medium'>Kolam Renang Tirta <br/> Krida, Yogyakarta</p>
            </div>


    
        </div>

         <div className="absolute top-[50%] left-[28%] transform -translate-x-1/2 -translate-y-1/2 z-40 w-[520px] h-[300px]">

            {/* 📍 LAYER 1: ICON MAP (Dipatok di kanan bawah kontainer) */}
            <div className="absolute -bottom-50 left-70 z-0 w-[120px] h-[120px] ">
                <Image 
                src="/main/icon-map.png"
                alt="Icon Map Center"
                width={120}
                height={120}
                className="w-full h-auto object-contain"
                />
            </div>

            {/* 💳 LAYER 2: GLASS CARD (Dipatok di kiri atas kontainer, menimpa ikon) */}
            <div 
                className="absolute -bottom-30 left-10 z-10 flex  flex-col items-center text-center gap-4 backdrop-blur-md"
                style={{
                borderRadius: '26px',
                padding: '28px 31px', 
                background: 'linear-gradient(200deg, rgba(203, 244, 244, 0.4) 26.89%, rgba(132, 214, 215, 0.4) 45.95%, rgba(191, 255, 255, 0.4) 86.85%)', 
                boxShadow: '0 20px 50px -10px rgba(0, 0, 0, 0.3)',
                border: '1px solid rgba(255, 255, 255, 0.45)', 
                }} 
            >
                <p className="text-[#0D6768] font-semibold text-xl tracking-wide uppercase">Pendaftaran</p>
                <p className="text-[#124747] font-bold text-2xl leading-tight">5 Juli - 20 Agustus 2026<br/> 23:59 WIB</p>
            </div>


    
         </div>

        </div>

        {/* Assets GSC */}
        <Image
          src="/main/timeline-GSC-assets.png"
          alt="Timeline Assets"
          width={755.16}
          height={214}
          className="object-cover object-top block origin-top absolute top-20 left-20 z-10"
        />
      </section>

      {/* ═══════════════════════════════════════════════════
          SECTION 5 — MOUNTAIN
      ═══════════════════════════════════════════════════ */}
      <section className="relative z-40 w-full min-h-[600px] md:min-h-[800px] -mt-[100px] sm:-mt-[200px] md:-mt-[400px] flex items-center justify-center">
  
  {/* 🏔️ BACKGROUND: ASSET MOUNTAIN */}
  <div className="absolute inset-0 z-10 w-full h-full">
    <Image
      src="/main/mountain.png"
      alt="mountain"
      width={1422}
      height={1205.61}
      className="w-full h-full object-cover object-top block"
    />
  </div>

  {/* 📝 TEXT ASSET (Tetap melayang di kanan atas gunung) */}
  <Image 
    src="/main/swimeye-text.png"
    alt="swimeye text"
    width={558.88}
    height={214.12}
    className="object-cover object-top block absolute top-20 md:top-40 right-4 md:right-10 z-30"
  />

  {/* 🎠 CAROUSEL LAYER: Mengalasi & berada tepat di tengah section */}
  <div className="relative z-20 w-full max-w-[1200px] px-4 flex items-center justify-center">
    
  </div>

</section>

      {/* ═══════════════════════════════════════════════════
          SECTION 6 — LIGHT
      ═══════════════════════════════════════════════════ */}
      <section className="relative z-40 w-full -mt-[100px] sm:-mt-[200px] md:-mt-[400px]">
        <div>
          <Image
            src="/main/light.png"
            alt="light effect"
            width={1422}
            height={1205.61}
            className="w-full h-auto object-cover object-top block transform origin-top z-20"
          />
        </div>
      </section>
    </div>
  )
}