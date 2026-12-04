// Creates a new blog post:  npm run new-post "My post title"
// The post is created as a draft; remove `draft: true` when it's ready to publish.
import fs from 'node:fs';
import path from 'node:path';

const title = process.argv.slice(2).join(' ').trim();
if (!title) {
  console.error('Usage: npm run new-post "My post title"');
  process.exit(1);
}
const today = new Date().toISOString().slice(0, 10);
const folder = today.replaceAll('-', '');
const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const dir = path.resolve(import.meta.dirname, '..', 'content', 'blog', folder);
const file = path.join(dir, `${slug}.md`);
if (fs.existsSync(file)) {
  console.error(`${file} already exists`);
  process.exit(1);
}
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(file, `---
title: ${JSON.stringify(title)}
description: One sentence about the post, shown in the blog list, search results and link previews.
date: '${today}'
series: ''
draft: true
---
Write your post here in Markdown. Put any images in this folder and use them like this:

![What the picture shows](my-picture.png)

\`\`\`csharp
var answer = 42;
\`\`\`
`);
console.log(`Created ${path.relative(process.cwd(), file)}\nIt will appear at /blog/${folder}/${slug}`);
