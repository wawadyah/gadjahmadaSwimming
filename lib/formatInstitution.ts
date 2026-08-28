export function normalizeInstitutionName(name: string | null | undefined): string {
  if (!name) return '-';
  let normalized = name.toUpperCase().trim();

  const replacements: Record<string, string> = {
    'UPNVYK': 'UNIVERSITAS PEMBANGUNAN NASIONAL VETERAN YOGYAKARTA',
    'UPN VYK': 'UNIVERSITAS PEMBANGUNAN NASIONAL VETERAN YOGYAKARTA',
    'UPN VETERAN YOGYAKARTA': 'UNIVERSITAS PEMBANGUNAN NASIONAL VETERAN YOGYAKARTA',
    'UNAIR': 'UNIVERSITAS AIRLANGGA',
    'UGM': 'UNIVERSITAS GADJAH MADA',
    'UI': 'UNIVERSITAS INDONESIA',
    'UNY': 'UNIVERSITAS NEGERI YOGYAKARTA',
    'ITB': 'INSTITUT TEKNOLOGI BANDUNG',
    'ITS': 'INSTITUT TEKNOLOGI SEPULUH NOPEMBER',
    'UNNES': 'UNIVERSITAS NEGERI SEMARANG',
    'UNESA': 'UNIVERSITAS NEGERI SURABAYA',
    'UNS': 'UNIVERSITAS SEBELAS MARET',
    'UNDIP': 'UNIVERSITAS DIPONEGORO',
    'UNBRAW': 'UNIVERSITAS BRAWIJAYA',
    'UB': 'UNIVERSITAS BRAWIJAYA',
    'UNPAD': 'UNIVERSITAS PADJADJARAN',
  };

  if (replacements[normalized]) {
    normalized = replacements[normalized];
  }

  // Regex replacements for SMA/SMP/SD Negeri with space variations
  // SMAN 1 -> SMA NEGERI 1
  // SMA N 1 -> SMA NEGERI 1
  normalized = normalized.replace(/\bSMAN\s+(\d+)\b/g, 'SMA NEGERI $1');
  normalized = normalized.replace(/\bSMA\s+N\s+(\d+)\b/g, 'SMA NEGERI $1');
  
  // SMKN 1 -> SMK NEGERI 1
  normalized = normalized.replace(/\bSMKN\s+(\d+)\b/g, 'SMK NEGERI $1');
  normalized = normalized.replace(/\bSMK\s+N\s+(\d+)\b/g, 'SMK NEGERI $1');
  normalized = normalized.replace(/\bSMKN\b/g, 'SMK NEGERI');
  
  // Specific fix: SMA 1 GAMPING -> SMA NEGERI 1 GAMPING
  normalized = normalized.replace(/\bSMA\s+(\d+)\s+GAMPING\b/g, 'SMA NEGERI $1 GAMPING');
  normalized = normalized.replace(/\bSMA\s+1\s+GAMPING\b/g, 'SMA NEGERI 1 GAMPING');

  normalized = normalized.replace(/\bSMPN\s+(\d+)\b/g, 'SMP NEGERI $1');
  normalized = normalized.replace(/\bSMP\s+N\s+(\d+)\b/g, 'SMP NEGERI $1');

  normalized = normalized.replace(/\bSDN\s+(\d+)\b/g, 'SD NEGERI $1');
  normalized = normalized.replace(/\bSD\s+N\s+(\d+)\b/g, 'SD NEGERI $1');

  return normalized;
}
