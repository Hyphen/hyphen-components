const MAX_LISTED = 50;

const escapeHtml = (text) =>
  String(text).replace(
    /[&<>"]/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]
  );

const headline = ({ compared, changed, errors }) =>
  `${compared} comparisons, ${changed.length} changed, ${errors.length} failed to render`;

/** Markdown for the GitHub Actions job summary. */
function renderMarkdown(result) {
  const section = (title, lines) =>
    lines.length === 0
      ? []
      : [
          `### ${title}`,
          '',
          ...lines.slice(0, MAX_LISTED).map((line) => `- ${line}`),
          ...(lines.length > MAX_LISTED
            ? [`- …and ${lines.length - MAX_LISTED} more`]
            : []),
          '',
        ];

  return [
    '## Visual diff',
    '',
    headline(result),
    '',
    ...section(
      'Changed',
      result.changed.map(
        ({ name, changedPixels }) => `\`${name}\` (${changedPixels} pixels)`
      )
    ),
    ...section(
      'Failed to render',
      result.errors.map(({ name, message }) => `\`${name}\`: ${message}`)
    ),
    ...section(
      'Nothing to compare with',
      result.added.map((id) => `\`${id}\``)
    ),
    ...section(
      'Removed stories',
      result.removed.map((id) => `\`${id}\``)
    ),
  ].join('\n');
}

/** A standalone page showing before, after and diff images side by side. */
function renderHtml(result) {
  const figure = (name, kind) =>
    `<figure><figcaption>${kind}</figcaption><img loading="lazy" alt="${escapeHtml(name)}, ${kind}" src="${escapeHtml(name)}.${kind}.png"></figure>`;

  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Visual diff</title>
<style>
  body { font: 14px system-ui, sans-serif; margin: 24px; color: #222; background: #fff; }
  .row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  figure { margin: 0; }
  img { max-width: 100%; border: 1px solid #ccc; }
  section { margin-block: 32px; }
</style>
<h1>Visual diff</h1>
<p>${headline(result)}</p>
${result.errors.map(({ name, message }) => `<p><strong>${escapeHtml(name)}</strong> failed to render: ${escapeHtml(message)}</p>`).join('\n')}
${result.changed
  .map(
    ({ name, changedPixels }) =>
      `<section><h2>${escapeHtml(name)}</h2><p>${changedPixels} pixels changed</p><div class="row">${['before', 'after', 'diff'].map((kind) => figure(name, kind)).join('')}</div></section>`
  )
  .join('\n')}
</html>
`;
}

module.exports = { renderMarkdown, renderHtml };
