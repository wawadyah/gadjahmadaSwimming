const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const athletes = await prisma.athlete.findMany({
        where: {
            institution: {
                contains: 'Padja',
                mode: 'insensitive'
            }
        },
        select: {
            institution: true
        }
    });

    const uniqueInstitutions = [...new Set(athletes.map(a => a.institution))];
    console.log(uniqueInstitutions);
}

main().finally(() => prisma.$disconnect());
