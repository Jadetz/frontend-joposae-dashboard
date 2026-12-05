// Word-level difference between the old and new text of one field, for the Sebelum/Sesudah box
// in the FAQ history panel (faq-riwayat.png). Pure function, no React.
//
// Returns { before, after }: lists of { text, changed } pieces. before marks removed words,
// after marks added words. Spaces are kept as their own pieces so the text reads as typed.
//
// Longest common subsequence over words. A FAQ answer is at most 3000 characters (about 500 words),
// so the table stays small; above MAX_CELLS the whole text is shown as replaced instead, so a huge
// value written straight into the database cannot freeze the page.
const MAX_CELLS = 400_000;

const splitWords = (text) => (text ?? "").split(/(\s+)/).filter(Boolean);

const wholeReplace = (oldWords, newWords) => ({
  before: oldWords.map((text) => ({ text, changed: true })),
  after: newWords.map((text) => ({ text, changed: true })),
});

export function wordDiff(oldText, newText) {
  const oldWords = splitWords(oldText);
  const newWords = splitWords(newText);
  if (oldWords.length * newWords.length > MAX_CELLS) {
    return wholeReplace(oldWords, newWords);
  }

  // lengths[i][j] = longest common run of oldWords from i and newWords from j
  const lengths = Array.from({ length: oldWords.length + 1 }, () =>
    new Array(newWords.length + 1).fill(0),
  );
  for (let i = oldWords.length - 1; i >= 0; i -= 1) {
    for (let j = newWords.length - 1; j >= 0; j -= 1) {
      lengths[i][j] =
        oldWords[i] === newWords[j]
          ? lengths[i + 1][j + 1] + 1
          : Math.max(lengths[i + 1][j], lengths[i][j + 1]);
    }
  }

  const before = [];
  const after = [];
  let i = 0;
  let j = 0;
  while (i < oldWords.length && j < newWords.length) {
    if (oldWords[i] === newWords[j]) {
      before.push({ text: oldWords[i], changed: false });
      after.push({ text: newWords[j], changed: false });
      i += 1;
      j += 1;
    } else if (lengths[i + 1][j] >= lengths[i][j + 1]) {
      before.push({ text: oldWords[i], changed: true });
      i += 1;
    } else {
      after.push({ text: newWords[j], changed: true });
      j += 1;
    }
  }
  for (; i < oldWords.length; i += 1) {
    before.push({ text: oldWords[i], changed: true });
  }
  for (; j < newWords.length; j += 1) {
    after.push({ text: newWords[j], changed: true });
  }
  return { before, after };
}
