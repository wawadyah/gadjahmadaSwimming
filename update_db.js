const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
    log: ['query', 'info', 'warn', 'error'],
});

async function updateAthlete(nameSubstring, categorySubstring, newTime) {
    console.log(`Finding ${nameSubstring} in ${categorySubstring}...`);
    const results = await prisma.raceResult.findMany({
        where: {
            registration: {
                athlete: {
                    full_name: {
                        contains: nameSubstring,
                        mode: 'insensitive'
                    }
                },
                category: {
                    name: {
                        contains: categorySubstring,
                        mode: 'insensitive'
                    }
                }
            }
        },
        include: {
            registration: {
                include: {
                    athlete: true,
                    category: true
                }
            }
        }
    });

    if (results.length === 0) {
        console.log(`Not found for ${nameSubstring}`);
        return;
    }

    console.log(`Found ${results.length} result(s) for ${nameSubstring}. Updating...`);
    for (const r of results) {
        await prisma.raceResult.update({
            where: { id: r.id },
            data: { finish_time: newTime }
        });
        console.log(`Updated ${r.registration.athlete.full_name} in ${r.registration.category.name} to ${newTime}`);
    }
}

async function main() {
    await updateAthlete('Norman Aditya', 'Bebas', '00:26.23');
    await updateAthlete('Najmi', 'Bebas', '00:26.27');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
