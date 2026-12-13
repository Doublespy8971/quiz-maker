export function normalizeTag(rawTag) {
    return (rawTag || '')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ');
}

export function normalizeCourseCode(rawCode) {
    return (rawCode || '')
        .trim()
        .toUpperCase()
        .replace(/\s+/g, '');
}

export function normalizeTagsList(rawTags, maxCount = 5) {
    const list = Array.isArray(rawTags)
        ? rawTags
        : String(rawTags || '').split(',');

    const unique = [];
    for (const item of list) {
        const clean = normalizeTag(item);
        if (clean && !unique.includes(clean)) {
            unique.push(clean);
        }
        if (unique.length >= maxCount) break;
    }
    return unique;
}