export function formatSeedTime(time: string | null | undefined): string {
  if (!time) return '59:99:99';
  
  let formatted = time;
  
  // Convert 4 blocks (00:00:00:00) to 3 blocks (00:00:00) by taking the last 3 blocks
  const parts = time.split(':');
  if (parts.length === 4) {
    formatted = parts.slice(1).join(':');
  }
  
  // If the time is all zeros, change it to 59:99:99
  const clean = formatted.replace(/:/g, '');
  if (/^0+$/.test(clean)) {
    return '59:99:99';
  }
  
  return formatted;
}
