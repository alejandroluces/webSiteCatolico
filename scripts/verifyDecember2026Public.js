#!/usr/bin/env node
// Read the same public role used by the web; no publishing or Telegram writes.
import fs from 'node:fs/promises';
import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';
const supabase = createClient(process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);
const report = { checkedAt: new Date().toISOString(), from: '2026-12-01', to: '2026-12-31', errors: [], counts: {}, days: [] };
const { data, error } = await supabase.from('daily_content').select('*').gte('date', report.from).lte('date', report.to);
if (error) throw new Error(error.message);
for (const type of ['gospel', 'reading', 'saint']) report.counts[type] = data.filter(row => row.type === type).length;
for (let day = 1; day <= 31; day++) {
  const dd = String(day).padStart(2, '0');
  const date = `2026-12-${dd}`;
  const gospel = JSON.parse(await fs.readFile(`public/images/gospels/${dd}122026.json`, 'utf8'));
  const saint = JSON.parse(await fs.readFile(`public/images/santo-del-dia/${dd}122026.json`, 'utf8'));
  for (const type of ['gospel', 'reading', 'saint']) {
    const rows = data.filter(row => row.date === date && row.type === type);
    const row = rows[0];
    if (rows.length !== 1 || !row.is_active || row.status !== 'published') { report.errors.push(`${date}: ${type} missing/duplicate/unpublished`); continue; }
    const expected = type === 'gospel' ? gospel.gospel.text : type === 'reading' ? gospel.gospel.reading.text : saint.saint.text;
    if (row.content !== expected) report.errors.push(`${date}: ${type} content differs`);
    if (row.liturgical_season !== gospel.liturgical_season || row.liturgical_color !== gospel.liturgical_color) report.errors.push(`${date}: ${type} liturgy differs`);
    if (type !== 'saint' && row.reference !== (type === 'gospel' ? gospel.gospel.reference : gospel.gospel.reading.reference)) report.errors.push(`${date}: ${type} reference differs`);
    if (row.image_url?.startsWith('/images/')) {
      try { await fs.access(`public${row.image_url}`); } catch { report.errors.push(`${date}: missing local image`); }
    }
    if (type === 'gospel') {
      if (row.prayer !== gospel.prayer || !row.reflection?.trim() || row.reflection.startsWith('Al contemplar el Evangelio de hoy (')) report.errors.push(`${date}: prayer/reflection invalid or fallback`);
      report.days.push({ date, reference: row.reference, season: row.liturgical_season, color: row.liturgical_color,
        prayerWords: row.prayer.split(/\s+/).length, reflectionWords: row.reflection?.split(/\s+/).length,
        image: row.image_url, saintImage: data.find(r => r.date === date && r.type === 'saint')?.image_url });
    }
  }
}
const { data: events, error: calendarError } = await supabase.from('liturgical_calendar').select('*').gte('date', report.from).lte('date', report.to);
if (calendarError) throw new Error(calendarError.message);
report.counts.calendar = events.length;
if (events.length !== 39 || new Set(events.map(e => e.date)).size !== 31) report.errors.push('Calendar incomplete');
report.calendar = events.map(({ date, title, celebration_type, liturgical_color, liturgical_season, is_local_celebration }) => ({ date, title, celebration_type, liturgical_color, liturgical_season, is_local_celebration }));
report.ready = report.errors.length === 0 && ['gospel', 'reading', 'saint'].every(t => report.counts[t] === 31);
await fs.writeFile('data/public-validation-2026-12.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ ready: report.ready, counts: report.counts, errors: report.errors }));
if (!report.ready) process.exitCode = 1;
