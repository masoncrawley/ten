// Usage: node tools/check-weekly.js <current weekly.json> <new weekly.json>
// Passes only if the new file keeps everything in the current one and adds one valid week of content.
import { readFileSync } from 'node:fs';
import { CARDS } from '../js/cards.js';
import { LESSONS } from '../js/lessons.js';
import { MOTIFS } from '../js/art.js';
import { checkUpdate } from '../js/weekly-rules.js';

const [before, after] = process.argv.slice(2).map(f => JSON.parse(readFileSync(f, 'utf8')));
const problems = checkUpdate(before, after, {
  motifs: Object.keys(MOTIFS),
  lessonTopics: Object.fromEntries(Object.entries(LESSONS).map(([id, l]) => [id, l.topic])),
  headlines: CARDS.map(c => c.head),
});
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`OK: ${after.cards.length - before.cards.length} new cards, everything already there is unchanged`);
