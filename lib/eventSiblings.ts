import { prisma } from '@/lib/prisma'

export interface MinimalCategoryForGrouping {
  id: string
  event_number_id?: string | null
  event_number?: { event_number: number; name: string } | null
  name: string
  stroke: string
  distance_meters: number
  gender: string
}

/**
 * Canonical grouping key that unifies sibling SwimmingCategory records
 * (e.g. SMA and PERGURUAN TINGGI) belonging to the same competition event.
 */
export function getEventGroupKey(cat: {
  event_number_id?: string | null
  event_number?: { event_number?: number | null } | null
  distance_meters: number
  stroke: string
  gender: string
}): string {
  if (cat.event_number_id) return `evid:${cat.event_number_id}`
  if (cat.event_number?.event_number != null) {
    return `evnum:${cat.event_number.event_number}`
  }
  return `spec:${cat.distance_meters}-${cat.stroke.trim().toUpperCase()}-${cat.gender.trim().toUpperCase()}`
}

/**
 * Resolves all sibling SwimmingCategory rows (SMA + PERGURUAN TINGGI) belonging to
 * the same event as `categoryId`, along with all their heats and RESULT_BOOK states.
 */
export async function resolveSiblingCategories(categoryId: string) {
  const target = await prisma.swimmingCategory.findUnique({
    where: { id: categoryId },
    select: {
      id: true,
      event_number_id: true,
      name: true,
      stroke: true,
      distance_meters: true,
      gender: true,
    },
  })

  if (!target) return null

  const siblings = await prisma.swimmingCategory.findMany({
    where: target.event_number_id
      ? { event_number_id: target.event_number_id }
      : {
          distance_meters: target.distance_meters,
          stroke: target.stroke,
          gender: target.gender,
        },
    include: {
      race_heats: {
        select: { id: true, heat_number: true, status: true },
        orderBy: { heat_number: 'asc' },
      },
      event_books: {
        where: { type: 'RESULT_BOOK' },
        select: { id: true, is_curated: true, is_final: true, curated_at: true },
      },
    },
    orderBy: [{ id: 'asc' }],
  })

  const siblingIds = siblings.map((s) => s.id)
  const allHeats = siblings.flatMap((s) => s.race_heats)
  const primaryWithHeats = siblings.find((s) => s.race_heats.length > 0) ?? siblings[0]

  return {
    target,
    siblings,
    siblingIds,
    allHeats,
    primaryCategoryId: primaryWithHeats.id,
  }
}

/**
 * Merges finalized sibling SwimmingCategory rows into one logical event entry so
 * standings, exports, and publication snapshots combine all heats of an event
 * without double-counting empty sibling categories.
 */
export function mergeSiblingCategoriesWithHeats<
  THeat,
  TCat extends MinimalCategoryForGrouping & { race_heats: THeat[] }
>(categories: readonly TCat[]): Array<TCat & { merged_category_ids: string[] }> {
  const map = new Map<string, TCat & { merged_category_ids: string[] }>()

  for (const cat of categories) {
    const key = getEventGroupKey(cat)
    const existing = map.get(key)
    if (!existing) {
      map.set(key, {
        ...cat,
        race_heats: [...cat.race_heats],
        merged_category_ids: [cat.id],
      })
    } else {
      existing.merged_category_ids.push(cat.id)
      // Prefer keeping the category ID that actually owns heats as primary
      if (existing.race_heats.length === 0 && cat.race_heats.length > 0) {
        existing.id = cat.id
      }
      existing.race_heats = [...existing.race_heats, ...cat.race_heats]
    }
  }

  return Array.from(map.values()).filter((entry) => entry.race_heats.length > 0)
}
