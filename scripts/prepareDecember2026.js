#!/usr/bin/env node
// Reviewed Chile calendar for December; never generates or sends Telegram messages.
import fs from 'node:fs/promises';
import { createSupabaseAdmin } from './lib/contentPipeline/supabaseSync.js';

const execute = process.argv.includes('--execute');
if (!execute && !process.argv.includes('--dry-run')) throw new Error('Requiere --execute o --dry-run');
const calendar = JSON.parse(await fs.readFile('data/liturgy-2026-12.json', 'utf8'));
if (calendar.month !== '2026-12') throw new Error('Calendario incorrecto');
const events = [];
const files = [];
for (let day = 1; day <= 31; day++) {
  const dd = String(day).padStart(2, '0');
  const date = `2026-12-${dd}`;
  const season = day < 25 ? 'Adviento' : 'Navidad';
  const celebrations = calendar.celebrations.filter(row => row[0] === day);
  const main = celebrations.find(row => row[2] !== 'optional_memorial');
  const color = main?.[3] || (day < 25 ? 'Morado' : 'Blanco');
  if (!main) {
    const weekday = new Intl.DateTimeFormat('es-CL', { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
    const week = day < 6 ? 'I' : day < 13 ? 'II' : 'III';
    const title = day >= 25 ? `Día ${day - 24} de la Octava de Navidad` : day >= 17 ? `Feria de Adviento del ${day} de diciembre` : `${weekday[0].toUpperCase()}${weekday.slice(1)} de la semana ${week} de Adviento`;
    celebrations.unshift([day, title, 'special', color, day >= 17 ? 6 : 4]);
  }
  for (const [, title, celebration_type, liturgical_color, rank, local = false] of celebrations) {
    events.push({ date, title, celebration_type, liturgical_season: season, liturgical_color, rank,
      is_local_celebration: local, description: `Calendario de Chile. ${calendar.notes} Fuentes: ${calendar.sources.join(' ; ')}` });
  }
  for (const folder of ['gospels', 'santo-del-dia']) {
    const file = `public/images/${folder}/${dd}122026.json`;
    const json = JSON.parse(await fs.readFile(file, 'utf8'));
    if (json.date !== date) throw new Error(`Fecha incorrecta: ${file}`);
    json.liturgical_season = season;
    json.liturgical_color = color;
    if (json.prayer) json.prayer = json.prayer.replace(/^\s*#{1,6}\s*/u, '').replace(/^\s*\*{0,2}Oración de la [Mm]añana\*{0,2}\s*\n+/u, '').replace(/\*\*/g, '').trim();
    files.push({ file, json });
  }
}
// Read and validate every input before making any change.
if (execute) {
  const supabase = createSupabaseAdmin();
  const { data: before, error: readError } = await supabase.from('liturgical_calendar').select('*').gte('date', '2026-12-01').lte('date', '2026-12-31');
  if (readError) throw new Error(readError.message);
  const unexpected = before.filter(row => !events.some(event => event.date === row.date && event.title === row.title));
  if (unexpected.length) throw new Error('Hay títulos preexistentes distintos; revisar antes de reemplazar.');
  await fs.mkdir('.local-archive/december-2026', { recursive: true });
  await fs.writeFile(`.local-archive/december-2026/calendar-before-${Date.now()}.json`, JSON.stringify(before, null, 2));
  for (const { file, json } of files) await fs.writeFile(file, JSON.stringify(json, null, 2) + '\n');
  const { error } = await supabase.from('liturgical_calendar').upsert(events, { onConflict: 'date,title' });
  if (error) throw new Error(error.message);
  const { data, error: verifyError } = await supabase.from('liturgical_calendar').select('date,title').gte('date', '2026-12-01').lte('date', '2026-12-31');
  if (verifyError || data.length !== events.length) throw new Error('Falló la verificación del calendario');
}
console.log(JSON.stringify({ execute, days: 31, files: files.length, calendarEntries: events.length, events }, null, 2));
