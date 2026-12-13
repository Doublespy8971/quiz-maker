export function getReadableTextColor(
    hexColor,
    lightColor = '#FFFFFF',
    darkColor = '#000000'
) {
    if (typeof hexColor !== 'string') return lightColor;

    const cleaned = hexColor.replace('#', '').trim();
    const fullHex =
        cleaned.length === 3
            ? cleaned
                .split('')
                .map((char) => char + char)
                .join('')
            : cleaned;

    if (fullHex.length !== 6) return lightColor;

    const r = parseInt(fullHex.slice(0, 2), 16);
    const g = parseInt(fullHex.slice(2, 4), 16);
    const b = parseInt(fullHex.slice(4, 6), 16);

    if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
        return lightColor;
    }

    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness >= 150 ? darkColor : lightColor;
}