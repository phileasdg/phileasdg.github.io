import YAML from 'yaml';

// Real YAML parsing, because the CMS writes multi-line lists and quoted strings.
export function parseFrontMatter(fileContent) {
  const normalized = fileContent.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---[ \t]*(\n|$)/);
  if (!match) return { data: {}, content: fileContent };

  let data;
  try {
    data = YAML.parse(match[1]);
  } catch (err) {
    return { data: {}, content: fileContent };
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { data: {}, content: fileContent };
  }
  for (const key of Object.keys(data)) {
    if (data[key] === null || data[key] === '') delete data[key];
  }
  // The site expects relative media paths.
  if (typeof data.thumbnail === 'string') data.thumbnail = data.thumbnail.replace(/^\/(?=media\/)/, '');

  return { data, content: normalized.slice(match[0].length).trim() };
}
