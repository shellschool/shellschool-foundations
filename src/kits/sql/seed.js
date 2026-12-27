// The practice databases of Harbourline. Everything is made up and always the same. Each function returns SQL text.
const rng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const q = (v) => (v === null || v === undefined ? 'null' : typeof v === 'number' ? String(v) : typeof v === 'boolean' ? String(v) : `'${String(v).replace(/'/g, "''")}'`); const rows = (t, c, R) => (R.length ? `INSERT INTO ${t} (${c}) VALUES\n${R.map((r) => '  (' + r.map(q).join(', ') + ')').join(',\n')};\n` : '');
const D0 = Date.UTC(2026, 0, 1); const day = (n) => new Date(D0 + n * 864e5).toISOString().slice(0, 10); const money = (x) => Math.round(x * 100) / 100;
export const PORTS = [['DEHAM', 'Hamburg', 'Germany'], ['GBLON', 'London', 'United Kingdom'], ['NLRTM', 'Rotterdam', 'Netherlands'], ['BEANR', 'Antwerp', 'Belgium'], ['DKCPH', 'Copenhagen', 'Denmark'], ['NOOSL', 'Oslo', 'Norway'], ['SEGOT', 'Gothenburg', 'Sweden'], ['FRLEH', 'Le Havre', 'France'], ['ESBCN', 'Barcelona', 'Spain'], ['PTLIS', 'Lisbon', 'Portugal']];
export const SHIPS = [['Osprey', 'container', 2011, 14200, 'DEHAM'], ['Heron', 'container', 2004, 9800, 'DEHAM'], ['Gannet', 'bulk', 1998, 21500, 'NLRTM'], ['Petrel', 'ferry', 2016, 4300, 'DKCPH'], ['Kittiwake', 'tanker', 2009, 18700, 'GBLON'], ['Curlew', 'bulk', 2019, 23100, 'NLRTM'], ['Tern', 'ferry', 2001, 3900, 'NOOSL'], ['Avocet', 'container', 2022, 16400, 'GBLON'], ['Merlin', 'container', 2025, 17800, null]];
export const CUSTOMERS = [['Northwind Tea', 'London', 'United Kingdom', 'hello@northwindtea.example', '2019-02-11', 20000, true], ['Baltic Timber', 'Gothenburg', 'Sweden', 'orders@baltictimber.example', '2018-06-30', 45000, true], ['Hansa Glass', 'Hamburg', 'Germany', 'versand@hansaglass.example', '2020-09-14', 15000, true], ['Fjord Fish', 'Oslo', 'Norway', 'post@fjordfish.example', '2017-01-23', 30000, true], ['Porto Cork', 'Lisbon', 'Portugal', null, '2021-04-02', 12000, true], ['Delft Tiles', 'Rotterdam', 'Netherlands', 'info@delfttiles.example', '2019-11-05', 18000, true], ['Copper & Sons', 'London', 'United Kingdom', 'office@copperandsons.example', '2016-08-19', 25000, false], ['Aurora Lamps', 'Copenhagen', 'Denmark', 'mail@auroralamps.example', '2022-03-28', 8000, true], ['Rhine Paper', 'Hamburg', 'Germany', null, '2020-01-17', 22000, true], ["O'Hara Wool", 'London', 'United Kingdom', 'wool@ohara.example', '2023-05-09', 6000, true], ['Costa Citrus', 'Barcelona', 'Spain', 'ventas@costacitrus.example', '2021-10-12', 16000, true], ['Normandy Dairy', 'Le Havre', 'France', 'contact@normandydairy.example', '2018-12-03', 14000, true], ['Harbour Books', 'London', 'United Kingdom', 'books@harbourbooks.example', '2024-02-20', 4000, true], ['Viking Boats', 'Oslo', 'Norway', 'sales@vikingboats.example', '2015-07-07', 60000, true], ['Antwerp Diamonds', 'Antwerp', 'Belgium', null, '2022-11-30', 90000, true], ['Tulip Express', 'Rotterdam', 'Netherlands', 'flowers@tulipexpress.example', '2023-01-16', 10000, false], ['Skagen Clocks', 'Copenhagen', 'Denmark', 'tick@skagenclocks.example', '2020-05-25', 9000, true], ['Blue Lagoon Spa', 'Lisbon', 'Portugal', 'hola@bluelagoon.example', '2026-10-01', 3000, true], ['Test Customer', null, null, 'test@harbourline.lab', '2026-11-02', 0, true]];
export const STAFF = [['Mira', 'Okafor', 'management', 'Managing director', '2012-03-01', null, 9800], ['Priya', 'Raman', 'it', 'Head of IT', '2016-07-15', 1, 7200], ['Marcus', 'Oduya', 'it', 'Database administrator', '2018-01-10', 2, 5600], ['Lena', 'Brandt', 'finance', 'Head of finance', '2014-11-05', 1, 6900], ['Tomas', 'Lind', 'operations', 'Head of operations', '2013-05-20', 1, 6700], ['Ines', 'Duarte', 'operations', 'Planner', '2021-09-01', 5, 4100], ['Olaf', 'Berg', 'operations', 'Planner', '2019-04-15', 5, 4300], ['Hanna', 'Meyer', 'finance', 'Accountant', '2020-02-03', 4, 4500], ['Yusuf', 'Kaya', 'sales', 'Sales representative', '2022-06-13', 1, 4200], ['Clara', 'Moreau', 'sales', 'Sales representative', '2023-08-21', 9, 3900], ['Ben', 'Archer', 'it', 'Support', '2024-10-01', 2, 3600], ['Nora', 'Quist', 'operations', 'Trainee', '2026-09-01', 6, 2100]];
const CARGO = ['timber', 'tea', 'glass', 'fish', 'cork', 'tiles', 'paper', 'wool', 'oranges', 'cheese', 'books', 'machine parts', 'clocks', 'lamps', 'steel']; const HOME = [1, 0, 2, 3, 4, 5, 14, 13, 6, 7, 8, 9, 10, 13, 11, 5, 12, 14, 10];
export function shipments(n = 160, seed = 18) { const r = rng(seed); const L = []; let d = 2; for (let i = 0; i < n; i++) { d += r() * (640 / n); const c = Math.floor(r() ** 1.3 * 17); const from = Math.floor(r() * 10); let to = Math.floor(r() * 9); if (to >= from) to++; const b = Math.floor(d); const age = 321 - b; const ship = r() < 0.05 ? null : 1 + Math.floor(r() * 8); const w = Math.round((200 + r() ** 2 * 17800) / 10) * 10; const st = r() < 0.05 ? 'cancelled' : age > 24 ? 'delivered' : age > 9 ? 'at sea' : age > 3 ? 'loading' : 'booked'; const dl = st === 'delivered' ? day(b + 4 + Math.floor(r() * 16)) : null; L.push([`HB-26-${String(i + 1).padStart(4, '0')}`, c + 1, st === 'booked' ? null : ship, PORTS[from][0], PORTS[to][0], r() < 0.72 ? CARGO[HOME[c]] : CARGO[Math.floor(r() * 15)], w, money(90 + w * (0.11 + r() * 0.09)), st, day(b), dl]); } return L.filter((x) => x[9] <= '2026-11-17'); }
export const CORE = `CREATE TABLE ports (
  code text PRIMARY KEY,
  name text NOT NULL,
  country text NOT NULL
);
CREATE TABLE ships (
  id integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE,
  kind text NOT NULL,
  built integer,
  capacity integer NOT NULL,
  home_port text REFERENCES ports(code)
);
CREATE TABLE customers (
  id integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  city text,
  country text,
  email text,
  since date NOT NULL,
  credit_limit numeric(10,2) NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true
);
CREATE TABLE shipments (
  id integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  ref text NOT NULL UNIQUE,
  customer_id integer NOT NULL REFERENCES customers(id),
  ship_id integer REFERENCES ships(id),
  origin text NOT NULL REFERENCES ports(code),
  destination text NOT NULL REFERENCES ports(code),
  cargo text NOT NULL,
  weight_kg integer NOT NULL,
  price numeric(10,2) NOT NULL,
  status text NOT NULL,
  booked_on date NOT NULL,
  delivered_on date
);
`;
export const STAFFT = `CREATE TABLE staff (
  id integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  first_name text NOT NULL,
  last_name text NOT NULL,
  team text NOT NULL,
  job text NOT NULL,
  hired date NOT NULL,
  manager_id integer REFERENCES staff(id),
  salary numeric(8,2)
);
`;
export const SETS = { // names for "sets" in lab.yaml
  core: () => CORE + rows('ports', 'code, name, country', PORTS) + rows('ships', 'name, kind, built, capacity, home_port', SHIPS) + rows('customers', 'name, city, country, email, since, credit_limit, active', CUSTOMERS) + rows('shipments', 'ref, customer_id, ship_id, origin, destination, cargo, weight_kg, price, status, booked_on, delivered_on', shipments()),
  staff: () => STAFFT + rows('staff', 'first_name, last_name, team, job, hired, manager_id, salary', STAFF),
  invoices: () => { const r = rng(7); const L = []; shipments().forEach((s, i) => { if (s[8] === 'cancelled' || s[8] === 'booked') return; const t = Date.parse(s[9]) + 2 * 864e5; const d = (k) => new Date(t + k * 864e5).toISOString().slice(0, 10); const x = r(); const pay = Math.floor(8 + r() * 30); L.push([i + 1, s[7], d(0), d(30), x < 0.1 || d(pay) > '2026-11-17' ? null : d(pay)]); }); return 'CREATE TABLE invoices (\n  id integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,\n  shipment_id integer NOT NULL REFERENCES shipments(id),\n  amount numeric(10,2) NOT NULL,\n  issued_on date NOT NULL,\n  due_on date NOT NULL,\n  paid_on date\n);\n' + rows('invoices', 'shipment_id, amount, issued_on, due_on, paid_on', L); },
  shop: () => { const P = [['Harbour mug', 'kitchen', 9.5, 120, false], ['Rope bracelet', 'gifts', 14, 60, false], ['Tide calendar 2027', 'paper', 12.9, 200, false], ['Lighthouse lamp', 'home', 49, 15, false], ['Wool hat', 'clothes', 22, 40, false], ['Rain jacket', 'clothes', 89, 12, false], ['Ship model Osprey', 'gifts', 65, 7, false], ["Captain's chocolate", 'kitchen', 7.8, 300, false], ['Nautical chart print', 'paper', 25, 33, false], ['Enamel plate', 'kitchen', 11, 80, false], ['Staff jacket (not for sale)', 'internal', 0, 25, true], ['Prototype: glass buoy', 'internal', 199, 1, true]]; const U = [['ana', 'ana@post.example', 'customer'], ['bertil', 'bertil@post.example', 'customer'], ['chloe', 'chloe@post.example', 'customer'], ['dieter', 'dieter@post.example', 'customer'], ['shopadmin', 'shop@harbourline.lab', 'admin']]; const H = ['2f7c', '91be', 'c04d', '5a18', 'e6f3']; return "CREATE TABLE products (\n  id integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,\n  name text NOT NULL,\n  category text NOT NULL,\n  price numeric(8,2) NOT NULL,\n  stock integer NOT NULL,\n  hidden boolean NOT NULL DEFAULT false\n);\nCREATE TABLE accounts (\n  id integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,\n  login text NOT NULL UNIQUE,\n  email text NOT NULL,\n  role text NOT NULL DEFAULT 'customer',\n  pass_hash text NOT NULL\n);\n" + rows('products', 'name, category, price, stock, hidden', P) + rows('accounts', 'login, email, role, pass_hash', U.map((u, i) => [...u, `scrypt$16384$${H[i]}$fictional-hash-${i + 1}`])); },
  events: () => "CREATE TABLE events (\n  id bigint GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,\n  at timestamptz NOT NULL,\n  device text NOT NULL,\n  kind text NOT NULL,\n  user_name text,\n  bytes integer NOT NULL\n);\nINSERT INTO events (at, device, kind, user_name, bytes)\n  SELECT timestamptz '2026-10-01 00:00:00+00' + g * interval '83 seconds', 'dev-' || lpad(((g * 7919) % 500)::text, 3, '0'), CASE WHEN g % 997 = 0 THEN 'alarm' WHEN g % 53 = 0 THEN 'warning' WHEN g % 3 = 0 THEN 'login' ELSE 'heartbeat' END, CASE WHEN g % 3 = 0 THEN (ARRAY['mira','priya','marcus','lena','tomas','ines','olaf','hanna'])[1 + g % 8] END, (g * 10473) % 5000\n  FROM generate_series(1, 50000) g;\nANALYZE events;\n",
};
