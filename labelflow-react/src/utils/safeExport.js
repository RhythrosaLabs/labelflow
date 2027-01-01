// All blog fields are plain text, including strings that resemble markup.
export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[ch]);
}

export function blogHtml(title, content) {
  const escapedTitle = escapeHtml(title);
  const escapedContent = escapeHtml(content).replace(/\r\n|\r|\n/g, '<br>');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"><title>${escapedTitle}</title></head><body><h1>${escapedTitle}</h1><div>${escapedContent}</div></body></html>`;
}

export function csvCell(value) {
  let text = String(value ?? '');
  // Quoting by itself does not stop spreadsheet formula interpretation.
  if (/^[\s\uFEFF]*[=+\-@]/u.test(text) || /^[\t\r\n]/u.test(text)) text = "'" + text;
  return `"${text.replace(/"/g, '""')}"`;
}

export function assetsCsv(assets) {
  return ['Name,Type,Size,Date', ...assets.map(a => [a.name, a.type, a.size, a.date].map(csvCell).join(','))].join('\r\n');
}

export function downloadText(text, mimeType, name) {
  const url = URL.createObjectURL(new Blob([text], { type: mimeType }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  // Defer cleanup until the browser has consumed the download URL.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function safeResourceUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const url = new URL(value.trim());
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return '';
    return url.href;
  } catch {
    return '';
  }
}
