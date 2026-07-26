function seededUnit(index, seed, channel) {
  let value = (index + 1) * 374761393 + seed * 668265263 + channel * 69069;
  value = (value ^ (value >>> 13)) * 1274126177;
  value = value ^ (value >>> 16);
  return (value >>> 0) / 4294967295;
}

function ranged(index, seed, channel, min, max) {
  return min + seededUnit(index, seed, channel) * (max - min);
}

export function getTitleSize(title) {
  const length = Array.from(title || "").length;
  if (length <= 5) return 68;
  if (length <= 10) return 58;
  return 48;
}

export function getDiaryTitleSize(title) {
  const length = Array.from(title || "").length;
  if (length <= 6) return 72;
  if (length <= 9) return 60;
  return 50;
}

export function getDiaryBodySize(lines) {
  return Array.isArray(lines) && lines.length >= 3 ? 32 : 36;
}

export function getGlyphStyle(index, seed = 17) {
  return {
    rotate: ranged(index, seed, 1, -2.5, 2.5),
    offsetY: ranged(index, seed, 2, -3, 3),
    opacity: ranged(index, seed, 3, 0.84, 1),
    delay: index * 74,
  };
}

export function getParagraphGlyphStyle(index, seed = 29) {
  return {
    rotate: ranged(index, seed, 4, -1.2, 1.2),
    offsetY: ranged(index, seed, 5, -1.6, 1.6),
    opacity: ranged(index, seed, 6, 0.9, 1),
    delay: 620 + index * 38,
  };
}
