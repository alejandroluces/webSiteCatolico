#!/usr/bin/env node
import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { preparePdfMessage } = require('../telegram/scripts/dominicosPdf.js');
const { renderReadingsPdf } = require('../telegram/scripts/readingsPdf.js');
const output = '.local-archive/december-2026/pdfs';
await fs.mkdir(output, { recursive: true });
const report = [];
for (let day = 1; day <= 31; day++) {
  const date = `2026-12-${String(day).padStart(2, '0')}`;
  try {
    const { payload: { readings } } = await preparePdfMessage(date);
    const bytes = await renderReadingsPdf(readings);
    await fs.writeFile(`${output}/${date}.pdf`, bytes);
    await fs.writeFile(`${output}/${date}.json`, JSON.stringify(readings, null, 2));
    report.push({ date, ready: true, bytes: bytes.length, source: readings.sourceUrl, sections: readings.sections.map(({ kind, reference }) => ({ kind, reference })) });
    console.log(date, 'ready', bytes.length);
  } catch (error) {
    report.push({ date, ready: false, error: error.message });
    console.log(date, error.message);
  }
}
await fs.writeFile('data/pdf-validation-2026-12.json', JSON.stringify(report, null, 2) + '\n');
if (report.some(row => !row.ready)) process.exitCode = 1;
