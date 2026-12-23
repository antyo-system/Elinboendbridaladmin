import { COLOR_PRESETS } from '../constants/bridalOptions.ts'

export function normalizeHexColor(value: string): string | null {
  const hex = value.trim().replace(/^#/, '')

  if (/^[\da-f]{3}$/i.test(hex)) {
    return `#${hex
      .split('')
      .map((digit) => `${digit}${digit}`)
      .join('')
      .toUpperCase()}`
  }

  if (/^[\da-f]{6}$/i.test(hex)) {
    return `#${hex.toUpperCase()}`
  }

  return null
}

export function getColorNameSuggestion(value: string): string | null {
  const normalizedHex = normalizeHexColor(value)
  if (!normalizedHex) return null

  const preset = COLOR_PRESETS.find(
    (color) => normalizeHexColor(color.hex) === normalizedHex
  )
  if (preset) return preset.name

  const red = parseInt(normalizedHex.slice(1, 3), 16) / 255
  const green = parseInt(normalizedHex.slice(3, 5), 16) / 255
  const blue = parseInt(normalizedHex.slice(5, 7), 16) / 255
  const max = Math.max(red, green, blue)
  const min = Math.min(red, green, blue)
  const lightness = (max + min) / 2
  const delta = max - min

  if (delta === 0) {
    if (lightness <= 0.12) return 'Black'
    if (lightness >= 0.94) return 'White'
    if (lightness <= 0.3) return 'Custom · Dark Gray'
    if (lightness >= 0.75) return 'Custom · Light Gray'
    return 'Custom · Gray'
  }

  let hue: number
  if (max === red) {
    hue = ((green - blue) / delta) % 6
  } else if (max === green) {
    hue = (blue - red) / delta + 2
  } else {
    hue = (red - green) / delta + 4
  }
  hue = (hue * 60 + 360) % 360

  const hueName =
    hue < 15 || hue >= 345
      ? 'Red'
      : hue < 45
        ? 'Orange'
        : hue < 70
          ? 'Yellow'
          : hue < 165
            ? 'Green'
            : hue < 200
              ? 'Cyan'
              : hue < 255
                ? 'Blue'
                : hue < 285
                  ? 'Purple'
                  : hue < 330
                    ? 'Magenta'
                    : 'Pink'

  const shade =
    lightness <= 0.32
      ? `Dark ${hueName}`
      : lightness >= 0.78
        ? `Light ${hueName}`
        : lightness >= 0.68 && delta / (1 - Math.abs(2 * lightness - 1)) < 0.65
          ? `Pastel ${hueName}`
          : hueName

  return `Custom · ${shade}`
}
