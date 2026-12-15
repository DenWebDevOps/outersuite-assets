// RTF uses signed UTF-16 code units followed by a one-character fallback.
function rtfText(value) {
  return value.replace(/[\\{}\n\t]|[^\x20-\x7e]/g, (char) => {
    if ("\\{}".includes(char)) return "\\" + char;
    if (char === "\n") return "\\par\n";
    if (char === "\t") return "\\tab ";
    const code = char.charCodeAt(0);
    if (code < 32 || code === 127) return "";
    return "\\u" + (code >= 32768 ? code - 65536 : code) + "?";
  });
}
