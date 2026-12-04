// Vite plugin that turns Markdown and YAML content into JavaScript modules at build time.
//
//   import { frontmatter, html } from './post.md'      -> front matter object + rendered HTML
//   import { frontmatter } from './post.md?meta'      -> front matter only (keeps HTML out of list pages)
//   import data from './site.yaml'                    -> parsed YAML
//
// Relative image paths in Markdown, inline HTML and front matter fields ending in "image"
// are turned into real imports, so Vite fingerprints and optimises them.
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import YAML from 'yaml';
import { Marked } from 'marked';
import { markedHighlight } from 'marked-highlight';
import hljs from 'highlight.js';

const slugify = (text) =>
  String(text).toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const marked = new Marked(
  markedHighlight({
    emptyLangClass: 'hljs',
    langPrefix: 'hljs language-',
    highlight(code, lang) {
      const language = hljs.getLanguage(lang) ? lang : 'plaintext';
      return hljs.highlight(code, { language }).value;
    },
  }),
  {
    gfm: true,
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        const id = slugify(text);
        return `<h${depth} id="${id}">${text}</h${depth}>\n`;
      },
    },
  },
);

const isRelative = (p) => p && !/^([a-z]+:|\/|#|data:)/i.test(p);
const isAsset = (p) => isRelative(p) && /\.[a-z0-9]+(\?.*)?$/i.test(p) && !/\.md$/i.test(p);

const normaliseDates = (obj) => {
  for (const [k, v] of Object.entries(obj)) {
    if (v instanceof Date) obj[k] = v.toISOString().slice(0, 10);
    else if (v && typeof v === 'object') normaliseDates(v);
  }
  return obj;
};

function compileMarkdown(file, metaOnly, isBuild) {
  const source = fs.readFileSync(file, 'utf8');
  const { data, content } = matter(source);
  const frontmatter = normaliseDates({ ...data });
  const imports = [];
  const dir = path.dirname(file);
  // Only files that really exist next to the Markdown become imports; anything else is left as written.
  const isLocalAsset = (p) => isAsset(p) && fs.existsSync(path.resolve(dir, decodeURIComponent(p.split("?")[0])));
  const assetRef = (p) => {
    const spec = p.startsWith('.') ? p : `./${p}`;
    let i = imports.findIndex((x) => x.spec === spec);
    if (i === -1) { imports.push({ spec, url: !/\.(png|jpe?g|gif|svg|webp|avif)$/i.test(p) }); i = imports.length - 1; }
    return `__ASSET_${i}__`;
  };

  for (const [k, v] of Object.entries(frontmatter)) {
    if (/image$/i.test(k) && typeof v === 'string' && isLocalAsset(v)) frontmatter[k] = assetRef(v);
  }

  let html = '';
  // Draft posts are visible in `npm run dev` only, so their text is left out of the published site.
  if (!metaOnly && !(isBuild && frontmatter.draft)) {
    html = marked.parse(content);
    html = html.replace(/(<img\b[^>]*?\bsrc=")([^"]+)(")/gi, (m, a, src, b) => (isLocalAsset(src) ? a + assetRef(src) + b : m));
    html = html.replace(/(<a\b[^>]*?\bhref=")([^"]+)(")/gi, (m, a, href, b) => (isLocalAsset(href) ? a + assetRef(href) + b : m));
    html = html.replace(/<img\b(?![^>]*\bloading=)/gi, '<img loading="lazy" decoding="async"');
    // Wide tables scroll sideways on small screens instead of breaking the layout.
    html = html.replace(/<table>/g, '<div class="table-scroll"><table>').replace(/<\/table>/g, '</table></div>');
  }

  // Front matter fields are whole values; HTML references sit inside a string literal.
  const fmCode = JSON.stringify(frontmatter).replace(/"__ASSET_(\d+)__"/g, '__a$1');
  const htmlCode = JSON.stringify(html).replace(/__ASSET_(\d+)__/g, '" + __a$1 + "');
  return [
    ...imports.map((x, i) => `import __a${i} from ${JSON.stringify(x.spec + (x.url ? '?url' : ''))};`),
    `export const frontmatter = ${fmCode};`,
    metaOnly ? '' : `export const html = ${htmlCode};`,
  ].join('\n');
}

export default function contentPlugin() {
  let isBuild = false;
  return {
    name: 'mollycode-content',
    enforce: 'pre',
    configResolved(config) { isBuild = config.command === 'build'; },
    load(id) {
      const [file, query = ''] = id.split('?');
      if (file.endsWith('.md')) {
        this.addWatchFile(file);
        return compileMarkdown(file, /(^|&)meta\b/.test(query), isBuild);
      }
      if (/\.ya?ml$/.test(file)) {
        this.addWatchFile(file);
        return `export default ${JSON.stringify(YAML.parse(fs.readFileSync(file, 'utf8')))};`;
      }
      return null;
    },
  };
}
