// Solutions for the files of the script pad: lab/task: [file, [[text, new text], ...]]
export const PAD = {
  '05-javascript-values/greeting': ['1-greeting.js', [["'Good morning, NAME. SHIPS ships today.'", '`Good morning, ${name}. ${ships} ships today.`']]],
  '05-javascript-values/order': ['3-order.js', [['boxes + more;', 'Number(boxes) + more;']]],
  '05-javascript-values/door': ['5-door.js', [["role = 'admin')", "role === 'admin')"]]],
  '05-javascript-values/fee': ['6-fee.js', [['  fee = 4;\n}', '  fee = 4;\n} else if (kg <= 30) {\n  fee = 9;\n} else {\n  fee = 25;\n}']]],
  '05-javascript-values/sum': ['7-sum.js', [['// go through all weights and add them up', 'for (const w of weights) {\n  sum += w;\n}']]],
  '05-javascript-values/number': ['8-number.js', [['= typed;', "= typed.toUpperCase().replaceAll(' ', '').replaceAll('-', '');"]]],
  '05-javascript-values/berth': ['9-berth.js', [['||', '??']]],
  '05-javascript-values/crane': ['10-crane.js', [['height + 5;', 'height -= 5;']]],
  '06-functions-and-data/tax': ['1-tax.js', [['  price * 1.2', '  return price * 1.2']]],
  '06-functions-and-data/label': ['2-label.js', [['(name, desk) => name;', "(name, desk = 'Gate') => `${name} (${desk})`;"]]],
  '06-functions-and-data/phone': ['5-phone.js', [['customer.contact.phone;', "customer.contact?.phone ?? 'no phone';"]]],
  '06-functions-and-data/heavy': ['6-heavy.js', [['heavy = boxes;', 'heavy = boxes.filter((b) => b.kg > 30).map((b) => b.id);']]],
  '06-functions-and-data/total': ['7-total.js', [['return 0;', 'return list.reduce((sum, x) => sum + x.pieces * x.price, 0);']]],
  '06-functions-and-data/json': ['8-json.js', [['crew = 0;', 'crew = JSON.parse(text).crew.length;'], ["answer = '';", "answer = JSON.stringify({ ship: 'Grey Heron', berth: 2 });"]]],
  '06-functions-and-data/access': ['12-access.js', [["return p.role === 'lead';", "return p?.role === 'lead' && p.active;"]]],
  '08-promises-and-fetch/wait': ['2-wait.js', [['answer = ask();', 'answer = await ask();']]],
  '08-promises-and-fetch/catch': ['3-catch.js', [['  const data = await ask();\n  return data;', "  try {\n    const data = await ask();\n    return data;\n  } catch (problem) {\n    return 'No answer';\n  }"]]],
  '08-promises-and-fetch/together': ['4-together.js', [["  const a = await ask('berths', 300);\n  const b = await ask('tides', 300);\n  const c = await ask('ships', 300);", "  const [a, b, c] = await Promise.all([ask('berths', 300), ask('tides', 300), ask('ships', 300)]);"]]],
  '09-the-debugger/price': ['price.js', [['base + freight - off;', '(base + freight) * (1 - off / 100);']]],
};
// tasks that are done by printing something
export const PRINT = { '06-functions-and-data/sku': ['4-booking.js', [['booking.customer.name', 'booking.items.at(-1).sku']]], '06-functions-and-data/note': ['4-booking.js', [['booking.items.at(-1).sku', "booking['internal-note']"]]] };
// what a program prints: for tasks whose answer is read from the console
export const SAID = {
  '05-javascript-values/types': ['2-types.js', [], (o) => o[1]], '05-javascript-values/null': ['2-types.js', [], (o) => o[4]], '05-javascript-values/equal': ['4-equal.js', [], (o) => o[1]], '05-javascript-values/read': ['12-read.js', [['// console', 'console']], (o) => o[0]],
  '06-functions-and-data/scope': ['3-scope.js', [], (o) => o[0]], '06-functions-and-data/same': ['9-same.js', [], (o) => o[0]], '06-functions-and-data/counter': ['10-counter.js', [['// console', 'console']], (o) => o[0]], '06-functions-and-data/short': ['11-short.js', [['// console', 'console']], (o) => /root: (\d+)/.exec(o[0])[1]],
};
