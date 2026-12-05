export function selectVariant(variants: string[], locationId: number, serviceId: number, salt = 0): string {
  if (!variants || variants.length === 0) return "";
  // Non-linear 32-bit mix avoids periodic collisions (e.g. lcm(4,3,2)=12) across CONTENT_SALT values
  let h = Math.imul(locationId ^ 0x9e3779b9, 2654435761) ^ Math.imul(serviceId + 1, 2246822519) ^ Math.imul(salt + 17, 3266489917);
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
  const idx = ((h ^ (h >>> 16)) >>> 0) % variants.length;
  return variants[idx];
}
