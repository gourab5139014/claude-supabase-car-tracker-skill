import { PGlite } from '@electric-sql/pglite';
import fs from 'node:fs';

import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../car-tracker/references/', import.meta.url));
const db = new PGlite();
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => { cond ? pass++ : fail++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name} ${extra}`); };
const sqlBlocks = (file) => [...fs.readFileSync(root + file, 'utf8').matchAll(/```sql\n([\s\S]*?)```/g)].map(m => m[1]);

// Roles that Supabase creates for the public web API.
await db.exec(`create role anon nologin; create role authenticated nologin;`);

// 1. Schema runs, and runs a second time with no error.
const schema = fs.readFileSync(root + 'schema.sql', 'utf8');
await db.exec(schema);
let twice = true; try { await db.exec(schema); } catch (e) { twice = false; console.log(e.message); }
ok('schema.sql runs twice without error', twice);

// 2. Four tables exist in the private area.
const t = await db.query(`select table_name from information_schema.tables where table_schema='legacy' order by 1`);
ok('four tables exist', JSON.stringify(t.rows.map(r => r.table_name)) === '["expenses","refuelings","services","vehicles"]', JSON.stringify(t.rows.map(r => r.table_name)));

// 3. Row Level Security is on for all four.
const rls = await db.query(`select relname, relrowsecurity from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='legacy' and relkind='r'`);
ok('RLS enabled on all tables', rls.rows.length === 4 && rls.rows.every(r => r.relrowsecurity));

// 4. The public web roles cannot read or write.
for (const role of ['anon', 'authenticated']) {
  let denied = false;
  try { await db.exec(`set role ${role}; select * from legacy.refuelings;`); } catch (e) { denied = /permission denied/.test(e.message); }
  await db.exec('reset role');
  ok(`${role} is denied`, denied);
}

// 5. Add the car (Step 5 of the skill).
const veh = await db.query(`insert into legacy.vehicles (name, make, model, year) values ('My Car','Toyota','Camry',2015) returning id`);
const vid = veh.rows[0].id;
ok('vehicle inserted without user_id', !!vid);

// 6. First fill-up. The "previous fill-up" query must work with no fill-ups.
const logRefuel = sqlBlocks('log-refuel.md');
const at = (i, odo) => logRefuel[i].replaceAll('ODOMETER', odo);
const prev0 = await db.query(at(0, 226580));
ok('previous-fill-up query works with no fill-ups', prev0.rows.length === 1 && prev0.rows[0].previous_odometer === null && prev0.rows[0].next_odometer === null);

const insertRefuel = (date, odo, gal, ppg, total, fuel, full, notes) => at(2, odo)
  .replace("'YYYY-MM-DD'", `'${date}'`).replace('GALLONS', gal)
  .replace('PRICE_PER_GAL', ppg).replace('TOTAL_COST', total)
  .replace("'FUEL_TYPE'", `'${fuel}'`).replace('true', full).replace('NULL', notes).replace('VEHICLE_ID', vid);

const r1 = await db.query(insertRefuel('2026-11-09', 226580, 13.455, 5.259, 70.76, 'Gasoline', 'true', 'NULL'));
ok('refuel insert #1 (no distance)', r1.rows.length === 1 && r1.rows[0].distance_mi === null);

// 7. Next fill-ups. The previous odometer comes from the query in the skill.
const prev1 = await db.query(at(0, 226775));
ok('previous-fill-up query returns last odometer', prev1.rows[0].previous_odometer === 226580, String(prev1.rows[0].previous_odometer));
const dup = await db.query(at(1, 226580));
ok('duplicate check finds an existing odometer', dup.rows.length === 1);
const dup2 = await db.query(at(1, 226775));
ok('duplicate check passes for a new odometer', dup2.rows.length === 0);

await db.query(insertRefuel('2026-11-25', 226775, 12.349, 5.299, 65.44, 'Gasoline', 'true', "'Mostly city driving'"));
await db.query(insertRefuel('2026-12-25', 227071, 10.289, 5.499, 56.58, 'Gas Premium', 'true', 'NULL'));
await db.query(insertRefuel('2026-12-28', 227300, 6.0, 5.4, 32.4, 'Gasoline', 'false', "'Partial fill, it''s a test'"));

// 8. Services and expenses.
const logService = sqlBlocks('log-service.md');
const svc = (date, odo, cat, desc, cost, loc, notes) => logService[2]
  .replace("'YYYY-MM-DD'", `'${date}'`).replace('ODOMETER', odo).replace("'CATEGORY'", `'${cat}'`)
  .replace("'DESCRIPTION'", `'${desc}'`).replace('COST', cost).replace("'LOCATION'", `'${loc}'`)
  .replace("'NOTES'", `'${notes}'`).replace('VEHICLE_ID', vid);
const carRow = await db.query(logService[0]);
ok('service "get the car" query works', carRow.rows[0].id === vid);
await db.query(svc('2025-11-04', 212349, 'Oil Change', 'Oil Change, Oil Filter', 131.0, 'Test Shop, SF', 'x'));
const s2 = await db.query(svc('2026-11-10', 226621, 'Oil Change', 'Oil Change & Inspection, Synthetic Oil, Oil Filter', 109.53, 'Test Shop, San Francisco, CA', 'Invoice 1. Front brake life 40%.'));
ok('service insert returns row', s2.rows.length === 1 && Number(s2.rows[0].cost) === 109.53);
const sdup = await db.query(logService[1].replace('YYYY-MM-DD', '2026-11-10').replace('ODOMETER', 226621));
ok('service duplicate check finds existing record', sdup.rows.length === 1);
const exp = logService[3]
  .replace("'YYYY-MM-DD'", "'2026-01-15'").replace('ODOMETER_OR_NULL', 'NULL').replace("'CATEGORY'", "'Insurance'")
  .replace("'DESCRIPTION'", "'Six month premium'").replace('COST', 600).replace("'NOTES'", 'NULL').replace('VEHICLE_ID', vid);
const e1 = await db.query(exp);
ok('expense insert works', e1.rows.length === 1);

// 9. Every query in questions.md runs and gives sensible answers.
const q = sqlBlocks('questions.md');
const results = [];
for (const [i, s] of q.entries()) {
  try {
    if (/^\s*(update|delete)/i.test(s)) { results.push('skip'); continue; }
    const r = await db.query(s); results.push(r.rows);
  } catch (e) { ok(`questions.md block ${i} runs`, false, e.message); results.push(null); }
}
ok('questions.md: all blocks ran', results.every(r => r !== null), `${q.length} blocks`);
ok('last oil change is 2026-11-10', String(results[0][0].date).includes('2026-11-10') || results[0][0].date?.toISOString?.().startsWith('2026-11-10'));
ok('latest odometer is 227300', results[1][0].latest_odometer === 227300);
ok('MPG list excludes partial fill', results[2].every(r => r.odometer !== 227300) && results[2].length === 2, `${results[2].length} rows`);
const mpg = results[2].find(r => r.odometer === 227071).mpg;
ok('MPG for 296 mi / 10.289 gal = 28.8', Number(mpg) === 28.8, String(mpg));
ok('90-day average has miles and gallons', results[3].length === 1);
console.log('  total cost rows:', JSON.stringify(results[5].map ? results[6] : results[6]));
ok('total cost rows: 3 types', results[6].length === 3);
const cpm = results[7][0];
ok('cost per mile computed', Number(cpm.cost_per_mile) > 0, JSON.stringify(cpm));

// 10. Edge: partial-fill note with an apostrophe was stored intact.
const n = await db.query(`select notes from legacy.refuelings where odometer=227300`);
ok("apostrophe in notes stored", n.rows[0].notes === "Partial fill, it's a test");

// 11. A car that does exactly 30 MPG. Gas costs $4 per gallon.
const load = async (rows) => {
  await db.exec('delete from legacy.services; delete from legacy.expenses; delete from legacy.refuelings');
  for (const [daysAgo, odo, gal, dist, full] of rows) await db.query(
    `insert into legacy.refuelings (date, odometer, volume_gal, total_cost, distance_mi, full_tank, vehicle_id)
     values (current_date - ${daysAgo}, ${odo}, ${gal}, ${gal * 4}, ${dist}, ${full}, '${vid}')`);
};
const mpgList = async () => (await db.query(q[2])).rows.map(r => Number(r.mpg));
const avg = async () => Number((await db.query(q[3])).rows[0].avg_mpg);
const perMile = async () => Number((await db.query(q[7])).rows[0].cost_per_mile);

await load([[20, 1000, 10, 'null', true], [10, 1300, 10, 300, true]]);
ok('full fills: MPG list is 30', JSON.stringify(await mpgList()) === '[30]', JSON.stringify(await mpgList()));
ok('full fills: average is 30', await avg() === 30, String(await avg()));
ok('full fills: fuel cost per mile is 0.133', await perMile() === 0.133, String(await perMile()));

await load([[30, 1000, 10, 'null', true], [20, 1150, 2, 150, false], [10, 1300, 8, 150, true]]);
ok('partial fill: MPG list is 30', JSON.stringify(await mpgList()) === '[30]', JSON.stringify(await mpgList()));
ok('partial fill: average is 30', await avg() === 30, String(await avg()));

// 12. The query for the MPG shown at fill-up time counts earlier partial fills.
await load([[30, 1000, 10, 'null', true], [20, 1150, 2, 150, false]]);
const since = (await db.query(at(3, 1300))).rows[0];
ok('since-last-full query', since.last_full_odometer === 1000 && Number(since.partial_gallons) === 2, JSON.stringify(since));

// 13. A new receipt and an older one use the same statement.
const save = async (daysAgo, odo, gal, full = true) => (await db.query(at(2, odo)
  .replace("'YYYY-MM-DD'", `current_date - ${daysAgo}`).replace('GALLONS', gal).replace('PRICE_PER_GAL', 4)
  .replace('TOTAL_COST', gal * 4).replace("'FUEL_TYPE'", "'Gasoline'").replace('true', String(full)).replace('VEHICLE_ID', vid))).rows[0];
const miles = async () => (await db.query('select distance_mi from legacy.refuelings order by odometer')).rows.map(r => r.distance_mi === null ? null : Number(r.distance_mi));

await load([]);
await save(30, 1000, 10);
const latest = await save(10, 1300, 5);
ok('latest fill-up changes no other row', Number(latest.later_rows_changed) === 0 && Number(latest.distance_mi) === 300);
const sides = (await db.query(at(0, 1150))).rows[0];
ok('older fill-up finds both neighbors', sides.previous_odometer === 1000 && sides.next_odometer === 1300);
const older = await save(20, 1150, 5);
ok('older fill-up corrects the next row', Number(older.later_rows_changed) === 1 && JSON.stringify(await miles()) === '[null,150,150]', JSON.stringify(await miles()));
ok('MPG stays 30 after the older fill-up', JSON.stringify(await mpgList()) === '[30,30]', JSON.stringify(await mpgList()));
const oldest = await save(40, 700, 10);
ok('oldest fill-up has no miles and fixes the next row', oldest.distance_mi === null && JSON.stringify(await miles()) === '[null,300,150,150]', JSON.stringify(await miles()));

// 14. Every record needs a car that exists.
const fails = async (sql, pattern) => { try { await db.exec(sql); return false; } catch (e) { return pattern.test(e.message); } };
const tables = {
  refuelings: ['date, odometer', "current_date, 5000"],
  services: ['date, description', "current_date, 'x'"],
  expenses: ['date, description', "current_date, 'x'"],
};
const insertInto = (table, car) => `insert into legacy.${table} (${tables[table][0]}, vehicle_id) values (${tables[table][1]}, ${car})`;
for (const table of Object.keys(tables)) {
  ok(`${table}: a record with no car fails`, await fails(insertInto(table, 'NULL'), /not-null/));
  ok(`${table}: a record with an unknown car fails`, await fails(insertInto(table, 'gen_random_uuid()'), /foreign key/));
}

// 15. An older database gets the same rule.
const requireCar = sqlBlocks('require-car.md');
const skillCheck = fs.readFileSync(root + '../SKILL.md', 'utf8').match(/```sql\n([\s\S]*?)```/)[1];
ok('new database needs no upgrade', (await db.query(skillCheck)).rows.length === 0);
await load([]);
for (const table of Object.keys(tables)) {
  await db.exec(`alter table legacy.${table} alter column vehicle_id drop not null`);
  await db.exec(insertInto(table, 'NULL'));
}
ok('older database is found', (await db.query(skillCheck)).rows.length === 3);
const counts = (await db.query(requireCar[0])).rows[0];
ok('records with no car are counted', [counts.cars, counts.fill_ups, counts.services, counts.expenses].map(Number).join() === '1,1,1,1', JSON.stringify(counts));
await db.exec(requireCar[1].replaceAll('CHOSEN_VEHICLE_ID', vid));
await db.exec(requireCar[2]);
ok('upgrade leaves no record without a car', (await db.query(skillCheck)).rows.length === 0 && Object.values((await db.query(requireCar[0])).rows[0]).map(Number).join() === '1,0,0,0');

// 16. A car that is not marked active is still found.
for (const value of ['false', 'null']) {
  await db.exec(`update legacy.vehicles set active = ${value}`);
  ok(`car with active=${value} is found for a fill-up`, (await db.query(at(0, 9000))).rows[0]?.vehicle_id === vid);
  ok(`car with active=${value} is found for a service`, (await db.query(logService[0])).rows[0]?.id === vid);
}

// 17. With two cars, the active one is used, and old records get the chosen car.
const other = (await db.query(`insert into legacy.vehicles (name, active) values ('Old Car', false) returning id`)).rows[0].id;
await db.exec(`update legacy.vehicles set active = (id = '${other}')`);
ok('active car wins over an older car for a service', (await db.query(logService[0])).rows[0].id === other);
ok('active car wins over an older car for a fill-up', (await db.query(at(0, 9000))).rows[0].vehicle_id === other);
await db.exec(`update legacy.vehicles set active = (id = '${vid}')`);
await db.exec('alter table legacy.services alter column vehicle_id drop not null');
await db.exec(insertInto('services', 'NULL'));
await db.exec(requireCar[1].replaceAll('CHOSEN_VEHICLE_ID', other));
const moved = (await db.query(`select count(*) from legacy.services where vehicle_id = '${other}'`)).rows[0].count;
ok('only the record with no car gets the chosen car', Number(moved) === 1, String(moved));
await db.exec(requireCar[2]);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
