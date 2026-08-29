const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const results = await prisma.raceResult.findMany({
        where: {
            registration: {
                athlete: {
                    full_name: {
                        contains: 'Najmi',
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

    console.log("Najmi results:", JSON.stringify(results, null, 2));
    
    const results2 = await prisma.raceResult.findMany({
        where: {
            registration: {
                athlete: {
                    full_name: {
                        contains: 'Norman',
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
    console.log("Norman results:", JSON.stringify(results2, null, 2));
}

main().finally(() => prisma.$disconnect());
