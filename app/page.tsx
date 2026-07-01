import React from 'react'
import Navbar from '@/components/navbar'
import Image from 'next/image'

export default function LandingPage() {
  return (
    <div className="relative w-full font-sans overflow-x-hidden bg-[#FFF1AA]">
      <Navbar />

      {/* ═══════════════════════════════════════════════════
          SECTION 1 — HERO
          Background: blue-to-yellow gradient, clouds, flowers, glass card
      ═══════════════════════════════════════════════════ */}
      <section
        className="relative w-full min-h-screen flex flex-col items-center justify-between overflow-hidden pt-24 pb-0"
        style={{
          background: 'linear-gradient(180deg,#83A0FF 12%,#AACDF0 17%,#B9DDEA 21%,#E2E2D9 25%,#FBE5CE 31%,#FFF1AA 39%,#FEF0B5 67%,#FAF4DA 76%)'
        }}
      >
        {/* Clouds — centered, fixed 700px */}
        <div className="absolute top-8 inset-x-0 flex justify-center z-0 pointer-events-none">
          <Image
            src="/main/cloud.png"
            alt="Clouds"
            width={700}
            height={300}
            className="object-contain opacity-90"
            priority
          />
        </div>

        {/* ── Main Text + Subtitle + Button ── */}
        <div className="relative z-10 flex flex-col items-center justify-center px-4 text-center mt-24 md:mt-32 w-full">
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

          <button className="bg-[#198182] hover:bg-[#126162] text-white px-8 py-3 rounded-full font-semibold shadow-[0_4px_10px_rgba(25,129,130,0.3)] transition-transform hover:-translate-y-1 flex items-center gap-2">
            Explore the Bloom <span className="text-xl">↓</span>
          </button>
        </div>

        {/* ── Water-lily flowers layer ── */}
        <div className="relative w-full flex justify-center items-end mt-10 z-10 pointer-events-none" style={{ minHeight: 220 }}>
          {/* grass blur left */}
          <Image
            src="/images/login/grass_blur.png"
            alt="grass"
            width={721}
            height={279}
            className="absolute bottom-0 left-0 opacity-80 object-contain"
          />
          {/* grass blur right */}
          <Image
            src="/images/login/grass_blur.png"
            alt="grass"
            width={721}
            height={279}
            className="absolute bottom-0 right-0 opacity-80 object-contain scale-x-[-1]"
          />
          {/* lily left */}
          <Image
            src="/images/login/water_lily.png"
            alt="lily left"
            width={459}
            height={355}
            className="absolute bottom-0 left-0 md:left-10 object-contain"
          />
          {/* lily right */}
          <Image
            src="/images/login/water_lily.png"
            alt="lily right"
            width={459}
            height={355}
            className="absolute bottom-0 right-0 md:right-10 object-contain scale-x-[-1]"
          />
          {/* lily center (blur) */}
          <Image
            src="/images/login/water_lily_stem.png"
            alt="lily stem left"
            width={459}
            height={355}
            className="absolute bottom-0 left-[15%] object-contain blur-sm opacity-60"
          />
          <Image
            src="/images/login/water_lily_stem.png"
            alt="lily stem right"
            width={459}
            height={355}
            className="absolute bottom-0 right-[15%] object-contain blur-sm opacity-60 scale-x-[-1]"
          />
        </div>

        {/* ── Glass Countdown Card ── sits on top of flowers, overlaps section 2 */}
        <div className="relative z-20 w-[95%] max-w-[1100px] mx-auto mb-[-70px]">
          <div
            className="w-full rounded-[40px] p-6 md:p-8 flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-10 border border-white/60 shadow-[0_4px_4px_rgba(0,0,0,0.25)]"
            style={{
              background:
                'linear-gradient(90deg, rgba(203,244,244,0.55) 13%, rgba(132,214,215,0.55) 41%, rgba(191,255,255,0.55) 100%)',
              backdropFilter: 'blur(13px)',
              WebkitBackdropFilter: 'blur(13px)'
            }}
          >
            {/* Left: Registration info */}
            <div className="flex flex-col gap-2 items-center lg:items-start text-center lg:text-left">
              <span className="text-[#124747] font-semibold text-lg">Registration Closes In</span>
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <div className="w-10 h-10 bg-[#124747] rounded-full flex items-center justify-center text-white shrink-0 shadow-md">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="flex flex-col">
                  <span className="text-[#124747] font-bold text-xl md:text-2xl leading-tight">20 Agustus 2026</span>
                  <span className="text-[#124747] font-bold text-lg md:text-xl leading-tight">23.59 WIB</span>
                </div>
              </div>
            </div>

            {/* Center: Countdown boxes */}
            <div className="flex items-center justify-center gap-3 md:gap-5">
              {[{ label: 'Days', value: '27' }, { label: 'Hours', value: '12' }, { label: 'Minutes', value: '35' }].map(
                ({ label, value }) => (
                  <div key={label} className="flex flex-col items-center">
                    <div className="w-[70px] h-[85px] md:w-24 md:h-28 bg-white/40 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-md border border-white/60 mb-2 transition-transform hover:scale-105">
                      <span className="text-4xl md:text-5xl font-extrabold text-[#124747]">{value}</span>
                    </div>
                    <span className="text-[#124747] font-bold text-sm md:text-base">{label}</span>
                  </div>
                )
              )}
            </div>

            {/* Right: Register button */}
            <div className="flex flex-col items-center">
              <button className="w-[85px] h-[85px] md:w-24 md:h-28 bg-white/30 backdrop-blur-md hover:bg-white/50 transition-colors border border-white/60 rounded-3xl flex items-center justify-center shadow-md mb-2 group">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 md:h-14 md:w-14 text-[#124747] transform group-hover:scale-110 transition-transform" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M10.14,2.86C10.74,3.46 10.74,4.41 10.14,5L9.54,5.6L10.96,7.03L12.03,5.96C13.2,4.79 15.1,4.79 16.27,5.96L19.81,9.5L18.4,10.91L14.86,7.37C14.47,6.98 13.84,6.98 13.45,7.37L12.38,8.44L14.5,10.56L13.09,11.97L10.96,9.85L9.54,11.27C8.95,11.85 8,11.85 7.41,11.27L6,9.85C5.41,9.27 5.41,8.32 6,7.73L9.54,4.2L8.12,2.79L9.54,1.38L10.14,2.86M2,18A2,2 0 0,0 4,20H20A2,2 0 0,0 22,18H2M4,13.5C5.22,13.5 6.27,12.79 6.77,11.75C7.27,12.79 8.32,13.5 9.54,13.5C10.76,13.5 11.81,12.79 12.31,11.75C12.81,12.79 13.86,13.5 15.08,13.5C16.3,13.5 17.35,12.79 17.85,11.75C18.35,12.79 19.4,13.5 20.62,13.5V15.5C19.4,15.5 18.35,14.79 17.85,13.75C17.35,14.79 16.3,15.5 15.08,15.5C13.86,15.5 12.81,14.79 12.31,13.75C11.81,14.79 10.76,15.5 9.54,15.5C8.32,15.5 7.27,14.79 6.77,13.75C6.27,14.79 5.22,15.5 4,15.5V13.5Z" />
                </svg>
              </button>
              <span className="text-[#124747] font-extrabold text-lg md:text-xl">Regist Now!</span>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          SECTION 2 — FOREST
          Background: forest.png, top overlaps with glass card from s1
      ═══════════════════════════════════════════════════ */}
      <section className="relative w-full bg-[#FFF1AA] pt-[80px]" style={{ minHeight: '700px' }}>
        {/* Forest image pinned to top, transparent edges bleed into yellow bg */}
        <div className="absolute top-0 inset-x-0 flex justify-center pointer-events-none z-0">
          <Image
            src="/main/forest.png"
            alt="Forest Background"
            width={1440}
            height={700}
            className="w-full h-auto object-cover object-top"
            quality={90}
          />
        </div>

        {/* Bottom fade-to-yellow overlay for smooth transition into section 3 */}
        <div
          className="absolute bottom-0 left-0 w-full h-48 z-10 pointer-events-none"
          style={{ background: 'linear-gradient(to bottom, transparent, #FFF1AA)' }}
        />

        {/* Section 2 content area */}
        <div className="relative z-20 flex flex-col items-center justify-center w-full min-h-[700px] p-8">
          {/* Future Competition content */}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          SECTION 3 — POOL (kolam.gif)
          Background: kolam.gif, overlaps forest with top-fade
      ═══════════════════════════════════════════════════ */}
      <section className="relative w-full bg-[#FFF1AA] -mt-24" style={{ minHeight: '700px' }}>
        {/* Top fade-from-yellow to transparent */}
        <div
          className="absolute top-0 left-0 w-full h-32 z-10 pointer-events-none"
          style={{ background: 'linear-gradient(to bottom, #FFF1AA, transparent)' }}
        />

        <div className="absolute inset-0 flex justify-center pointer-events-none z-0 overflow-hidden">
          <Image
            src="/main/kolam.gif"
            alt="Pool Background"
            fill
            unoptimized
            className="object-cover object-center"
          />
        </div>

        {/* Bottom fade for transition into section 4 */}
        <div
          className="absolute bottom-0 left-0 w-full h-48 z-10 pointer-events-none"
          style={{ background: 'linear-gradient(to bottom, transparent, #FFF1AA)' }}
        />

        <div className="relative z-20 flex flex-col items-center justify-center w-full min-h-[700px] p-8">
          {/* Future Pool / SwimEye content */}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          SECTION 4 — TIMELINE MAP
          Background: yellow, map-timeline.png centered
          Overlaps section 3 slightly at top
      ═══════════════════════════════════════════════════ */}
      <section className="relative w-full bg-[#FFF1AA] -mt-16 pb-32" style={{ minHeight: '700px' }}>
        {/* Top spacer so map-timeline sits below the pool overlap */}
        <div className="relative z-10 flex flex-col items-center justify-center w-full pt-16 px-4">
          <Image
            src="/main/map-timeline.png"
            alt="Timeline Map"
            width={1200}
            height={700}
            className="w-full max-w-[1200px] h-auto object-contain"
          />
        </div>

        {/* Bottom fade into section 5 */}
        <div
          className="absolute bottom-0 left-0 w-full h-40 z-10 pointer-events-none"
          style={{ background: 'linear-gradient(to bottom, transparent, #FFF1AA)' }}
        />
      </section>

      {/* ═══════════════════════════════════════════════════
          SECTION 5 — LIGHT
          Background: light.png covering full width
      ═══════════════════════════════════════════════════ */}
      <section className="relative w-full bg-[#FFF1AA] -mt-24" style={{ minHeight: '700px' }}>
        {/* Top fade */}
        <div
          className="absolute top-0 left-0 w-full h-40 z-10 pointer-events-none"
          style={{ background: 'linear-gradient(to bottom, #FFF1AA, transparent)' }}
        />

        <div className="absolute inset-0 flex justify-center pointer-events-none z-0 overflow-hidden">
          <Image
            src="/main/light.png"
            alt="Light Background"
            fill
            className="object-cover object-top"
          />
        </div>

        <div className="relative z-20 flex flex-col items-center justify-center w-full min-h-[700px] p-8">
          {/* Future FAQ / Footer content */}
        </div>
      </section>
    </div>
  )
}
