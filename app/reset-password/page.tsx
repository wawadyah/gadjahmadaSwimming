import React from 'react'
import Image from 'next/image'
import CardResetPassword from '../../components/CardResetPassword'

const Page = () => {
  return (
    <div className="min-h-screen w-full flex items-center justify-center overflow-hidden relative
    bg-[linear-gradient(180deg,#83A0FF_12%,#AACDF0_17%,#B9DDEA_21%,#E2E2D9_25%,#FBE5CE_31%,#FFF1AA_39%,#FEF0B5_67%,#FAF4DA_76%)]"> 

        {/* awan */}
        <Image 
          src="/images/login/cloud_left.png"
          alt="Awan kiri" 
          width={715} 
          height={307}
          className="z-0 absolute top-10 left-0 object-contain"
        />
        <Image 
          src="/images/login/cloud_right.png"
          alt="Awan kanan" 
          width={715} 
          height={307}
          className="z-0 absolute top-0 right-0 object-contain"
        />

        {/* Komponen Card (Tengah) */}
        <div className="z-30 w-full px-4 relative flex items-center justify-center">
            <CardResetPassword />
        </div>

        {/* tanaman (dekorasi bawah)  */}
        <Image 
          src="/images/login/water_lily.png"
          alt="tanaman" 
          width={459} 
          height={355}
          className="z-20 absolute -bottom-5 left-10 object-contain"
        />
        <Image 
          src="/images/login/water_lily.png"
          alt="tanaman" 
          width={459} 
          height={355}
          className="z-20 absolute -bottom-10 right-20 object-contain scale-x-[-1]"
        />

        {/* blur grass */}
        <Image 
          src="/images/login/grass_blur.png"
          alt="tanaman blur" 
          width={721} 
          height={279}
          className="z-10 absolute -bottom-5 -left-10 object-contain"
        />
        <Image 
          src="/images/login/grass_blur.png"
          alt="tanaman blur" 
          width={721} 
          height={279}
          className="z-10 absolute -bottom-5 -right-10 object-contain scale-x-[-1]"
        />
    </div>
  )
}

export default Page
