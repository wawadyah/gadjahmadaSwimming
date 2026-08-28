const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  try {
    const curatedCategories = await prisma.swimmingCategory.findMany({
      where: {
        event_books: {
          some: { type: 'RESULT_BOOK', is_final: true }
        }
      },
      include: {
        race_heats: {
          include: {
            results: {
              include: {
                registration: {
                  include: {
                    athlete: true
                  }
                }
              }
            }
          }
        }
      }
    });
    console.log("Success! Found", curatedCategories.length, "categories");
  } catch (e) {
    console.error("PRISMA ERROR:", e);
  }
}
run().finally(() => prisma.$disconnect());
