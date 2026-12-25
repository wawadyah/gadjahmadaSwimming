export function getCategorySortWeight(distance: number, stroke: string, gender: string): number {
  const name = (distance + 'm ' + stroke).toLowerCase().replace('kupu-kupu', 'kupu').replace('kupu kupu', 'kupu').trim();
  
  const rundown = [
    '200m gaya bebas',
    '100m gaya punggung',
    '100m gaya dada',
    '100m gaya bebas',
    '200m gaya dada',
    '200m gaya punggung',
    '50m gaya dada',
    '200m gaya ganti',
    '50m gaya kupu',
    '50m gaya punggung',
    '100m gaya kupu',
    '50m gaya bebas',
    '50m 4 x 50 m gaya bebas estafet',
    '50m 4 x 50 m gaya ganti estafet',
    '4x50m estafet gaya bebas',
    '4x50m estafet gaya ganti'
  ];

  let baseWeight = 999;
  for (let i = 0; i < rundown.length; i++) {
    if (name.includes(rundown[i]) || rundown[i].includes(name) || name === rundown[i]) {
      baseWeight = i;
      break;
    }
  }

  if (baseWeight === 999) {
    if (stroke.toLowerCase().includes('estafet') && stroke.toLowerCase().includes('bebas')) {
      baseWeight = 12;
    } else if (stroke.toLowerCase().includes('estafet') && stroke.toLowerCase().includes('ganti')) {
      baseWeight = 13;
    }
  }

  let genderWeight = 0;
  if (gender === 'MALE') genderWeight = 0;
  else if (gender === 'FEMALE') genderWeight = 1;
  else genderWeight = 2;

  return (baseWeight * 10) + genderWeight;
}

export function sortCategories<T extends { distance_meters: number; stroke: string; gender: string }>(categories: T[]): T[] {
  return categories.sort((a, b) => {
    const wA = getCategorySortWeight(a.distance_meters, a.stroke, a.gender);
    const wB = getCategorySortWeight(b.distance_meters, b.stroke, b.gender);
    return wA - wB;
  });
}

export function getCategoryNumber(distance: number, stroke: string, gender: string): number {
  const name = (distance + 'm ' + stroke).toLowerCase().replace('kupu-kupu', 'kupu').replace('kupu kupu', 'kupu').trim();
  
  const rundown = [
    '200m gaya bebas',       // 0 -> 101, 102
    '100m gaya punggung',    // 1 -> 103, 104
    '100m gaya dada',        // 2 -> 105, 106
    '100m gaya bebas',       // 3 -> 107, 108
    '200m gaya dada',        // 4 -> 109, 110
    '200m gaya punggung',    // 5 -> 111, 112
    '50m gaya dada',         // 6 -> 113, 114
    '200m gaya ganti',       // 7 -> 115, 116
    '50m gaya kupu',         // 8 -> 117, 118
    '50m gaya punggung',     // 9 -> 119, 120
    '100m gaya kupu',        // 10 -> 121, 122
    '50m gaya bebas',        // 11 -> 123, 124
  ];

  let baseIndex = -1;
  for (let i = 0; i < rundown.length; i++) {
    if (name.includes(rundown[i]) || rundown[i].includes(name) || name === rundown[i]) {
      baseIndex = i;
      break;
    }
  }

  if (baseIndex !== -1) {
    return 101 + (baseIndex * 2) + (gender === 'FEMALE' ? 1 : 0);
  }

  if (stroke.toLowerCase().includes('estafet') && stroke.toLowerCase().includes('bebas')) {
    return 125;
  } else if (stroke.toLowerCase().includes('estafet') && stroke.toLowerCase().includes('ganti')) {
    return 126;
  }

  return 999;
}
