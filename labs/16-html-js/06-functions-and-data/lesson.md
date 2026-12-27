# JavaScript 2: functions, objects, arrays

## What you'll learn
- What functions are, in their three ways of writing
- Where a name is known, and where not
- How objects and arrays hold data, and how to reach every value in them
- How to read chains of `filter`, `map` and `reduce`
- What JSON is

## Functions
A function is a piece of program with a name. You **call** it with brackets, give it values, and it gives one value back.

```
function withTax(price) {        price is a parameter
  return price * 1.2;            the result goes back to the caller
}

const sum = withTax(10);         10 is the argument, sum becomes 12
```

Without `return` the result is `undefined`. `return` also ends the function at once: lines after it do not run.

The same function, written in three ways. You will meet all of them:

| Form | Example |
|---|---|
| Declaration | `function withTax(price) { return price * 1.2; }` |
| Expression | `const withTax = function (price) { return price * 1.2; };` |
| Arrow | `const withTax = (price) => price * 1.2;` |

An **arrow function** without curly brackets returns its value by itself. **With** curly brackets it needs `return`. Forgetting it is one of the most common mistakes.

A parameter can have a value for the case that nobody gives one: `(name, desk = 'Gate') => ...`.

**With and without brackets.** `save` is the function itself, a value that you can hand over. `save()` runs it. In `button.addEventListener('click', save)` you hand it over, so there are no brackets.

## Where a name is known
A name made with `let` or `const` is known only between the curly brackets in which it was made. This is its **scope**.

```
let code = 'red';
function change() {
  let code = 'green';     a second, different code. It lives only in here
  return code;
}
```

A program looks for a name from the inside to the outside, and takes the first one that it finds. A function can read names from outside, but nobody outside can read the names inside.

A function also **remembers** the names around it, even after the outer function has ended. That is called a **closure**:

```
function makeCounter(start) {
  let n = start;
  return () => { n += 1; return n; };
}
const gate = makeCounter(100);
gate();   101
gate();   102      nobody else can reach n
```

Each call of `makeCounter` makes an `n` of its own.

## Objects
An object holds values under names:

```
const booking = {
  id: 7001,
  customer: { name: 'Quay Wine', contact: { phone: null } },
  items: [{ sku: 'ROPE-10', pieces: 2 }],
  'internal-note': 'pays late',
};
```

| You write | You get |
|---|---|
| `booking.id` | 7001 |
| `booking.customer.name` | Step by step into the depth |
| `booking['internal-note']` | Names with odd characters need square brackets and quotes |
| `const k = 'id'; booking[k]` | The name can come from a variable |
| `booking.nope` | `undefined`, no error |
| `booking.nope.more` | **Error**: Cannot read properties of undefined (reading 'more') |
| `booking.nope?.more` | `undefined`. `?.` stops when there is nothing |
| `booking.id = 5`, `delete booking.id` | Change, take away |
| `Object.keys(booking)` | All names, as an array |
| `'id' in booking` | true |

A function inside an object is called a **method**. Inside it, `this` is the object before the dot.

`booking[k]` with a `k` that comes from a visitor is a place to look at twice. With a special name such as `__proto__`, a stranger can change things for all objects of the program. This is called prototype pollution (CWE-1321).

## Arrays
An array is a list. Counting begins with **0**.

| You write | You get |
|---|---|
| `list[0]` | The first one |
| `list.length` | How many |
| `list[list.length - 1]`, `list.at(-1)` | The last one |
| `list.push(x)` | Adds one at the end |
| `list.includes(x)` | true or false |
| `list.slice(1, 3)` | A new array with number 1 and 2 |
| `list.join(', ')` | One text |

## Lists the short way
These functions get a function from you and call it for each element. Most of them give something **new** and leave the list as it is. `sort` changes the list itself.

| Call | Gives | Question |
|---|---|---|
| `.filter((x) => x.kg > 30)` | Array | Which ones fit? |
| `.map((x) => x.id)` | Array of the same length | What becomes of each one? |
| `.find((x) => x.id === 'C2')` | One element, or `undefined` | Which is the first one? |
| `.some(...)`, `.every(...)` | true or false | Does one fit? Do all fit? |
| `.reduce((sum, x) => sum + x.kg, 0)` | One value | What do they make together? |
| `.sort((a, b) => a.kg - b.kg)` | The same array, sorted | In which order? |
| `.forEach((x) => ...)` | Nothing | Do something with each |

`reduce` needs a second look. The first parameter carries the result so far, the `0` at the end is where it starts. After each element, the returned value is the new result so far.

A chain is read from left to right:

```
boxes.filter((b) => b.kg > 30).map((b) => b.id)
      the heavy ones            their ids
```

## Short forms that you will read
| Short | Long |
|---|---|
| `const { id, items } = booking;` | `const id = booking.id; const items = booking.items;` |
| `const [first, second] = list;` | `const first = list[0]; ...` |
| `({ u }) => u` | `(x) => x.u` |
| `{ ...a, role: 'x' }` | A copy of `a`, with another `role` |
| `[...a, 5]` | A copy of the list `a`, with a 5 at the end |
| `{ id, items }` | `{ id: id, items: items }` |
| `{ [k]: 1 }` | An object whose name is the value of `k` |

## Two names, one object
```
const mine = { role: 'guest' };
const yours = mine;           not a copy: a second name for the same object
yours.role = 'admin';
mine.role                     'admin'
```

Numbers and texts are copied, objects and arrays are shared. `{ ...mine }` makes a copy, one level deep. `structuredClone(mine)` copies everything.

`const` protects only the name. The inside of a `const` object can still change.

## JSON
**JSON** is a text that looks like an object. Servers and browsers send data in it.

```
const o = JSON.parse('{"ship":"Grey Heron","berth":1}');   text to object
const t = JSON.stringify({ ship: 'Grey Heron' });           object to text
```

It is stricter than JavaScript: names and texts need **double** quotes, and there are no comments, no functions and no comma at the end. `JSON.parse` throws an error when the text is not valid. The text is only data. It is never run as a program.

## Walkthrough
1. `1-tax.js`: write `return` in front of the calculation.
2. `2-label.js`: ``(name, desk = 'Gate') => `${name} (${desk})` ``
3. `3-scope.js`: there are two different names `code`.
4. `4-booking.js`: `booking.items[2].sku`, or `booking.items.at(-1).sku`.
5. `booking['internal-note']`
6. `5-phone.js`: `customer.contact?.phone ?? 'no phone'`
7. `6-heavy.js`: `boxes.filter((b) => b.kg > 30).map((b) => b.id)`
8. `7-total.js`: a loop, or `list.reduce((sum, x) => sum + x.pieces * x.price, 0)`
9. `8-json.js`: `JSON.parse(text).crew.length`, and `JSON.stringify({ ship: 'Grey Heron', berth: 2 })`.
10. `9-same.js`: which objects are there, and which names point to them?
11. `10-counter.js`: count only the calls of `gate`.
12. `11-short.js`: first the filter, then who is counted.
13. `12-access.js`: `return p?.role === 'lead' && p.active;`

## Further reading
- [MDN: Functions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions)
- [MDN: Working with objects](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects)
- [MDN: Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)
- [RFC 8259: JSON](https://www.rfc-editor.org/rfc/rfc8259)
