import 'dotenv/config'
import { Pool } from "pg"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient, Gender, EducationLevel } from "./generated" 

const connectionString = `${process.env.DATABASE_URL}`
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new (PrismaClient as any)({ adapter })

const distances = [50, 100, 200];
const strokes = ["Gaya Bebas", "Gaya Dada", "Gaya Punggung", "Gaya Kupu-Kupu"];
const genders: Gender[] = ["MALE", "FEMALE"];
const levels: EducationLevel[] = ["SMA", "PERGURUAN_TINGGI"];

async function main() {
  console.log("Mulai melakukan seeding kategori lomba...");

  let count = 0;
  let lombaNumber = 1;

  for (const level of levels) {
    const levelStr = level === "SMA" ? "SMA" : "PERGURUAN TINGGI";

    for (const gender of genders) {
      const genderStr = gender === "MALE" ? "Putra" : "Putri";
      const fee = level === "SMA" ? 100000 : 125000;

      // Gaya standar
      for (const stroke of strokes) {
        for (const dist of distances) {
          if (stroke === "Gaya Kupu-Kupu" && dist === 200) {
            continue; // Hapus 200m gaya kupu kupu
          }

          const name = `${stroke} ${dist}m ${genderStr} (${levelStr})`;
          const exists = await prisma.swimmingCategory.findFirst({ where: { name } });
          
          if (!exists) {
            await prisma.swimmingCategory.create({
              data: {
                name,
                stroke,
                distance_meters: dist,
                gender: gender,
                education_level: level,
                registration_fee: fee,
                max_participants: 16
              }
            });
            count++;
          }
        }
      }

      // Gaya Ganti 200m
      const imName = `Gaya Ganti Perorangan 200m ${genderStr} (${levelStr})`;
      const imExists = await prisma.swimmingCategory.findFirst({ where: { name: imName } });
      
      if (!imExists) {
        await prisma.swimmingCategory.create({
          data: {
            name: imName,
            stroke: "Gaya Ganti",
            distance_meters: 200,
            gender: gender,
            education_level: level,
            registration_fee: fee,
            max_participants: 16
          }
        });
        count++;
      }
    }

    // Estafet Mix
    const estafetFee = 250000;
    
    // 4x50m Gaya Bebas Estafet
    const estafetBebasName = `4x50m Gaya Bebas Estafet Mix (${levelStr})`;
    const bebasExists = await prisma.swimmingCategory.findFirst({ where: { name: estafetBebasName } });
    
    if (!bebasExists) {
      await prisma.swimmingCategory.create({
        data: {
          name: estafetBebasName,
          stroke: "4 x 50 M Gaya Bebas Estafet",
          distance_meters: 50,
          gender: "MIXED",
          education_level: level,
          registration_fee: estafetFee,
          max_participants: 8
        }
      });
      count++;
    }

    // 4x50m Gaya Ganti Estafet
    const estafetGantiName = `4x50m Gaya Ganti Estafet Mix (${levelStr})`;
    const gantiExists = await prisma.swimmingCategory.findFirst({ where: { name: estafetGantiName } });
    
    if (!gantiExists) {
      await prisma.swimmingCategory.create({
        data: {
          name: estafetGantiName,
          stroke: "4 x 50 M Gaya Ganti Estafet",
          distance_meters: 50,
          gender: "MIXED",
          education_level: level,
          registration_fee: estafetFee,
          max_participants: 8
        }
      });
      count++;
    }
  }

  console.log(`✅ Berhasil melakukan seeding ${count} kategori lomba!`);
}

main()
  .catch((e) => {
    console.error('❌ Terjadi error saat menjalankan skrip seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
    await pool.end()
  })