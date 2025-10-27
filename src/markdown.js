const escapeHtml = input =>
  input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const wrapParagraphs = text =>
  text
    .split(/\n{2,}/)
    .map(block => {
      const trimmed = block.trim();
      if (!trimmed) return "";
      if (/^<\/?(h\d|ul|ol|pre|blockquote|table|li|code)/i.test(trimmed)) {
        return trimmed;
      }
      return `<p>${trimmed}</p>`;
    })
    .join("\n");

export const markdownToHtml = markdown => {
  if (!markdown) return "";
  const escaped = escapeHtml(markdown);

  let html = escaped;

  // code blocks
  html = html.replace(/```([\s\S]*?)```/g, (_, code) => `<pre><code>${code}</code></pre>`);

  // inline code
  html = html.replace(/`([^`]+)`/g, (_, code) => `<code>${code}</code>`);

  // headings
  for (let i = 6; i >= 1; i -= 1) {
    const pattern = new RegExp(`^${"#".repeat(i)}\\s+(.+)$`, "gm");
    html = html.replace(pattern, `<h${i}>$1</h${i}>`);
  }

  // bold and italic
  html = html
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");

  // unordered lists
  html = html.replace(/(^|\n)([-*])\s+([^\n]+)/g, (_, prefix, _marker, item) => {
    const listItem = `<li>${item}</li>`;
    return `${prefix}<ul>${listItem}</ul>`;
  });

  // merge sequential lists
  html = html.replace(/<\/ul>\n<ul>/g, "");

  // links
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

  return wrapParagraphs(html);
};
