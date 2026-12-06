// WhatsApp text formatting turned into plain pieces, so the chat shows a message the way the
// customer's phone does: *bold*, _italic_, ~strike~, ```mono```. Pure function, no HTML: every
// piece is rendered by React as text, so nothing a customer types can become markup or a link.
//
// Returns [{ text, bold, italic, strike, mono }]. Rules, the same as WhatsApp's:
// - an opening marker sits at the start or after a space/punctuation, and is followed by a
//   non-space; a closing marker follows a non-space and sits at the end or before a non-letter;
// - *, _ and ~ never run across a line break; ``` may span lines and is never parsed inside;
// - a marker without a partner stays as a literal character.

const MARKERS = { "*": "bold", _: "italic", "~": "strike" };
const MONO = "```";
const PLAIN = { bold: false, italic: false, strike: false, mono: false };

const isWordChar = (char) => char !== undefined && /[\p{L}\p{N}]/u.test(char);
const isSpace = (char) => char === undefined || /\s/.test(char);

const opensAt = (text, index) =>
  !isWordChar(text[index - 1]) &&
  !isSpace(text[index + 1]) &&
  text[index + 1] !== text[index];

// Where the partner of the marker at openIndex is, or -1
const findClose = (text, openIndex) => {
  const marker = text[openIndex];
  for (let index = openIndex + 2; index < text.length; index += 1) {
    if (text[index] === "\n") {
      return -1;
    }
    if (
      text[index] === marker &&
      !isSpace(text[index - 1]) &&
      !isWordChar(text[index + 1])
    ) {
      return index;
    }
  }
  return -1;
};

// The end of the line that index sits on: no *, _ or ~ pair can reach past it
const lineEnd = (text, index) => {
  const newline = text.indexOf("\n", index);
  return newline === -1 ? text.length : newline;
};

const parseInto = (text, style, pieces) => {
  // Per marker: up to where a search already found no partner. A later opening on the same
  // line would search a shorter stretch of the same text and fail too, so it is skipped. This
  // keeps a hostile line like "*a *a *a ..." linear instead of one full scan per marker.
  const noPartnerBefore = {};
  let buffer = "";
  const flush = () => {
    if (buffer !== "") {
      pieces.push({ text: buffer, ...style });
      buffer = "";
    }
  };

  let index = 0;
  while (index < text.length) {
    if (text.startsWith(MONO, index)) {
      const end = text.indexOf(MONO, index + MONO.length);
      if (end > index + MONO.length) {
        flush();
        pieces.push({
          text: text.slice(index + MONO.length, end),
          ...style,
          mono: true,
        });
        index = end + MONO.length;
        continue;
      }
    }
    const marker = text[index];
    const key = MARKERS[marker];
    const worthSearching =
      key &&
      !style[key] &&
      index >= (noPartnerBefore[marker] ?? 0) &&
      opensAt(text, index);
    if (worthSearching) {
      const end = findClose(text, index);
      if (end !== -1) {
        flush();
        parseInto(
          text.slice(index + 1, end),
          { ...style, [key]: true },
          pieces,
        );
        index = end + 1;
        continue;
      }
      noPartnerBefore[marker] = lineEnd(text, index);
    }
    buffer += text[index];
    index += 1;
  }
  flush();
};

export const parseWhatsAppFormat = (text) => {
  const pieces = [];
  parseInto(String(text ?? ""), PLAIN, pieces);
  return pieces;
};
