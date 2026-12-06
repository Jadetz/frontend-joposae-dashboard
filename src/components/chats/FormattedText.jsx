import { parseWhatsAppFormat } from "../../lib/whatsAppFormat.js";

// Message text with WhatsApp formatting, built only from React elements: no innerHTML and no
// automatic links, so a customer's text can never turn into markup or a clickable address
// (brief, attack map 1). Line breaks come from whitespace-pre-wrap on the bubble.
function FormattedText({ text }) {
  return parseWhatsAppFormat(text).map((piece, index) => {
    let node = piece.text;
    if (piece.mono) {
      node = <code className="font-mono text-[0.92em]">{node}</code>;
    }
    if (piece.strike) {
      node = <s>{node}</s>;
    }
    if (piece.italic) {
      node = <em>{node}</em>;
    }
    if (piece.bold) {
      node = <strong className="font-bold">{node}</strong>;
    }
    // The pieces never move or change on their own, so their position is a stable key
    return <span key={index}>{node}</span>;
  });
}

export default FormattedText;
