#!/usr/bin/env node
/*
 * Generate SKILL.md for this tips skill from the *.prompt.md files.
 *
 * Contract of a tip file:
 * - name: `<slug>.prompt.md`, lowercase kebab-case; the slug is the technique name.
 * - first content line: the trigger statement, written in Chinese as
 *   “你正在<场景>。” — the skill description and index use it verbatim.
 * - optional leading `# Title` heading is skipped when finding that line.
 *
 * Usage: node scripts/generate-skill.mjs [--check]
 *   --check  verify SKILL.md is up to date without writing (for CI).
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const skillDir = dirname(dirname(fileURLToPath(import.meta.url)));

function triggerOf(file) {
  const lines = readFileSync(join(skillDir, file), 'utf8').split('\n');
  const first = lines.map(l => l.trim()).find(l => l && !l.startsWith('#'));
  if (!first) throw new Error(`${file}: no trigger line found`);
  if (!first.startsWith('你正在')) {
    throw new Error(`${file}: first line must be the trigger statement starting with 你正在`);
  }
  // Scene = first sentence of the trigger line, without the 你正在 prefix.
  const sentence = first.split(/[。\.]/)[0].replace(/^你正在/, '').replace(/[，,\s]+$/, '');
  return { line: first, scene: sentence };
}

function titleCase(slug) {
  return slug.split('-').map(w => w === 'ui' ? 'UI' : w[0].toUpperCase() + w.slice(1)).join(' ');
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
  return { file: f, slug, ...triggerOf(f) };
});

const indexRows = tips
  .map(t => `| ${titleCase(t.slug)} | [${t.file}](./${t.file}) | ${t.scene} |`)
  .join('\n');

const content = `---
name: tips
description: Implement or review UI details without trusting numeric equality as visual equality. Use when implementing or auditing interface components and interactions — buttons, pills, navigation active states, sidebars, tabs, scrollable lists, hover cards, tooltips, menus, popovers, nested actions, forms, typography, icons, spacing, density, colors, themes, layout animations, destructive actions — and routing to one focused tip that pairs design-perception rules with concrete verification requirements.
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

1. Create \`<slug>.prompt.md\` in this directory. The slug is lowercase
   kebab-case and becomes the technique name.
2. Write the first content line as the trigger statement in the established
   form: \`你正在<场景>。\` It routes users to the tip, so name the concrete
   components or situations it governs. An optional \`# Title\` heading may
   precede it.
3. Write the body in the established shape: the anti-pattern to reject,
   numbered rules, and a verification matrix. Include implementation math or
   code when the technique has one correct geometric model.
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
