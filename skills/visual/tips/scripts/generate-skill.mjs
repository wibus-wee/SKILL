#!/usr/bin/env node
/*
 * Generate SKILL.md for this tips skill from the *.prompt.md files.
 *
 * Contract of a tip file:
 * - filename: `<slug>.prompt.md`, lowercase kebab-case.
 * - YAML frontmatter (first thing in the file):
 *     title:       display name used in the index
 *     description: one line, the trigger scene in the established form
 *                  "你正在<场景>" — the body usually repeats it as its opening
 *     keywords:    comma-separated lowercase English retrieval keywords;
 *                  they feed the SKILL.md description, so write them for
 *                  agent recall (component names, techniques, symptoms)
 * - body: the anti-pattern to reject, numbered rules, verification matrix.
 *
 * Usage: node scripts/generate-skill.mjs [--check]
 *   --check  verify SKILL.md is up to date without writing (for CI).
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const skillDir = dirname(dirname(fileURLToPath(import.meta.url)));

// Minimal YAML subset parser: flat keys with scalar or list values.
// Both flow style (key: [a, b]) and block style (key:\n  - a) are accepted.
function parseFrontmatter(file) {
  const text = readFileSync(join(skillDir, file), 'utf8');
  if (!text.startsWith('---\n')) throw new Error(`${file}: missing YAML frontmatter`);
  const end = text.indexOf('\n---\n', 4);
  if (end === -1) throw new Error(`${file}: unterminated YAML frontmatter`);

  const data = {};
  let listKey = null;
  for (const rawLine of text.slice(4, end).split('\n')) {
    if (!rawLine.trim()) continue;
    const item = rawLine.match(/^\s*-\s+(.+)$/);
    if (item) {
      if (!listKey) throw new Error(`${file}: list item without a key: ${rawLine}`);
      data[listKey].push(unquote(item[1].trim()));
      continue;
    }
    const kv = rawLine.match(/^([A-Za-z_][\w-]*):(?:\s+(.*))?$/);
    if (!kv) throw new Error(`${file}: unsupported frontmatter line: ${rawLine}`);
    const [, key, value] = kv;
    if (value === undefined || value === '') {
      data[key] = [];
      listKey = key;
    } else if (value.startsWith('[')) {
      data[key] = value.replace(/^\[|\]$/g, '').split(',').map(s => unquote(s.trim())).filter(Boolean);
      listKey = null;
    } else {
      data[key] = unquote(value);
      listKey = null;
    }
  }

  const missing = ['title', 'description', 'keywords'].filter(k => {
    const v = data[k];
    return v === undefined || (Array.isArray(v) && v.length === 0) || v === '';
  });
  if (missing.length) throw new Error(`${file}: frontmatter missing ${missing.join(', ')}`);
  if (!Array.isArray(data.keywords)) {
    data.keywords = data.keywords.split(',').map(s => s.trim()).filter(Boolean);
  }
  if (!data.description.startsWith('你正在')) {
    throw new Error(`${file}: description must start with 你正在`);
  }
  return data;
}

function unquote(s) {
  if (s.startsWith('"') && s.endsWith('"')) {
    return s.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  }
  if (s.startsWith("'") && s.endsWith("'")) {
    return s.slice(1, -1).replace(/''/g, "'");
  }
  return s;
}

const files = readdirSync(skillDir)
  .filter(f => f.endsWith('.prompt.md'))
  .sort((a, b) => a.localeCompare(b));

if (files.length === 0) throw new Error('no *.prompt.md files found');

const tips = files.map(f => {
  const slug = f.replace(/\.prompt\.md$/, '');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`${f}: filename must be lowercase kebab-case`);
  }
  return { file: f, slug, ...parseFrontmatter(f) };
});

function mdCell(s) {
  return s.replace(/\|/g, '\\|');
}

const indexRows = tips
  .map(t => `| ${mdCell(t.title)} | [${t.file}](./${t.file}) | ${mdCell(t.description.replace(/^你正在/, '').replace(/[。\s]+$/, ''))} |`)
  .join('\n');

// Fold tip keywords into the skill description, skipping words already
// implied by the fixed prefix so the description stays readable.
function keywordsSentence() {
  const fixed = 'implementing or auditing interface components and interactions';
  const seen = new Set(fixed.split(/\s+/));
  const collected = [];
  for (const tip of tips) {
    for (const kw of tip.keywords) {
      const norm = kw.toLowerCase();
      if (seen.has(norm)) continue;
      seen.add(norm);
      collected.push(norm);
    }
  }
  return collected.join(', ');
}

const content = `---
name: tips
description: Implement or review UI details without trusting numeric equality as visual equality. Use when implementing or auditing interface components and interactions — ${keywordsSentence()} — and route to the matching tip file, which pairs design-perception rules with concrete verification requirements.
---

# UI Implementation Tips

A collection of focused implementation prompts for the visual and interaction
details that decide whether a UI feels correct. Each tip is a self-contained
prompt file: it states the scene you are in, the anti-pattern to reject, the
rules that govern the technique, and the verification matrix the result must
pass.

## How to use this skill

1. Identify which tip matches the work you are about to do — implementing or
   reviewing. The index below lists every tip with the scene it applies to.
2. Read the full tip file before writing or changing code. The index table
   is a routing index, not a substitute for the rules inside the file.
3. Apply the tip's verification matrix as part of your definition of done.
   A tip is not applied unless its verification requirements were checked.
4. When several tips apply, read all of them. They are designed to compose:
   for example, pill button spacing depends on typography metrics and optical
   density, and a hover menu's geometry depends on shape continuity.
5. Do not treat numeric token equality as the goal. Across these tips the
   recurring rule is that visual equality is what matters, and it usually
   requires compensating font metrics, shape geometry, and context.

## Tips index

| Technique | File | Applies when you are |
| --- | --- | --- |
${indexRows}

## Adding a tip

1. Create \`<slug>.prompt.md\` in this directory, lowercase kebab-case.
2. Start the file with YAML frontmatter:

   \`\`\`yaml
   ---
   title: Sidebar Toggle Stability
   description: 你正在实现可折叠 sidebar 或其他布局切换控件
   keywords: [sidebar collapse, toggle button, layout shift]
   ---
   \`\`\`

   - \`title\`: display name for the index.
   - \`description\`: the trigger scene in the established form
     \`你正在<场景>\`. It routes users to the tip, so name the concrete
     components or situations it governs.
   - \`keywords\`: lowercase English retrieval keywords. They are folded into
     the SKILL.md description, so write them for agent recall — component
     names, techniques, symptoms — not as a summary of the tip.
3. Write the body in the established shape: opening trigger statement, the
   anti-pattern to reject, numbered rules, and a verification matrix. Include
   implementation math or code when the technique has one correct geometric
   model.
4. Regenerate this file: \`node scripts/generate-skill.mjs\`. Commit the tip
   and the regenerated SKILL.md together. Do not edit the index or the
   frontmatter description by hand.
`;

const target = join(skillDir, 'SKILL.md');

if (process.argv.includes('--check')) {
  const current = readFileSync(target, 'utf8');
  if (current !== content) {
    console.error('SKILL.md is out of date. Run: node scripts/generate-skill.mjs');
    process.exit(1);
  }
  console.log('SKILL.md is up to date.');
} else {
  writeFileSync(target, content);
  console.log(`SKILL.md written: ${tips.length} tips indexed.`);
}
