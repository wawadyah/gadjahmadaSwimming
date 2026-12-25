import { EducationLevel, Gender } from '../generated'

export interface InstitutionProfile {
  key: string
  managerName: string
  managerUsername: string
  managerEmail: string
  managerPhone: string
  isActive: boolean
  institution: string
  institutionType: 'SMA' | 'PERGURUAN TINGGI'
  address: string
  city: string
  province: string
  postalCode: string
}

export const INSTITUTIONS: InstitutionProfile[] = [
  {
    key: 'ugm',
    managerName: 'Raka Mahendra',
    managerUsername: 'manager_ugm',
    managerEmail: 'manager.ugm@gsc-dev.local',
    managerPhone: '081234500101',
    isActive: true,
    institution: 'Universitas Gadjah Mada',
    institutionType: 'PERGURUAN TINGGI',
    address: 'Bulaksumur, Caturtunggal, Depok',
    city: 'Sleman',
    province: 'DI Yogyakarta',
    postalCode: '55281',
  },
  {
    key: 'uny',
    managerName: 'Nadia Kusuma',
    managerUsername: 'manager_uny',
    managerEmail: 'manager.uny@gsc-dev.local',
    managerPhone: '081234500102',
    isActive: true,
    institution: 'Universitas Negeri Yogyakarta',
    institutionType: 'PERGURUAN TINGGI',
    address: 'Jl. Colombo No. 1, Karangmalang',
    city: 'Sleman',
    province: 'DI Yogyakarta',
    postalCode: '55281',
  },
  {
    key: 'ui',
    managerName: 'Bima Pratama',
    managerUsername: 'manager_ui',
    managerEmail: 'manager.ui@gsc-dev.local',
    managerPhone: '081234500103',
    isActive: true,
    institution: 'Universitas Indonesia',
    institutionType: 'PERGURUAN TINGGI',
    address: 'Kampus Baru UI, Pondok Cina',
    city: 'Depok',
    province: 'Jawa Barat',
    postalCode: '16424',
  },
  {
    key: 'itb',
    managerName: 'Tania Larasati',
    managerUsername: 'manager_itb',
    managerEmail: 'manager.itb@gsc-dev.local',
    managerPhone: '081234500104',
    isActive: true,
    institution: 'Institut Teknologi Bandung',
    institutionType: 'PERGURUAN TINGGI',
    address: 'Jl. Ganesa No. 10, Lb. Siliwangi',
    city: 'Bandung',
    province: 'Jawa Barat',
    postalCode: '40132',
  },
  {
    key: 'unair',
    managerName: 'Hafiz Alamsyah',
    managerUsername: 'manager_unair',
    managerEmail: 'manager.unair@gsc-dev.local',
    managerPhone: '081234500105',
    isActive: false, // Edge case: inactive manager for dashboard stats
    institution: 'Universitas Airlangga',
    institutionType: 'PERGURUAN TINGGI',
    address: 'Jl. Airlangga No. 4-6, Gubeng',
    city: 'Surabaya',
    province: 'Jawa Timur',
    postalCode: '60286',
  },
  {
    key: 'sman1yk',
    managerName: 'Bagas Wicaksono',
    managerUsername: 'managergsc',
    managerEmail: 'manager@gsc.com',
    managerPhone: '081234500201',
    isActive: true,
    institution: 'SMA Negeri 1 Yogyakarta',
    institutionType: 'SMA',
    address: 'Jl. HOS Cokroaminoto No. 10',
    city: 'Yogyakarta',
    province: 'DI Yogyakarta',
    postalCode: '55253',
  },
  {
    key: 'sman3yk',
    managerName: 'Sinta Permata',
    managerUsername: 'manager_sman3yk',
    managerEmail: 'manager.sman3yk@gsc-dev.local',
    managerPhone: '081234500202',
    isActive: true,
    institution: 'SMA Negeri 3 Yogyakarta',
    institutionType: 'SMA',
    address: 'Jl. Laksda Yos Sudarso No. 7',
    city: 'Yogyakarta',
    province: 'DI Yogyakarta',
    postalCode: '55224',
  },
  {
    key: 'sman1sleman',
    managerName: 'Dimas Nugroho',
    managerUsername: 'manager_sman1slm',
    managerEmail: 'manager.sman1sleman@gsc-dev.local',
    managerPhone: '081234500203',
    isActive: true,
    institution: 'SMA Negeri 1 Sleman',
    institutionType: 'SMA',
    address: 'Jl. Magelang Km. 14, Medari',
    city: 'Sleman',
    province: 'DI Yogyakarta',
    postalCode: '55515',
  },
  {
    key: 'sman1smg',
    managerName: 'Dewi Anggraini',
    managerUsername: 'manager_sman1smg',
    managerEmail: 'manager.sman1smg@gsc-dev.local',
    managerPhone: '081234500204',
    isActive: true,
    institution: 'SMA Negeri 1 Semarang',
    institutionType: 'SMA',
    address: 'Jl. Taman Menteri Supeno No. 1',
    city: 'Semarang',
    province: 'Jawa Tengah',
    postalCode: '50243',
  },
]

export const MALE_FIRST_NAMES = [
  'Aditya', 'Bagus', 'Cahyo', 'Daffa', 'Eko', 'Fajar', 'Galih', 'Hendra',
  'Ilham', 'Joko', 'Kevin', 'Lutfi', 'Maulana', 'Naufal', 'Oki', 'Pandu',
  'Qori', 'Rafi', 'Satria', 'Taufik', 'Umar', 'Vino', 'Wahyu', 'Yoga',
]

export const FEMALE_FIRST_NAMES = [
  'Aulia', 'Bella', 'Citra', 'Dinda', 'Erika', 'Fitri', 'Gita', 'Hana',
  'Indah', 'Jasmine', 'Kartika', 'Lestari', 'Maya', 'Nabila', 'Olivia', 'Putri',
  'Qonita', 'Rani', 'Salsabila', 'Tiara', 'Ulya', 'Vania', 'Wulan', 'Zahra',
]

export const LAST_NAMES = [
  'Pratama', 'Saputra', 'Wijaya', 'Kusuma', 'Nugroho', 'Santoso', 'Hidayat',
  'Ramadhan', 'Setiawan', 'Purnomo', 'Mahardika', 'Suryadi', 'Hartono',
  'Wibowo', 'Handayani', 'Rahmawati', 'Permatasari', 'Laksmana', 'Utomo', 'Kurniawan',
]

export interface CategorySpec {
  key: string
  name: string
  stroke: string
  distance_meters: number
  gender: Gender
  education_level: EducationLevel
  registration_fee: number
  max_participants: number
}

export function buildCategorySpecs(): CategorySpec[] {
  const specs: CategorySpec[] = []
  const levels: EducationLevel[] = ['SMA', 'PERGURUAN_TINGGI']
  const genders: Gender[] = ['MALE', 'FEMALE']
  const strokes = ['Gaya Bebas', 'Gaya Dada', 'Gaya Punggung', 'Gaya Kupu-Kupu']
  const distances = [50, 100, 200]

  for (const level of levels) {
    const levelLabel = level === 'SMA' ? 'SMA' : 'PERGURUAN TINGGI'
    const individualFee = level === 'SMA' ? 100000 : 125000

    for (const gender of genders) {
      const genderLabel = gender === 'MALE' ? 'Putra' : 'Putri'

      for (const stroke of strokes) {
        for (const dist of distances) {
          if (stroke === 'Gaya Kupu-Kupu' && dist === 200) continue
          specs.push({
            key: `${level}:${gender}:${stroke}:${dist}`,
            name: `${stroke} ${dist}m ${genderLabel} (${levelLabel})`,
            stroke,
            distance_meters: dist,
            gender,
            education_level: level,
            registration_fee: individualFee,
            max_participants: 32,
          })
        }
      }

      specs.push({
        key: `${level}:${gender}:Gaya Ganti:200`,
        name: `Gaya Ganti Perorangan 200m ${genderLabel} (${levelLabel})`,
        stroke: 'Gaya Ganti',
        distance_meters: 200,
        gender,
        education_level: level,
        registration_fee: individualFee,
        max_participants: 24,
      })
    }

    specs.push({
      key: `${level}:MIXED:EstafetBebas:50`,
      name: `4x50m Gaya Bebas Estafet Mix (${levelLabel})`,
      stroke: '4 x 50 M Gaya Bebas Estafet',
      distance_meters: 50,
      gender: 'MIXED',
      education_level: level,
      registration_fee: 250000,
      max_participants: 16,
    })

    specs.push({
      key: `${level}:MIXED:EstafetGanti:50`,
      name: `4x50m Gaya Ganti Estafet Mix (${levelLabel})`,
      stroke: '4 x 50 M Gaya Ganti Estafet',
      distance_meters: 50,
      gender: 'MIXED',
      education_level: level,
      registration_fee: 250000,
      max_participants: 16,
    })
  }

  return specs
}
