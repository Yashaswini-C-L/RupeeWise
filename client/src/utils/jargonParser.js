import { JARGON_MAP, JARGON_TERMS } from '@shared/financialConstants.js';

/**
 * Resolves a term string or alias to a Jargon Buster entry.
 */
export function findJargonEntry(termOrId) {
  if (!termOrId) return null;
  const key = String(termOrId).trim().toLowerCase();
  return (
    JARGON_MAP[key] ||
    JARGON_TERMS.find((item) => item.id === key || item.term.toLowerCase() === key) ||
    null
  );
}

/**
 * Splits text containing `[[Term]]` tokens into renderable text and jargon segments.
 */
export function parseJargonSegments(text = '') {
  const regex = /\[\[([^\]]+)\]\]/g;
  const segments = [];
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: 'text',
        value: text.slice(lastIndex, match.index),
      });
    }

    const rawLabel = match[1];
    const entry = findJargonEntry(rawLabel);

    if (entry) {
      segments.push({
        type: 'jargon',
        value: rawLabel,
        entry,
      });
    } else {
      segments.push({
        type: 'text',
        value: rawLabel,
      });
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    segments.push({
      type: 'text',
      value: text.slice(lastIndex),
    });
  }

  return segments;
}
