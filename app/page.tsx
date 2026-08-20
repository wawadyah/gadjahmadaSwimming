'use client'

import React, { useState, useEffect } from 'react'
import Navbar from '@/components/navbar'
import Image from 'next/image'
import { Icon } from '@iconify/react'
import { usePathname } from 'next/navigation'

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

const Scattered = () => (
  /* 💡 Lebar kontainer dikunci statis agar kalkulasi marquee tetap presisi */
  <div className="w-[700px] md:w-[1300px] h-[800px] sm:h-[900px] md:h-[800px] relative shrink-0">

    {/* 🌸 KELOMPOK SISI KIRI (0% - 25%) */}
    <div 
      className="absolute left-[0%] top-[27%] w-max px-6 py-1 md:px-10 md:py-6  
      kolam-card rounded-lg
      sm:rounded-[26px]  flex items-center justify-center border border-white/20 
      shadow-lg cursor-pointer transition-transform hover:scale-105 z-10" 
      style={{ 
        background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)'
       }}
    >
      <p className="text-[#124747] font-bold text-center leading-snug whitespace-nowrap">
        <span className="text-sm sm:text-2xl font-semibold">Gaya Bebas <br/> 100m Putra</span>
      </p>
    </div>

    <div 
      className="absolute left-[5%] sm:left-[12%] top-[35%] w-max px-6 py-1 md:px-10 md:py-6 rounded-lg sm:rounded-[26px] 
      kolam-card
      flex items-center justify-center border border-white/20 shadow-lg cursor-pointer transition-transform hover:scale-105 z-10" 
       style={{ 
        background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)'
       }}
    >
      <p className="text-[#124747] font-bold text-center leading-snug whitespace-nowrap">
        <span className="text-sm sm:text-2xl font-semibold">Gaya Dada <br/> 200m Putri</span>
      </p>
    </div>

     <div 
      className="absolute -left-[20%] top-[37%] w-max px-6 py-1 md:px-10 md:py-6  rounded-lg sm:rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg kolam-card cursor-pointer transition-transform hover:scale-105 z-10" 
      style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}
    >
      <p className="text-[#124747] font-bold text-center leading-snug whitespace-nowrap">
        <span className="text-sm sm:text-2xl font-semibold">Gaya Bebas <br/> 50m Putri</span>
      </p>
    </div>

    <div 
      className="absolute -left-[25%] top-[52%] w-max px-6 py-1 md:px-10 md:py-6  rounded-lg sm:rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg 
      kolam-card cursor-pointer transition-transform hover:scale-105 z-10" 
      style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}
    >
      <p className="text-[#124747] font-bold text-center leading-snug whitespace-nowrap">
        <span className="text-sm sm:text-2xl font-semibold">Gaya Punggung <br/> 50m Putri</span>
      </p>
    </div>

    <div 
      className="absolute sm:left-[50%] left-[60%] top-[70%] w-max px-6 py-1 md:px-10 md:py-6  rounded-lg sm:rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg 
      kolam-card cursor-pointer transition-transform hover:scale-105 z-10" 
      style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}
    >
      <p className="text-[#124747] font-bold text-center leading-snug whitespace-nowrap">
        <span className="text-sm sm:text-2xl font-semibold">Gaya Bebas <br/> 100m Putri</span>
      </p>
    </div>

    <div 
      className="absolute sm:left-[54%] left-[68%] top-[60%] sm:top-[52%] w-max px-6 py-1 md:px-10 md:py-6  rounded-lg sm:rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg kolam-card cursor-pointer transition-transform hover:scale-105 z-10" 
      style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}
    >
      <p className="text-[#124747] font-bold text-center leading-snug whitespace-nowrap">
        <span className="text-sm sm:text-2xl font-semibold">Gaya Dada <br/> 200m Putri</span>
      </p>
    </div>

    {/* 🌸 KELOMPOK SISI TENGAH-KIRI (25% - 50%) */}
    <div 
      className="absolute left-[23%] top-[30%] w-max px-6 py-1 md:px-10 md:py-6  rounded-lg sm:rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg kolam-card cursor-pointer transition-transform hover:scale-105 z-10" 
      style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}
    >
      <p className="text-[#124747] font-bold text-center leading-snug whitespace-nowrap">
        <span className="text-sm sm:text-2xl font-semibold">Gaya Punggung <br/> 100m Putri</span>
      </p>
    </div>

  

    <div 
      className="absolute left-[1%] top-[49%] w-max px-6 py-1 md:px-10 md:py-6  rounded-lg sm:rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg kolam-card cursor-pointer transition-transform hover:scale-105 z-10" 
      style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}
    >
      <p className="text-[#124747] font-bold text-center leading-snug whitespace-nowrap">
        <span className="text-sm sm:text-2xl font-semibold">Gaya Punggung <br/> 50m Putri</span>
      </p>
    </div>

    {/* 🌸 KELOMPOK SISI TENGAH-KANAN (50% - 75%) */}
    <div 
      className="absolute left-[25%] sm:left-[20%] sm:top-[53%] top-[42%] w-max px-6 py-1 md:px-10 md:py-6  rounded-lg sm:rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg kolam-card cursor-pointer transition-transform hover:scale-105 z-10" 
      style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}
    >
      <p className="text-[#124747] font-bold text-center leading-snug whitespace-nowrap">
        <span className="text-sm sm:text-2xl font-semibold">Gaya Estafet  <br/> 50m Campur</span>
      </p>
    </div>

    <div 
      className="absolute sm:left-[35%] left-[60%] top-[44%] w-max px-6 py-1 md:px-10 md:py-6  rounded-lg sm:rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg kolam-card cursor-pointer transition-transform hover:scale-105 z-10" 
      style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}
    >
      <p className="text-[#124747] font-bold text-center leading-snug whitespace-nowrap">
        <span className="text-sm sm:text-2xl font-semibold">Gaya Estafet  <br/> 200m Campur</span>
      </p>
    </div>

    <div 
      className="absolute sm:left-[30%] left-[48%] sm:top-[12%] top-[35%] w-max px-6 py-1 md:px-10 md:py-6  rounded-lg sm:rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg kolam-card cursor-pointer transition-transform hover:scale-105 z-10" 
      style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}
    >
      <p className="text-[#124747] font-bold text-center leading-snug whitespace-nowrap">
        <span className="text-sm sm:text-2xl font-semibold">Gaya Kupu-kupu <br/> 200m Putra</span>
      </p>
    </div>

     <div 
      className="absolute  sm:left-[65%] left-[60%] top-[27%] w-max px-6 py-1 md:px-10 md:py-6  rounded-lg sm:rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg kolam-card cursor-pointer transition-transform hover:scale-105 z-10" 
      style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}
    >
      <p className="text-[#124747] font-bold text-center leading-snug whitespace-nowrap">
        <span className="text-sm sm:text-2xl font-semibold">Gaya Estafet <br/> 200m Campur</span>
      </p>
    </div>

    {/* 🌸 KELOMPOK SISI KANAN UJUNG (75% - 90%) */}
    <div 
      className="absolute left-[35%] top-[62%] w-max px-6 py-1 md:px-10 md:py-6  rounded-lg sm:rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg kolam-card cursor-pointer transition-transform hover:scale-105 z-10" 
      style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}
    >
      <p className="text-[#124747] font-bold text-center leading-snug whitespace-nowrap">
        <span className="text-sm sm:text-2xl font-semibold">Gaya Bebas <br/> 200m Putri</span>
      </p>
    </div>

    <div 
      className="absolute left-[10%] top-[70%] w-max px-6 py-1 md:px-10 md:py-6  rounded-lg sm:rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg kolam-card cursor-pointer transition-transform hover:scale-105 z-10" 
      style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}
    >
      <p className="text-[#124747] font-bold text-center leading-snug whitespace-nowrap">
        <span className="text-sm sm:text-2xl font-semibold">Gaya Punggung <br/> 50m Putri</span>
      </p>
    </div>

    <div 
      className="absolute sm:left-[15%] left-[9%] sm:top-[10%] top-[58%] w-max px-6 py-1 md:px-10 md:py-6  rounded-lg sm:rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg kolam-card cursor-pointer transition-transform hover:scale-105 z-10" 
      style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}
    >
      <p className="text-[#124747] font-bold text-center leading-snug whitespace-nowrap">
        <span className="text-sm sm:text-2xl font-semibold">Gaya Kupu-kupu <br/> 100m Putri</span>
      </p>
    </div>

    <div 
      className="absolute sm:hide left-[41%] sm:top-[30%] top-[52%] w-max px-6 py-1 md:px-10 md:py-6  rounded-lg sm:rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg kolam-card cursor-pointer transition-transform hover:scale-105 z-10" 
      style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}
    >
      <p className="text-[#124747] font-bold text-center leading-snug whitespace-nowrap">
        <span className="text-sm sm:text-2xl font-semibold">Gaya Kupu-kupu <br/> 100m Putri</span>
      </p>
    </div>

    <div 
      className="absolute sm:-left-[8%] -left-[17%] top-[68%] w-max px-6 py-1 md:px-10 md:py-6  rounded-lg sm:rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg kolam-card cursor-pointer transition-transform hover:scale-105 z-10" 
      style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}
    >
      <p className="text-[#124747] font-bold text-center leading-snug whitespace-nowrap">
        <span className="text-sm sm:text-2xl font-semibold">Gaya Kupu-kupu <br/> 100m Putri</span>
      </p>
    </div>

    <div 
      className="absolute sm:-left-[4%] -left-[17%] top-[68%] sm:top-[8%]   w-max px-6 py-1 md:px-10 md:py-6  rounded-lg sm:rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg kolam-card cursor-pointer transition-transform hover:scale-105 z-10" 
      style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}
    >
      <p className="text-[#124747] font-bold text-center leading-snug whitespace-nowrap">
        <span className="text-sm sm:text-2xl font-semibold">Gaya Kupu-kupu <br/> 100m Putri</span>
      </p>
    </div>

  </div>
)

const ScatteredCards = () => (


  <div className="w-[2200px] h-[600px] relative shrink-0">
    <div className="w-[180px] sm:w-[320px] absolute left-[50px] top-[10%] px-2 py-4  rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg cursor-pointe kolam-cardr transition-transform hover:scale-105" style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}>
      <p className="text-[#124747] font-bold text-center"><span className="text-xl md:text-4xl font-normal">Gaya Kupu-Kupu <br/> 100m Putra</span></p>
        </div>
        <div 
      /* 🛠️ PERBAIKAN: Mengubah w-[18px] menjadi w-[190px] agar pas dengan teks mobile */
      className="w-[190px] sm:w-[320px] absolute left-[10%] top-[50%] px-4 py-4 sm:px-6 sm:py-6  rounded-[20px] sm:rounded-[26px] flex items-center justify-center border border-white/20 shado kolam-cardw-lg cursor-pointer transition-transform hover:scale-105 z-10" 
      style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}
    >
      {/* Ukuran font dibuat dinamis: text-sm di mobile, text-2xl di desktop */}
      <p className="text-[#124747] font-bold text-center leading-snug">
        <span className="text-sm sm:text-2xl font-normal opacity-80">
          Gaya Bebas <br/> 100m Putra
        </span>
      </p>
    </div>
    <div className="w-[150px] sm:w-[370px] absolute left-[25%] top-[5%] px-6 sm:px-10 py-6 sm:py-8 backdrop-blur-md rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg cursor-pointer transition-transform hover:scale-105 z-10" style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}>
      <p className="text-[#124747] font-bold text-center"><span className="text-xl md:text-4xl font-normal opacity-80">Gaya Dada <br/> 100m Putra</span></p>
    </div>
    <div className="w-[170px] sm:w-[320px] absolute left-[22%] top-[80%] px-6 py-4 backdrop-blur-md rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg cursor-pointer transition-transform hover:scale-105 z-10" style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}>
      <p className="text-[#124747] font-bold text-center"><span className=" text-xl md:text-4xl font-normal opacity-80">Gaya Bebas <br/> 50m Putra</span></p>
    </div>
    <div className=" w-[210px] sm:w-[394px] absolute left-[0%] top-[73%] sm:top-[87%] px-6 sm:px-10 py-6 sm:py-8 backdrop-blur-md rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg cursor-pointer transition-transform hover:scale-105 z-10" style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}>
      <p className="text-[#124747] font-bold text-center"><span className="text-xl md:text-4xl font-normal opacity-80">Gaya Kupu-kupu <br/> 100m Putri</span></p>
    </div>
    <div className="w-[180px] sm:w-[320px] absolute left-[36%] top-[38%] sm:top-[45%] px-2 py-6 backdrop-blur-md rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg cursor-pointer transition-transform hover:scale-105 z-10" style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}>
      <p className="text-[#124747] font-bold text-center"><span className="text-xl md:text-4xl font-normal opacity-80">Gaya Dada <br/> 100m Putri</span></p>
    </div>
    
   <div 
      className="absolute left-[50%] top-[60%] sm:top-[80%] -translate-x-1/2 w-[220px] sm:w-[394px] px-6 sm:px-10 py-6 sm:py-8 backdrop-blur-md rounded-[20px] sm:rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg cursor-pointer transition-transform hover:scale-105 z-10" 
      style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}
    >
      {/* Ukuran font disesuaikan: text-xl di mobile, text-3xl/4xl di desktop */}
      <p className="text-[#124747] font-bold text-center leading-snug">
        <span className="text-xl sm:text-3xl md:text-4xl font-normal opacity-80">
          Gaya Punggung <br/> 100m Putra
        </span>
      </p>
    </div>

    <div 
      className="absolute left:60% sm:left-[70%] top-[40%] -translate-x-1/2 w-[220px] sm:w-[394px] px-6 sm:px-8 py-2  sm:py-6 backdrop-blur-md rounded-[20px] sm:rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg cursor-pointer transition-transform hover:scale-105 z-10" 
      style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}
    >
      {/* Ukuran font disesuaikan: text-xl di mobile, text-3xl/4xl di desktop */}
      <p className="text-[#124747] font-bold text-center leading-snug">
        <span className="text-xl sm:text-3xl md:text-4xl font-normal opacity-80">
          Gaya Punggung <br/> 100m Putri
        </span>
      </p>
    </div>

    <div 
      className="absolute left-[60%] -top-[5%] sm:top-[5%] -translate-x-1/2 w-[180px] sm:w-[394px] px-6 sm:px-4 py-2  sm:py-4 backdrop-blur-md rounded-[20px] sm:rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg cursor-pointer transition-transform hover:scale-105 z-10" 
      style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}
    >
      {/* Ukuran font disesuaikan: text-xl di mobile, text-3xl/4xl di desktop */}
      <p className="text-[#124747] font-bold text-center leading-snug">
        <span className="text-xl sm:text-3xl md:text-4xl font-normal opacity-80">
          Gaya Bebas <br/> 50m Putra
        </span>
      </p>
    </div>

    <div 
      className="absolute left-[90%] top-70% sm:top-[80%] -translate-x-1/2 w-[180px] sm:w-[394px] px-6 sm:px-8 py-6  sm:py-4 backdrop-blur-md rounded-[20px] sm:rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg cursor-pointer transition-transform hover:scale-105 z-10" 
      style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}
    >
      {/* Ukuran font disesuaikan: text-xl di mobile, text-3xl/4xl di desktop */}
      <p className="text-[#124747] font-bold text-center leading-snug">
        <span className="text-xl sm:text-3xl md:text-4xl font-normal opacity-80">
          Gaya Dada <br/> 50m Putri
        </span>
      </p>
    </div>

     <div 
      className="absolute left-[90%] top-[20%] -translate-x-1/2 w-[220px] sm:w-[394px] px-6 sm:px-8 py-6  sm:py-6 backdrop-blur-md rounded-[20px] sm:rounded-[26px] flex items-center justify-center border border-white/20 shadow-lg cursor-pointer transition-transform hover:scale-105 z-10" 
      style={{ background: 'linear-gradient(159deg, rgba(236, 145, 60, 0.30) 56.04%, rgba(176, 100, 30, 0.30) 87.81%)' }}
    >
      {/* Ukuran font disesuaikan: text-xl di mobile, text-3xl/4xl di desktop */}
      <p className="text-[#124747] font-bold text-center leading-snug">
        <span className="text-xl sm:text-3xl md:text-4xl font-normal opacity-80">
          Gaya Punggung <br/> 50m Putri
        </span>
      </p>
    </div>
  </div>
)

export default function LandingPage() {
   const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null)

  // Carousel State
  const [activeImageIndex, setActiveImageIndex] = useState(5000)
  const [touchStartX, setTouchStartX] = useState(0)
  const [touchEndX, setTouchEndX] = useState(0)

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.targetTouches[0].clientX)
    setTouchEndX(e.targetTouches[0].clientX)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEndX(e.targetTouches[0].clientX)
  }

  const handleTouchEnd = () => {
    if (touchStartX - touchEndX > 50) {
      setActiveImageIndex((prev) => prev + 1)
    }
    if (touchStartX - touchEndX < -50) {
      setActiveImageIndex((prev) => prev - 1)
    }
  }

  // Mouse drag support for desktop
  const [isDragging, setIsDragging] = useState(false)

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true)
    setTouchStartX(e.clientX)
    setTouchEndX(e.clientX)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return
    setTouchEndX(e.clientX)
  }

  const handleMouseUp = () => {
    if (!isDragging) return
    setIsDragging(false)
    if (touchStartX - touchEndX > 50) {
      setActiveImageIndex((prev) => prev + 1)
    }
    if (touchStartX - touchEndX < -50) {
      setActiveImageIndex((prev) => prev - 1)
    }
  }

   useEffect(() => {
      const handleScroll = () => {
        setIsScrolled(window.scrollY > 20)
      }
      
      window.addEventListener('scroll', handleScroll)
      handleScroll()
      
      return () => {
        window.removeEventListener('scroll', handleScroll)
      }
    }, [])
  
    const scrollTo = (id: string) => {
      setIsMobileMenuOpen(false)
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }

  // COUNTDOWN LOGIC
  const [timeLeft, setTimeLeft] = useState({
    days: '00',
    hours: '00',
    minutes: '00',
  });

  const [targetDateStr, setTargetDateStr] = useState('2026-08-20T23:59:00+07:00');
  const [eventConfig, setEventConfig] = useState<any>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const fetchConfig = async () => {
      try {
        const res = await fetch(`/api/event-config?_t=${Date.now()}`, { cache: 'no-store' });
        if (res.ok) {
          const result = await res.json();
          if (result.data) {
            setEventConfig(result.data);
            if (result.data.registration_close) {
              setTargetDateStr(result.data.registration_close);
            }
          }
        }
      } catch (err) {
        console.error('Failed to fetch event config:', err);
      }
    };
    fetchConfig();
  }, []);

  useEffect(() => {
    const targetDate = new Date(targetDateStr).getTime();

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
  }, [targetDateStr]);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index)
  }

  return (
    <div className="relative w-full min-h-screen flex flex-col font-sans overflow-x-hidden bg-[#FFF1AA]">
      {/* Navbar Fixed */}
      <div className="fixed top-0 left-0 right-0 z-[100]">
        <Navbar />
      </div>

      {/* ═══════════════════════════════════════════════════
          SECTION 1 — HERO (FIXED MOBILE GAP)
      ═══════════════════════════════════════════════════ */}
      <section
        id="home"
        className="relative w-full  md:h-[900px] flex flex-col items-center justify-start pt-24 pb-32 md:pb-12 overflow-visible gap-8"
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
            className="object-contain object-top opacity-90 w-full h-auto"
            priority
          />
        </div>

        {/* Text & Button Headline */}
        <div className="relative z-50 flex flex-col items-center justify-center px-4 text-center w-full mt-4">
          <Image
            src="/main/text-main (2).png"
            alt="Live your strokes in a field of flowers"
            width={922.86}
            height={256}
            className="w-[85%] max-w-[720px] h-auto object-contain mb-4 drop-shadow-md"
            priority
          />
          <p className="max-w-xl text-[#124747] font-semibold text-xs sm:text-sm md:text-base mb-6 leading-relaxed px-2">
            Gadjah Mada Swimming Competition 2026 invites you to celebrate your
            passion in the pool. Let&apos;s unfold the journey ahead.
          </p>
          <button className="bg-[#198182] hover:bg-[#126162] text-white px-4 py-2 rounded-lg font-semibold shadow-[0_4px_10px_rgba(25,129,130,0.3)] transition-transform hover:-translate-y-1 flex items-center gap-2 text-xs sm:text-sm md:text-base"
          onClick={() => scrollTo('footer')}
          >
            Explore the Bloom <span className="text-lg">↓</span>
          </button>
        </div>

        <div className="absolute bottom-35 md:bottom-40 inset-x-0 flex justify-center items-end z-10 pointer-events-none w-full translate-y-[20%] md:translate-y-[40%]">
          <Image
            src="/main/flower.png"
            alt="grass"
            width={1583}
            height={645}
            className="w-full h-auto object-cover object-bottom"
          />
        </div>

        {/* Countdown Card Container */}
        <div className="relative w-full px-2 sm:px-6 flex justify-center sm:mt-2 z-40">
        <div 
          className="relative z-40 flex flex-col items-start justify-center px-6 py-4 md:px-8 md:py-4 w-[80%] md:min-w-[87%] 
          min-h-[120px] md:min-h-[180px] rounded-[24px] md:rounded-[35px] glass-card "
          
        >
          {/* 🛠️ PERBAIKAN: Mengubah grid menjadi 12 kolom di desktop agar flexibilitas kanan-kiri lebih akurat */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-4 items-center w-full">
                        
            {/* Kolom Kiri: Info Penutupan (Mengambil 4 dari 12 bagian kolom desktop) */}
            <div className="md:col-span-4 lg:col-span-4 flex flex-col items-center md:items-center justify-end md:justify-start text-center md:text-left w-full text-[#124747]">
              <p className="text-xs md:text-sm font-medium opacity-90 mb-2 w-full text-center">Registration Closes In</p>
              <div className="flex items-center gap-3 justify-center md:justify-start">
                <Icon icon="lets-icons:clock-fill" className="text-4xl md:text-5xl text-[#124747]" />
                <div className="flex flex-col">
                  <span className="font-extrabold text-sm md:text-base whitespace-nowrap">
                    {isClient 
                      ? new Date(targetDateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
                      : '20 Agustus 2026'}
                  </span>
                  <span className="font-bold text-xs md:text-sm">
                    {isClient 
                      ? new Date(targetDateStr).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':') + ' WIB'
                      : '23.59 WIB'}
                  </span>
                </div>
              </div>
            </div>

            {/* 🛠️ GROUPING KANAN: Menyatukan Countdown & Tombol ke dalam satu baris (Mengambil 8 dari 12 bagian desktop)
                - md:justify-end memaksa seluruh isi kotak ini merapat ke sisi paling kanan.
            */}
            <div className="md:col-span-8 lg:col-span-8 flex flex-col sm:flex-row items-center justify-end md:justify-end gap-6 md:gap-8 md:pr-14 w-full text-[#124747]">
              
              {/* Sub-Group: Countdown Boxes */}
              <div className="flex items-center gap-4 md:gap-6 justify-center">
                {/* DAYS */}
                <div className="flex flex-col items-center gap-2">
                  <div 
                  style={{
                    background: 'linear-gradient(200deg, rgba(203, 244, 244, 0.25) 26.89%, rgba(132, 214, 215, 0.4) 45.95%, rgba(191, 255, 255, 0.4) 86.85%)', 
                    border: '1px solid rgba(255, 255, 255, 0.25)',
                  }}
                  className="w-14 h-14 md:w-[85px] md:h-[85px] rounded-2xl md:rounded-[24px]   shadow-sm flex items-center justify-center">
                    <span className="text-2xl md:text-[40px] font-black leading-none bg-gradient-to-br from-[#2DACAD] to-[#124747] bg-clip-text text-transparent p-1">
                      {timeLeft.days}
                    </span>
                  </div>
                  <span className="text-[10px] md:text-sm font-bold tracking-wide">Days</span>
                </div>
                
                {/* HOURS */}
                <div className="flex flex-col items-center gap-2">
                  <div 
                  style={{
                    background: 'linear-gradient(200deg, rgba(203, 244, 244, 0.25) 26.89%, rgba(132, 214, 215, 0.4) 45.95%, rgba(191, 255, 255, 0.4) 86.85%)', 
                    border: '1px solid rgba(255, 255, 255, 0.25)',
                  }}
                  className="w-14 h-14 md:w-[85px] md:h-[85px] rounded-2xl md:rounded-[24px]   shadow-sm flex items-center justify-center">
                    <span className="text-2xl md:text-[40px] font-black leading-none bg-gradient-to-br from-[#2DACAD] to-[#124747] bg-clip-text text-transparent p-1">
                      {timeLeft.hours}
                    </span>
                  </div>
                  <span className="text-[10px] md:text-sm font-bold tracking-wide">Hours</span>
                </div>

                {/* MINUTES */}
                <div className="flex flex-col items-center gap-2">
                  <div 
                  style={{
                    background: 'linear-gradient(200deg, rgba(203, 244, 244, 0.25) 26.89%, rgba(132, 214, 215, 0.4) 45.95%, rgba(191, 255, 255, 0.4) 86.85%)', 
                    border: '1px solid rgba(255, 255, 255, 0.25)',
                  }}
                  className="w-14 h-14 md:w-[85px] md:h-[85px] rounded-2xl md:rounded-[24px]   shadow-sm flex items-center justify-center">
                    <span className="text-2xl md:text-[40px] font-black leading-none bg-gradient-to-br from-[#2DACAD] to-[#124747] bg-clip-text text-transparent p-1">
                      {timeLeft.minutes}
                    </span>
                  </div>
                  <span className="text-[10px] md:text-sm font-bold tracking-wide">Minutes</span>
                </div>
              </div>

              {/* Garis pembatas vertikal dekoratif di desktop */}
              <div className="hidden md:block w-[2px] h-20 bg-[#124747]/20 rounded-full shrink-0"></div>

              {/* Sub-Group: Regist Button */}
              <div className="hidden sm:flex items-center justify-center shrink-0">
                <a href="/register" className="flex flex-col items-center gap-2 cursor-pointer hover:scale-105 transition-transform group">
                  <div  style={{
                    background: 'linear-gradient(200deg, rgba(203, 244, 244, 0.25) 26.89%, rgba(132, 214, 215, 0.4) 45.95%, rgba(191, 255, 255, 0.4) 86.85%)', 
                    border: '1px solid rgba(255, 255, 255, 0.25)',
                    backdropFilter: 'blur(3px)',
                    WebkitBackdropFilter: 'blur(3px)',
                    
                  }}
                  className="w-14 h-14 md:w-[85px] md:h-[85px] rounded-2xl md:rounded-[24px]   shadow-sm flex items-center justify-center">
                    <Icon icon="fa6-solid:person-swimming" className="text-2xl md:text-[40px] text-[#124747]" />
                  </div>
                  <span className="text-[10px] md:text-sm font-bold tracking-wide text-[#124747]">
                    Regist Now!
                  </span>
                </a>
              </div>

            </div>

          </div>
        </div>
      </div>
        

      <div className="absolute w-full top-[95%] md:top-[85%] xl:top-[95%] left-0 h-[500px] sm:h-[1300px] md:h-[1600px] z-50 pointer-events-none">
  
        {/* 🌸 Kartu 1: Competition */}
        {/* Menggunakan left-[5%] sampai left-[15%] untuk mengatur seberapa menjorok ke kiri */}
        <div className="absolute top-[10%] md:top-[7%] lg:top-[20%] xl:top-[30%] left-[40%] md:left-[35%] lg:left-[40%] xl:left-[45%] w-[85%] max-w-[724px] pointer-events-auto transition-all duration-300">
          <Image
            src="/main/card-GSC.png"
            alt="description gsc"
            width={724}
            height={513}
            className="md:w-[75%] lg:w-[85%] xl:w-full w-[65%] h-auto object-contain block"
          />
        </div>

        {/* 🌸 Kartu 2: Visi Kami */}
        {/* top-[32%] diatur agar menggantung tepat di bawah Kartu 1 */}
        <div className="absolute top-[35%] sm:top-[32%]  xl:top-[50%] md:top-[22%] lg:top-[40%] md:-left-[5%] w-[85%] max-w-[757px] pointer-events-auto transition-all duration-300">
          <Image
            src="/main/visi-kami-card.png"
            alt="Visi Kami"
            width={757}
            height={588}
            className="md:w-[70%] lg:w-[80%] xl:w-[90%] w-[60%] h-auto object-contain block"
          />
        </div>

        {/* 🌸 Kartu 3: Nomor Lomba */}
        {/* Menggunakan right-[5%] agar dia merapat ke sisi kanan secara konsisten di semua device */}
        <div className="absolute top-[45%] md:top-[38%] lg:top-[55%] xl:top-[73%] sm:top-[64%] left-[45%] md:right-[8%] xl:right-[14%] w-[85%] max-w-[757px] pointer-events-auto z-50 transition-all duration-300">
          <Image
            src="/main/nomor-lomba-card.png"
            alt="Nomor Lomba"
            width={757}
            height={588}
            className="w-[55%] md:w-[55%] lg:w-[65%] xl:w-[75%] h-auto object-contain block"
          />
        </div>

      </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          SECTION 2 — FOREST + AMPLOP (DIUBAH NEGATIVE MARGIN NYA)
      ═══════════════════════════════════════════════════ */}
      <section className="relative overflow-visible w-full -mt-50 md:-mt-40  z-20">
        <div className="relative w-full leading-[0]">
          <Image
            src="/main/forest.png"
            alt="forest"
            width={1659}
            height={1495}
            className="relative z-0 w-full h-auto object-cover object-bottom block"
          />
          <div className="absolute top-10  md:-top-12 lg:top-3 inset-x-0 z-20 pointer-events-none transform -translate-y-[10%] sm:-translate-y-[15%] md:-translate-y-[200px]">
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

      {/* SECTION */}
      <section id="competition" className="relative z-40 w-full -mt-[25%] sm:-mt-[200px] md:-mt-[30%]">
        <div className="absolute  inset-x-0 z-10 pointer-events-none w-full">
          <Image
            src="/main/transition.png"
            alt="transition effect"
            width={2106}
            height={656}
            className="w-full h-auto max-[425px]:h-[100px] object-cover object-bottom block relative z-0"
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
      
        <div className="absolute top-[25%] sm:top-[0%] md:top-[25%] inset-x-0 z-30 pointer-events-auto w-full overflow-hidden">
          
          <style>{`
            .kolam-card {
              
              backdrop-filter: blur(6px);
              -webkit-backdrop-filter: blur(6px);
              border: 1px solid rgba(255, 255, 255, 0.3);
              box-shadow: 0 1px 69.5px -14px rgba(0, 0, 0, 0.25);
              position: relative;
              overflow: hidden;
            }

            .kolam-card::before {
              content: '';
              position: absolute;
              top: 0;
              left: 0;
              right: 0;
              height: 1px;
             
            }

            .kolam-card::after {
              content: '';
              position: absolute;
              top: 0;
              left: 0;
              width: 1px;
              height: 100%;
             
            }

            @keyframes marquee {
              0% { transform: translateX(0); }
              100% { transform: translateX(-50%); }
            }
            .animate-marquee {
              animation: marquee 25s linear infinite;
            }
            .animate-marquee:hover {
              animation-play-state: paused;
            }

           .glass-card {
  /* 🎨 WARNA UTAMA: Diambil langsung dari kode linear-gradient Figma Anda */
        background: linear-gradient(
          200deg, 
          rgba(203, 244, 244, 0.25) 26.89%, 
          rgba(132, 214, 215, 0.25) 45.95%, 
          rgba(191, 255, 255, 0.25) 86.85%
        );
  
  /* ✨ EFEK KACA: Ditambahkan blur agar gradient di belakangnya menyatu menjadi glassmorphic */
        backdrop-filter: blur(3px);
        -webkit-backdrop-filter: blur(3px);
        
        /* 📐 RADIUS: Diubah menjadi 50px sesuai spek Figma */
        border-radius: 30px;
        
        /* ⚡ SHADOW OUTSIDE: Diambil dari box-shadow Figma Anda (0 4px 4px 0 rgba(0, 0, 0, 0.25)) */
        /* ⚡ SHADOW INSIDE (Opsional): Ditambahkan inset halus di awal untuk memunculkan efek kilauan rim kaca */
        box-shadow: 
          inset 0 1px 1px rgba(255, 255, 255, 0.4),
          0 4px 4px 0 rgba(0, 0, 0, 0.25);
          
        /* 🧵 BORDER: Menggunakan warna putih transparan tipis agar tepian kaca terlihat tegas */
        border: 1px solid rgba(255, 255, 255, 0.25);
        
        position: relative;
        overflow: hidden;
      }

          /* 🧊 EFEK KILAUAN ATAS (Glow Efek Kaca) */
          .glass-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 1px;
            background: linear-gradient(
              90deg,
              transparent,
              rgba(255, 255, 255, 0.6),
              transparent
            );
          }

          /* 🧊 EFEK KILAUAN KIRI (Glow Efek Kaca) */
          .glass-card::after {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 1px;
            height: 100%;
            background: linear-gradient(
              180deg,
              rgba(255, 255, 255, 0.8),
              transparent,
              rgba(255, 255, 255, 0.1)
            );
          }
            }
          `}</style>

          <div className="w-full sm:h-[900px]  h-[700px] flex items-center relative">
            <div className="flex w-max absolute sm:top-0 -top-[30%] animate-marquee ">
              {/* <ScatteredCards />/ */}
              <Scattered />
              <Scattered />
            </div> 
          </div>
        </div>
      </section>

       {/* ═══════════════════════════════════════════════════
                SECTION 4 — MAP & TIMELINE (Fully Responsive)
            ═══════════════════════════════════════════════════ */}
            <section id="timeline" className="relative z-40 w-full -mt-[30%] md:-mt-[400px]">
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
                
                {/* CARD 1 — Pendaftaran */}
                {/* PERBAIKAN: Perkecil max-w di mobile menjadi max-w-[200px] dan sm:max-w-[28px] */}
                <div className="absolute top-[30%] md:top-[50%] -left-[15%] md:left-[28%] md:transform md:-translate-x-1/2 md:-translate-y-1/2 w-full max-w-[220px] sm:max-w-[280px] md:max-w-none md:w-[450px] lg:w-[520px] mx-auto md:mx-0 pointer-events-auto">
                  <div className="absolute -bottom-50 right-2 md:right-4 z-0 w-10 h-10 sm:w-16 sm:h-16 md:w-[120px] md:h-[120px]">
                    <Image src="/main/icon-map.png" alt="Icon Map Center" width={120} height={120} className="w-full h-auto object-contain" />
                  </div>
                  {/* PERBAIKAN: Sesuaikan padding p-2 sm:p-4 dan text-xs/text-sm di layar terkecil */}
                  <div 
                    className="absolute -bottom-45 md:-bottom-30 left-15 md:left-40 z-10 flex flex-col items-center text-center gap-1 sm:gap-3 backdrop-blur-md rounded-[16px] md:rounded-[26px] p-2.5 sm:p-5 md:p-[28px_31px]"
                    style={{
                      background: 'linear-gradient(200deg, rgba(203, 244, 244, 0.4) 26.89%, rgba(132, 214, 215, 0.4) 45.95%, rgba(191, 255, 255, 0.4) 86.85%)', 
                      boxShadow: '0 20px 50px -10px rgba(0, 0, 0, 0.3)', border: '1px solid rgba(255, 255, 255, 0.45)'
                    }} 
                  >
                    <p className="text-[#0D6768] font-semibold text-[10px] sm:text-sm md:text-2xl tracking-wide">Pendaftaran</p>
                    <p className="text-[#124747] font-bold text-xs sm:text-base md:text-2xl leading-tight">
                      {isClient && eventConfig?.registration_open && eventConfig?.registration_close
                        ? `${new Date(eventConfig.registration_open).toLocaleDateString('id-ID', { day: 'numeric', month: 'long' })} - ${new Date(eventConfig.registration_close).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`
                        : '5 Juli - 20 Agustus 2026'}
                    </p>
                  </div>
                </div>
                
                {/* CARD 2 — Tutup Pendaftaran */}
                <div className="absolute top-[0%] md:top-[30%] -left-8 md:left-[40%] md:transform md:-translate-x-1/2 md:-translate-y-1/2 w-full max-w-[220px] sm:max-w-[280px] md:max-w-none md:w-[450px] lg:w-[520px] mx-auto md:mx-0 pointer-events-auto">
                  <div className="absolute -bottom-50 right-2 md:right-4 z-0 w-10 h-10 sm:w-16 sm:h-16 md:w-[120px] md:h-[120px]">
                    <Image src="/main/icon-map.png" alt="Icon Map Center" width={120} height={120} className="w-full h-auto object-contain" />
                  </div>
                  <div 
                    className="absolute -bottom-44 md:-bottom-30 left-20 md:left-40 z-10 flex flex-col items-center text-center gap-1 sm:gap-3 backdrop-blur-md rounded-[16px] md:rounded-[26px] p-2.5 sm:p-5 md:p-[28px_31px]"
                    style={{
                      background: 'linear-gradient(200deg, rgba(203, 244, 244, 0.4) 26.89%, rgba(132, 214, 215, 0.4) 45.95%, rgba(191, 255, 255, 0.4) 86.85%)', 
                      boxShadow: '0 20px 50px -10px rgba(0, 0, 0, 0.3)', border: '1px solid rgba(255, 255, 255, 0.45)'
                    }} 
                  >
                    {/* Mengubah text-2xl bawaan mobile menjadi text-[10px] agar pas */}
                    <p className="text-[#0D6768] font-semibold text-[10px] sm:text-sm md:text-2xl tracking-wide">Tutup pendaftaran</p>
                    <p className="text-[#124747] font-bold text-xs sm:text-base md:text-2xl leading-tight">
                      {isClient && eventConfig?.registration_close
                        ? `${new Date(eventConfig.registration_close).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`
                        : '20 Agustus 2026'}
                      <br/> 
                      {isClient && eventConfig?.registration_close
                        ? `${new Date(eventConfig.registration_close).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':')} WIB`
                        : '23.59 WIB'}
                    </p>
                  </div>
                </div>

                {/* CARD 3 — Technical Meeting */}
                <div className="absolute -top-5 md:top-[30%] left-[30%] md:left-[70%] md:transform md:-translate-x-1/2 md:-translate-y-1/2 w-full max-w-[220px] sm:max-w-[280px] md:max-w-none md:w-[450px] lg:w-[520px] mx-auto md:mx-0 pointer-events-auto">
                  <div className="absolute -bottom-50 right-2 md:right-4 z-0 w-10 h-10 sm:w-16 sm:h-16 md:w-[120px] md:h-[120px]">
                    <Image src="/main/icon-map.png" alt="Icon Map Center" width={120} height={120} className="w-full h-auto object-contain" />
                  </div>
                  <div 
                    className="absolute -bottom-44 md:-bottom-32 left-20 md:left-[30%] z-10 flex flex-col items-center text-center gap-1 sm:gap-3 backdrop-blur-md rounded-[16px] md:rounded-[26px] p-2.5 sm:p-5 md:p-[28px_31px]"
                    style={{
                      background: 'linear-gradient(200deg, rgba(203, 244, 244, 0.4) 26.89%, rgba(132, 214, 215, 0.4) 45.95%, rgba(191, 255, 255, 0.4) 86.85%)', 
                      boxShadow: '0 20px 50px -10px rgba(0, 0, 0, 0.3)', border: '1px solid rgba(255, 255, 255, 0.45)'
                    }} 
                  >
                    <p className="text-[#0D6768] font-semibold text-[10px] sm:text-sm md:text-2xl tracking-wide">Technical Meeting</p>
                    <p className="text-[#124747] font-bold text-xs sm:text-base md:text-2xl leading-tight">28 Agustus 2026</p>
                  </div>
                </div>

                {/* CARD 4 — Pelaksanaan Lomba */}
                <div className="absolute top-20 md:bottom-[5%] left-[25%] md:left-[70%] md:transform md:-translate-x-1/2 md:-translate-y-1/2 w-full max-w-[220px] sm:max-w-[280px] md:max-w-none md:w-[450px] lg:w-[520px] mx-auto md:mx-0 pointer-events-auto">
                  <div className="absolute -bottom-50 right-2 md:right-4 z-0 w-10 h-10 sm:w-16 sm:h-16 md:w-[120px] md:h-[120px]">
                    <Image src="/main/icon-map.png" alt="Icon Map Center" width={120} height={120} className="w-full h-auto object-contain" />
                  </div>
                  <div 
                    className="absolute md:-bottom-30 -bottom-44 left-20 md:left-[25%] z-10 flex flex-col items-center text-center gap-1 sm:gap-3 backdrop-blur-md rounded-[16px] md:rounded-[26px] p-2.5 sm:p-5 md:p-[28px_31px]"
                    style={{
                      background: 'linear-gradient(200deg, rgba(203, 244, 244, 0.4) 26.89%, rgba(132, 214, 215, 0.4) 45.95%, rgba(191, 255, 255, 0.4) 86.85%)', 
                      boxShadow: '0 20px 50px -10px rgba(0, 0, 0, 0.3)', border: '1px solid rgba(255, 255, 255, 0.45)'
                    }} 
                  >
                    <p className="text-[#0D6768] font-semibold text-[10px] sm:text-sm md:text-2xl tracking-wide">Pelaksanaan Lomba</p>
                    <p className="text-[#124747] font-bold text-xs sm:text-base md:text-2xl leading-tight">29 Agustus 2026</p>
                  </div>
                </div>

              </div>
            </div>

            {/* Judul Gambar Timeline di Atas */}
            <div className="absolute top-4 left-4 sm:top-10 sm:left-10 md:top-20 md:left-20 z-10 w-[55%] max-w-[450px]">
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
                <div className="absolute -top-[100px] sm:-top-[200px] md:-top-[250px] left-0 w-full h-[10px] pointer-events-none" />
  
        <div>
          <Image
            src="/main/mountain.png"
            alt="mountain"
            width={1422}
            height={1205.61}
            className="w-full h-auto object-cover object-top block"
          />
        </div>

  <div className="absolute top-[10%] sm:top-24 md:top-40 right-0 w-[45%] max-w-[200px] sm:max-w-[320px] md:max-w-[550px] z-20">
    <Image 
      src="/main/swimeye-text.png"
      alt="mountain text"
      width={558.88}
      height={214.12}
      className="w-full h-auto object-contain"
    />
  </div>

 <div id="swimeye" className="absolute inset-x-0 top-[22%] sm:top-[28%] md:top-[20%] flex flex-col justify-center items-center z-10 w-full overflow-visible">
  
  <div 
    className="relative flex items-center justify-center w-full h-[250px] sm:h-[400px] md:h-[500px]"
    onTouchStart={handleTouchStart}
    onTouchMove={handleTouchMove}
    onTouchEnd={handleTouchEnd}
    onMouseDown={handleMouseDown}
    onMouseMove={handleMouseMove}
    onMouseUp={handleMouseUp}
    onMouseLeave={handleMouseUp}
    style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}
  >
   {[
  /* 🛠️ PERBAIKAN: Huruf besar/kecil disesuaikan persis seperti di folder public Anda */
  '/main/swimEye-1.png', 
  '/main/swimEye-2.png', // Menggunakan huruf 'e' kecil sesuai nama file asli
  '/main/swimEye-3.png', 
  '/main/swimEye-4.png', 
  '/main/swimEye-5.png', // Menggunakan huruf 'e' kecil sesuai nama file asli
  
  // Pasangan duplikatnya juga disesuaikan:
 '/main/swimEye-1.png', 
  '/main/swimEye-2.png', // Menggunakan huruf 'e' kecil sesuai nama file asli
  '/main/swimEye-3.png', 
  '/main/swimEye-4.png', 
  '/main/swimEye-5.png', 
    ].map((src, index) => {
      const p = index + Math.round((activeImageIndex - index) / 10) * 10
      const offset = p - activeImageIndex
      const isCenter = offset === 0
      
      let transform = ''
      let zIndex = 20 - Math.abs(offset)
      let opacity = 1
      
      if (isCenter) {
        transform = 'translateX(0%) scale(1) rotateY(0deg)'
      } else if (offset < 0) {
        transform = `translateX(calc(${offset * 110}%)) rotateY(35deg)`
      } else {
        transform = `translateX(calc(${offset * 110}%))  rotateY(-35deg)`
      }

      if (Math.abs(offset) > 2) {
        opacity = 0
        zIndex = 0
      }

      return (
        <div 
          key={index}
          onClick={() => setActiveImageIndex(activeImageIndex + offset)}
          className={`absolute transition-all duration-500 ease-in-out cursor-pointer bg-white/30 backdrop-blur-md p-1.5 md:p-4 rounded-2xl md:rounded-3xl border border-white/20 shadow-lg ${isCenter ? 'shadow-2xl' : ''}`}
          style={{ 
            transform, 
            zIndex, 
            opacity,
            width: 'clamp(280px, 60vw, 700px)',
            /* 🛠️ PERBAIKAN: Berikan aspek rasio pada pembungkus agar tingginya proporsional dengan lebar clamp */
            aspectRatio: '16/10', 
          }}
        >
          {/* 🛠️ PERBAIKAN NEXT.JS IMAGE:
              Menggunakan fill agar gambar mutlak mengikuti ukuran div pembungkus yang menggunakan clamp, 
              ditambah object-cover agar gambar terpotong rapi tanpa merusak aspek rasio.
          */}
          <Image 
            src={src}
            alt={`Swim Eye ${index % 5 + 1}`}
            fill
            sizes="(max-width: 768px) 280px, 700px"
            className="rounded-xl md:rounded-2xl object-cover p-1.5 md:p-4" 
            draggable={false}
            priority={index < 3} // Beri prioritas loading untuk gambar utama agar langsung muncul
          />
        </div>
      )
    })}
  </div>
    
  {/* Teks Deskripsi */}
  <p 
    className="mt-0 sm:mt-10 md:mt-16 px-6 sm:px-12 max-w-xs sm:max-w-xl md:max-w-4xl z-20 font-sans"
    style={{
      textAlign: 'center',
      textShadow: '0 4px 68.9px #FFCF66, 0 4px 38.2px #7C5500',
      WebkitTextStrokeWidth: '0.5px',
      WebkitTextStrokeColor: 'rgba(201, 140, 7, 0.50)',
      fontFamily: '"Instrument Sans", sans-serif',
      fontSize: 'clamp(14px, 2vw, 28px)', 
      fontStyle: 'normal',
      fontWeight: 600,
      lineHeight: '1.4',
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

  <section id="faq" className="relative z-50 w-full  2xl:min-h-[1200px] -mt-[15%] sm:-mt-[200px] md:-mt-[400px] flex flex-col items-center">
          
          {/* Pembungkus Konten Atas (Headline & FAQ) agar tetap presisi memiliki padding kiri-kanan */}
         <div className="w-full max-w-[1400px] inset-0 px-4 flex flex-col items-center">
            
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
                <a
                  href="/register"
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
                </a>
                  </div>
  
                  
            </div>
  
  
            {/* 💳 CARD GLASS 2: FAQ ACCORDION */}
            <div className="relative w-full max-w-[1000px] mt-28 md:mt-20 md:mt-40 py-10 px-2 sm:px-6 md:px-12 flex flex-col items-center justify-center overflow-visible z-40 mb-20 pointer-events-auto">
              
              {/* Asset Kertas - Diatur secara Absolute */}
              <Image 
                  src="/main/paper-1.png"
                  alt="Paper Background"
                  width={1100}
                  height={800}
                  className="absolute z-0 object-contain pointer-events-none md:-top" 
                  style={{
                    // Silakan atur posisi kertas secara bebas di sini:
                    top: '-60%',
                    left: '60%',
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
                  className="absolute z-0 object-contain pointer-events-none left-[4%] xl:-left-[10%]" 
                  style={{
                    // Silakan atur posisi kertas secara bebas di sini:
                    top: '10%',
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
                    top: '-63%',
                    left: '-15%',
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
                  className="absolute z-0 object-contain pointer-events-none -right-4 sm:-right-10 
                  md:-right-[20%] xl:-right-[50%] w-[70%] xl:w-[90%]" 
                  style={{
                    // Silakan atur posisi kertas secara bebas di sini:
                    top: '15%',
                    // right: '%',
                    transform: 'translateX(0%) translateY(-30%)',
                    height: '70%',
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
            id="footer"
            className="relative w-full px-6 sm:px-12 md:px-20 pt-5 md:pt-10 pb-8 mt-auto z-50 rounded-t-4xl sm:rounded-t-[60px] "
            style={{
              background: 'linear-gradient(8deg, #124747 -4.1%, #2DACAD 113.94%)',
              boxShadow: '0 -32px 61.2px 0 rgba(201, 140, 7, 0.25)'
            }}
          >
              
            {/* Top Section */}
            <div className="flex flex-col gap-y-1 sm:gap-y-2 mb-2 sm:mb-20">
              <h2
              style={{
                textAlign: 'start',
                textShadow: '0 4px 68.9px #FFCF66, 0 4px 38.2px #7C5500',
                WebkitTextStrokeWidth: '0.5px',
                WebkitTextStrokeColor: 'rgba(201, 140, 7, 0.50)',
                fontFamily: '"Instrument Sans", sans-serif',
                // fontSize: 'clamp(14px, 2vw, 28px)', // Mengecil di mobile (min 14px), membesar di desktop (max 28px)
                fontStyle: 'normal',
                fontWeight: 600,
                lineHeight: '1.4',
                background: 'linear-gradient(146deg, #FFF0D1 48.69%, #FFEABB 113.58%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
              className="font-serif font-bold text-[14px] sm:text-[34px]  tracking-wide">
                Gadjah Mada Swimming  Competition 2026
              </h2>
              <p className="text-[#F4C553] text-xs sm:text-sm font-medium opacity-95">
                © 2026 GSC. All rights reserved.
              </p>
            </div>
  
            {/* Bottom Section */}
            <div className="flex flex-row sm:flex-row justify-between items-start sm:items-end gap-y-6">
              
              {/* Social Tags */}
              <div className="sm:flex items-center gap-x-6 sm:gap-x-8 hidden">
                <a href="https://www.instagram.com/ukmrenang_ugm?igsh=MXVtdDJjZHRrb24ycw==" target="_blank" rel="noopener noreferrer" className="flex items-center gap-x-2 text-[#F4C553] hover:opacity-80 transition-opacity">
                  <Icon icon="mdi:instagram" className="text-[26px] sm:text-[32px]" />
                  <span className="font-bold text-sm sm:text-base">ukmrenang_ugm</span>
                </a>
                <a href="https://www.instagram.com/gsc_ugm?igsh=MWV3cXI0eTRzcnYzZg==" target="_blank" rel="noopener noreferrer" className="flex items-center gap-x-2 text-[#F4C553] hover:opacity-80 transition-opacity">
                  <Icon icon="mdi:instagram" className="text-[26px] sm:text-[32px]" />
                  <span className="font-bold text-sm sm:text-base">gsc_ugm</span>
                </a>
              </div>
  
              {/* Right Icons */}
              <div className="flex items-end justify-items-end md:items-center gap-x-4 sm:gap-x-6 text-[#F4C553]">
                <a href="https://linktr.ee/gsc_ugm" className="hover:opacity-80 transition-opacity">
                  <Icon icon="simple-icons:linktree" className="text-[22px] sm:text-[26px]" />
                </a>
                <a href="https://www.tiktok.com/@gsc_ugm?_r=1&_t=ZS-97nTvBUZUA8" className="hover:opacity-80 transition-opacity">
                  <Icon icon="ic:baseline-tiktok" className="text-[24px] sm:text-[28px]" />
                </a>
                <a  onClick={() => window.open('https://wa.me/6289665874949', '_blank')} className="hover:opacity-80 transition-opacity">
                  <Icon icon="mdi:whatsapp" className="text-[26px] sm:text-[30px]" />
                </a>
                <a  onClick={() => window.open('https://mail.google.com/mail/?view=cm&fs=1&to=gadjahmadasc@gmail.com', '_blank')} 
                   className="hover:opacity-80 transition-opacity cursor-pointer">
                  <Icon icon="mdi:email" className="text-[26px] sm:text-[30px]" />
                </a>
              </div>
              
            </div>
          </footer>
        </section>

    </div>
  )
}