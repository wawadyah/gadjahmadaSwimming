const fs = require('fs');

let file = 'app/api/manager/buku-acara/[id]/route.ts';
let c = fs.readFileSync(file, 'utf8');

const search = `    // Guard: pastikan kategori ini sudah di-approve admin
    const book = await prisma.eventBook.findFirst({
      where: {
        category_id: categoryId,
        type: 'PROGRAM_BOOK',
        is_curated: true,
        is_visible_to_manager: true,
      },
    })
    if (!book) {
      return NextResponse.json(
        { message: 'Buku acara untuk kategori ini belum tersedia.' },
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

    // Guard: pastikan kategori ini (atau related) sudah di-approve admin
    const book = await prisma.eventBook.findFirst({
      where: {
        category_id: { in: relatedCategoryIds },
        type: 'PROGRAM_BOOK',
        is_curated: true,
        is_visible_to_manager: true,
      },
    })
    if (!book) {
      return NextResponse.json(
        { message: 'Buku acara untuk kategori ini belum tersedia atau belum dipublish.' },
        { status: 403 }
      )
    }

    const heats = await prisma.raceHeat.findMany({
      where: { category_id: { in: relatedCategoryIds } },`;

c = c.replace(search, repl);
fs.writeFileSync(file, c, 'utf8');
console.log('Fixed manager buku-acara!');
