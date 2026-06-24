import React from 'react'
import Image from 'next/image'
import Link from 'next/link'

interface CardAtletProps {
  count?: string | number;
  title?: string;
  status?: string;
  desc?: string;
  iconBgColor?: string;
  countTextColor?: string;
  icon?: string;
}

function CardAtlet({ count = '25', title = 'Atlet Terdaftar', status = 'Telah Terverifikasi', desc, iconBgColor = 'bg-[#E0FFFF]', countTextColor = 'text-[#198182]', icon = '/images/sidebar/Icon.png' }: CardAtletProps) {
  return (
    <div className="w-full drop-shadow-gsc bg-white rounded-2xl p-5 border border-gray-100 flex flex-col justify-between min-h-[220px]">
      <div>
        {/* Atas: Angka Utama & Ikon */}
        <div className="flex items-center gap-4 mb-4">
          <div className={`w-[45px] h-[45px] ${iconBgColor} rounded-full flex items-center justify-center`}>
            <Image src={icon} alt="Atlet" width={22} height={22} className="object-contain" />
          </div>
          <div>
            <h2 className={`text-[28px] font-bold ${countTextColor} leading-none`}>{count}</h2>
            <p className={`text-xs font-semibold ${countTextColor} mt-1`}>{title}</p>
          </div>
        </div>

        {/* Tengah: Sub-Status Berbaris Vertikal */}
        <div className="flex flex-col gap-2.5 my-2">
          <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
            <Image src="/images/dashboard/verification.png" alt="Check" width={16} height={16} />
            <p><span className="font-bold text-[#1EAA44]">18</span> {status}</p>
          </div>
          {desc && (
            <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
              <Image src="/images/dashboard/alert.png" alt="Warning" width={16} height={16} />
              <p>{desc}</p>
            </div>
          )}
        </div>
      </div>

      {/* Bawah: Tombol Detail */}
      <Link href="/dashboard/atlet" className="w-full mt-4 bg-[#198182] hover:bg-[#14696a] text-white text-xs font-semibold py-2.5 px-2.5 rounded-lg flex items-center justify-between transition-all">
        <span>Lihat Detail</span>
        <span className="text-sm">
            <Image 
            src="/images/dashboard/arrow.png"
            alt="Logo GSC" 
            width={10} 
            height={12}
            className=""
            />
        </span>
      </Link>
    </div>
  )
}

export default CardAtlet