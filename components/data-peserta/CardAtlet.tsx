'use client'
import Image from 'next/image'
import React from 'react'

interface CardProps {
  count: number;
  title: string;
  status: string;
  desc: string;
  icon: string;      // Menerima komponen ikon SVG / Emoji
  iconBgColor: string;       // Kelas warna background lingkaran ikon
  countTextColor: string;    // Kelas warna angka besar
}

const CardAtlet: React.FC<CardProps> = ({
  count,
  title,
  status,
  desc,
  icon,
  iconBgColor,
  countTextColor
}) => {
  return (
    <div className='w-full drop-shadow-gsc bg-white rounded-2xl p-5 border border-gray-100 flex flex-col justify-between min-h-[182px]'>
        <div>
            <div className="flex items-center gap-4 mb-4">
                <div className=" bg-[#E0FFFF]l ">
                <Image src={icon} alt="Atlet" width={57} height={57} className="object-contain" />
                </div>
                <div>
                    <h2 className="text-[32px] font-bold text-hijau-botol leading-none">{count}</h2>
                    <p className="text-xs font-semibold text-hijau-botol  mt-1">{title}</p>
                    <p className="text-xs font-bold text-hijau-tua ">{status}</p>
                </div>

            </div>

            <div className="w-full bg-card-yellow p-2 shadow-[0_4px_12px_rgba(234,161,30,0.05)] shadow-glass-yellow">
                {/* Teks diberikan warna abu-abu gelap/hitam agar terlepas dari efek blur/shadow kontras */}
                <p className="text-xs font-medium text-black leading-relaxed">
                    {desc}
                </p>
            </div>
        </div>
    </div>
  )
}

export default CardAtlet