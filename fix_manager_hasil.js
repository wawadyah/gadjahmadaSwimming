const fs = require('fs');

let file = 'app/api/manager/hasil-acara/category/[id]/route.ts';
let c = fs.readFileSync(file, 'utf8');

const search = `    const category = await prisma.swimmingCategory.findUnique({
      where: { id: categoryId },
      include: {
        event_books: {
          where: { type: 'RESULT_BOOK' },
          select: { is_curated: true, is_final: true },
        },
      },
    })
 
    if (!category) {
      return NextResponse.json({ message: 'Kategori tidak ditemukan' }, { status: 404 })
    }
    if (!category.event_books[0]?.is_curated) {
      return NextResponse.json(
        { message: 'Hasil untuk kategori ini belum dikurasi oleh admin' },
        { status: 403 }
      )
    }

    const heats = await prisma.raceHeat.findMany({
      where: { category_id: categoryId },`;

const repl = `    const category = await prisma.swimmingCategory.findUnique({
      where: { id: categoryId },
    })
 
    if (!category) {
      return NextResponse.json({ message: 'Kategori tidak ditemukan' }, { status: 404 })
    }

    // Cari SEMUA category ID yang memiliki distance, stroke, dan gender yang sama
    const relatedCategories = await prisma.swimmingCategory.findMany({
      where: {
        distance_meters: category.distance_meters,
        stroke: category.stroke,
        gender: category.gender,
      },
      select: { id: true }
    })
    const relatedCategoryIds = relatedCategories.map(c => c.id)

    // Cek event book pada salah satu kategori yang relate
    const book = await prisma.eventBook.findFirst({
      where: {
        category_id: { in: relatedCategoryIds },
        type: 'RESULT_BOOK',
      },
      select: { is_curated: true, is_final: true },
    })

    if (!book?.is_curated) {
      return NextResponse.json(
        { message: 'Hasil untuk kategori ini belum dikurasi oleh admin' },
        { status: 403 }
      )
    }

    const heats = await prisma.raceHeat.findMany({
      where: { category_id: { in: relatedCategoryIds } },`;

c = c.replace(search, repl);
fs.writeFileSync(file, c, 'utf8');
console.log('Fixed manager hasil-acara!');
