import React from 'react'
import Navbar from '@/components/navbar'
import Image from 'next/image'
import { redirect } from 'next/navigation'

export default function LandingPage() {
  // Sementara dialihkan ke /rahasia karena masih fokus pada halaman tersebut
  redirect('/rahasia')
  
  return (
    <div className="relative w-full font-sans overflow-x-hidden bg-[#FFF1AA]">
      <Navbar />

      {/* ═══════════════════════════════════════════════════
          SECTION 1 — HERO
          z-index diatur ke z-30 sebagai basis tumpukan utama
      ═══════════════════════════════════════════════════ */}
      <section
        className="relative w-full min-h-screen flex flex-col items-center justify-between pb-0 z-30"
        style={{
          background: 'linear-gradient(180deg,#83A0FF 12%,#AACDF0 17%,#B9DDEA 21%,#E2E2D9 25%,#FBE5CE 31%,#FFF1AA 39%,#FEF0B5 67%,#FAF4DA 76%)'
        }}
      >
        {/* Clouds */}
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

        {/* ── 🌸 LAYER 1: FLOWER (URUTAN TERBAWAH) ── */}
        <div className="absolute -bottom-[450px] inset-x-0 flex justify-center items-end z-10 pointer-events-none h-[250px]">
          <Image
            src="/main/flower.png"
            alt="grass"
            width={1583}
            height={645}
            className="absolute bottom-0 left-0 opacity-80 object-contain"
          />
        </div>

        {/* ── ✉️ LAYER 2.1: AMPLOP ── */}
        <div className="absolute -bottom-[1250px] left-1/2 transform -translate-x-1/2 z-20 flex flex-col items-center justify-center w-full max-w-none pointer-events-none">
          <Image
            src="/main/amplopp.png"
            alt="Amplop"
            width={1469.63}
            height={1329.38}
            className="w-full md:w-[1469.63px] md:h-[1329.38px] h-auto object-contain"
          />
        </div>

        {/* ── 🪙 LAYER 2.2: CARD GSC FLOAT ── */}
        <div className="absolute -bottom-[1150px] left-[75%] transform -translate-x-1/2 z-20 flex flex-col items-center justify-center w-full max-w-none pointer-events-none">
          <Image
            src="/main/card-GSC-float.png"
            alt="Card GSC Float"
            width={724.2}
            height={513}
            className="w-full md:w-[724.2px] md:h-[513px] h-auto object-contain"
          />
        </div>

        {/* ── 💳 LAYER 3: GLASS CARD ── */}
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

        <div className="h-24 md:h-40 w-full" />
      </section>

      {/* ═══════════════════════════════════════════════════
          SECTION 2 — FOREST + KOLAM
      ═══════════════════════════════════════════════════ */}
      <section className="relative w-full bg-[#FFF1AA] z-20 overflow-visible">

        {/* ── 🌲 FOREST — z-[2] agar di atas kolam (z-[1]) beserta seluruh isinya ── */}
        <div className="relative w-full z-[2]">
          <Image
            src="/main/forest.png"
            alt="Forest Background"
            width={1659}
            height={1459}
            className="w-full h-auto block"
            quality={100}
          />

          {/* ── 🌊 TRANSITION — absolut di bagian bawah forest, menimpa sambungan kolam ── */}
          <div className="absolute -bottom-[100px] left-[50%] transform -translate-x-1/2 z-[3] w-full pointer-events-none">
            <Image
              src="/main/transition.png"
              alt="Transition"
              width={3203.94}
              height={998}
              className="w-full"
            />
          </div>

          {/* ── 🪙 VISI KAMI CARD — di atas transition ── */}
          <div className="absolute -bottom-[180px] left-[30%] transform -translate-x-1/2 z-[4] w-full pointer-events-none">
            <Image
              src="/main/visi-kami-card.png"
              alt="Visi Kami Card"
              width={724.2}
              height={513}
              className="w-full md:w-[724.2px] h-auto object-contain"
            />
          </div>
        </div>

        {/* ── 🏊 KOLAM GIF — normal flow, ditarik ke atas dengan margin negatif ── */}
        <div className="relative w-full -mt-[120px] z-[1] pointer-events-none">
          <Image
            src="/main/kolam.gif"
            alt="Pool Animation"
            width={1920}
            height={1080}
            className="w-full h-auto block"
            unoptimized
          />
        </div>

        {/* Bottom fade-to-yellow */}
        <div
          className="absolute bottom-0 left-0 w-full h-48 z-[5] pointer-events-none"
          style={{ background: 'linear-gradient(to bottom, transparent, #FFF1AA)' }}
        />

      </section>
    </div>
  )
}