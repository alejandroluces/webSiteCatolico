#!/usr/bin/env node
// Editorial corrections, before running the full pipeline. No database writes.
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const chile = require('../telegram/data/readings-chile-2026-12.json');
const { generatePrayer } = require('../../Evangelio/lib/openai.js');
for (let day = 1; day <= 31; day++) {
  const dd = String(day).padStart(2, '0');
  const date = `2026-12-${dd}`;
  const file = `public/images/gospels/${dd}122026.json`;
  let json;
  try { json = JSON.parse(await fs.readFile(file, 'utf8')); }
  catch (error) { if (day !== 12 || error.code !== 'ENOENT') throw error; json = { date, formattedDate: 'sábado, 12 de diciembre de 2026', imagePath: null }; }
  const alreadyReviewed = json.editorial_review === 'Chile diciembre 2026';
  if (chile[date]) {
    const readings = chile[date];
    const gospel = readings.sections.find(s => s.kind === 'gospel');
    const others = readings.sections.filter(s => s.kind !== 'gospel');
    json.gospel = { title: 'Evangelio del Día', reference: gospel.reference.replace(/^.*según san /u, ''),
      text: gospel.paragraphs.join('\n\n'), url: readings.sourceUrl,
      reading: { title: 'Lecturas del día', reference: others.map(s => s.reference).join('; '),
        text: others.map(s => `${s.title}\n${s.reference}\n\n${s.paragraphs.join('\n\n')}`).join('\n\n') } };
    if (!alreadyReviewed && [12, 25].includes(day)) json.prayer = await generatePrayer(json.gospel);
  } else {
    // Vatican puts the citation in the first text paragraph on most dates.
    const match = json.gospel.text.match(/^(Mateo|Marcos|Lucas|Juan)\s+(\d[\d\s,.;–—\-abc]*)/u);
    if (match) {
      json.gospel.reference = `${match[1]} ${match[2].trim()}`;
      json.gospel.text = json.gospel.text.slice(match[0].length).trim();
    }
    const text = json.gospel.reading?.text || '';
    const refs = [...text.matchAll(/((?:[12] )?(?:Isa[ίí]as|Génesis|Samuel|Pedro|Corintios|Tesalonicenses|Efesios|Romanos|Hebreos|Números|Sofon[ίí]as|Jerem[ίí]as|Jueces|Cantar de los Cantares|Malaqu[ίí]as|Hechos|Juan))\s+(\d[\d\s,.;–—\-abc]*)/gu)];
    if (refs.length) json.gospel.reading.reference = refs.map(m => `${m[1]} ${m[2].trim()}`.replaceAll('ί', 'í')).join('; ');
  }
  const reviewedReadingReferences = {
    1: 'Isaías 11, 1-10', 2: 'Isaías 25, 6-10',
    6: 'Isaías 40, 1-5. 9-11; 2 Pedro 3, 8-14',
    20: '2 Samuel 7, 1-5. 8b-12. 14a. 16; Romanos 16, 25-27',
  };
  if (reviewedReadingReferences[day]) json.gospel.reading.reference = reviewedReadingReferences[day];
  if (!json.prayer || !/Amén[.!]?\s*$/u.test(json.prayer)) throw new Error(`Oración incompleta: ${date}`);
  if (!/\d/u.test(json.gospel.reference)) throw new Error(`Referencia sin versículos: ${date}`);
  json.editorial_review = 'Chile diciembre 2026';
  await fs.writeFile(file, JSON.stringify(json, null, 2) + '\n');
  const saintFile = `public/images/santo-del-dia/${dd}122026.json`;
  const saint = JSON.parse(await fs.readFile(saintFile, 'utf8'));
  // Publish the sourced biography, not unsupported details added by the generator.
  delete saint.saint.biography;
  if (saint.saint.imagePath) saint.saint.imagePath = path.basename(saint.saint.imagePath);
  await fs.writeFile(saintFile, JSON.stringify(saint, null, 2) + '\n');
  console.log(date, json.gospel.reference);
}
