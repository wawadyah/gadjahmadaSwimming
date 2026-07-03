import React from 'react'
import Navbar from '../../components/navbar' 
import Image from 'next/image'
import coba from '@/components/coba'
import CardLogin from '../../components/CardLogin'



type Props = {}

const Page = (props: Props) => {
  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2 place-content-center md:place-content-evenly overflow-y-auto overflow-x-hidden md:overflow-hidden relative
    bg-[linear-gradient(180deg,#83A0FF_12%,#AACDF0_17%,#B9DDEA_21%,#E2E2D9_25%,#FBE5CE_31%,#FFF1AA_39%,#FEF0B5_67%,#FAF4DA_76%)] p-4 md:p-0">
        {/* <Navbar /> */}

        {/* awan */}
            <Image 
            src="/images/login/cloud_left.png"
            alt="Logo GSC" 
            width={715} 
            height={307}
            className=" z-0 absolute top-10 object-contain m-auto"
            />
            <Image 
            src="/images/login/cloud_right.png"
            alt="Logo GSC" 
            width={715} 
            height={307}
            className=" absolute object-contain m-auto right-0"
            />

            <Image 
              src="/images/login/logo_gsc.png"
              alt="Logo GSC" 
              width={527} 
              height={314}
              className="z-20 object-contain m-auto w-48 md:w-auto mb-8 md:mb-0 transform -translate-y-12 md:-translate-y-24"
            />
            <CardLogin />  


            {/* tanaman  */}
             <Image 
            src="/images/login/water_lily.png"
            alt="tanaman" 
            width={459} 
            height={355}
            className=" z-20  absolute bottom-0 left-10 object-contain m-auto"
            />

            <Image 
            src="/images/login/water_lily.png"
            alt="tanaman" 
            width={459} 
            height={355}
            className=" z-20  absolute -bottom-10 left-100 object-contain m-auto"
            />

            <Image 
            src="/images/login/water_lily.png"
            alt="tanaman" 
            width={459} 
            height={355}
            className=" z-20  absolute -bottom-20 left-200 object-contain m-auto"
            />

            {/* blur */}
            <Image 
            src="/images/login/grass_blur.png"
            alt="tanaman" 
            width={721} 
            height={279}
            className=" z-0  absolute -bottom-10 -left-10 object-contain m-auto"
            />

            <Image 
            src="/images/login/grass_blur.png"
            alt="tanaman" 
            width={721} 
            height={279}
            className=" z-0  absolute -bottom-10 -right-10 object-contain m-auto transform scale-x-[-1]"
            />

            <Image 
            src="/images/login/water_lily.png"
            alt="tanaman" 
            width={459} 
            height={355}
            className=" z-0  absolute -bottom-30 left-130 object-contain m-auto blur-xs"
            />

            <Image 
            src="/images/login/water_lily_stem.png"
            alt="tanaman" 
            width={459} 
            height={355}
            className=" z-0  absolute -bottom-40 -left-20 object-contain m-auto blur-xs"
            />

            <Image 
            src="/images/login/water_lily_stem.png"
            alt="tanaman" 
            width={459} 
            height={355}
            className=" z-0  absolute -bottom-40 -right-20 object-contain m-auto blur-xs"
            />
     
    </div>
  )
}

export default Page