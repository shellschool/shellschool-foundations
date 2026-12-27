# JavaScript 1: values and decisions

## What you'll learn
- The kinds of values, and how to name them
- What the operators do, and where JavaScript surprises people
- How to read conditions and loops
- How to read an error message

## A program
```
const price = 12.5;            // a value gets a name
const pieces = 4;
let sum = price * pieces;      // calculate
sum = sum + 3;                 // change
console.log('Total:', sum);    // show it: Total: 53
```

A program is a list of **statements**. The browser runs them from top to bottom. A `;` ends a statement. Everything after `//` is a comment, and so is everything between `/*` and `*/`.

`console.log(...)` writes into the console. It is the most used tool to understand a program: put it anywhere, and see what a value is at that moment.

In this lab you work in the **Script Pad**. Choose a file, change it, press Run (or Ctrl+Enter). The program runs for real, in a box without a network and without a page. If it does not end, the pad stops it. Many files have checks below the console. When they are all green, the task is done.

## Names for values
| Word | Meaning |
|---|---|
| `const` | This name always means the same value. Take this one first |
| `let` | The value can change later |
| `var` | The old word. It behaves strangely in blocks. You will read it in old scripts |

Names may contain letters, digits, `_` and `$`. Capital and small letters are different: `total` is not `Total`.

## Kinds of values
| Type | Examples | Notes |
|---|---|---|
| `number` | `42`, `0.5`, `-3` | Whole numbers and fractions are the same type. `NaN` means "not a number" |
| `string` | `'text'`, `"text"`, `` `text` `` | A text. The three kinds of quotes |
| `boolean` | `true`, `false` | The result of a comparison |
| `undefined` | `undefined` | Nothing has been stored yet |
| `null` | `null` | Somebody says on purpose: nothing |
| `object` | `{ name: 'Mary' }`, `[1, 2]` | Collections. The subject of the next lab |

`typeof x` tells the type. It has one famous mistake from 1995 that can never be repaired, because old pages depend on it: `typeof null` says `object`.

A **template string** stands between backticks, and `${...}` puts a value into it:

```
const text = `Good morning, ${name}. ${ships} ships today.`;
```

## Plus, and why it surprises
```
5 + 10          15
'5' + 10        '510'       with a text on one side, plus joins
'5' - 2         3           minus turns the text into a number
Number('5')     5           the clean way
Number('five')  NaN
Number('')      0           careful
parseInt('12px')  12        reads as far as it can
```

Everything that comes from a form, from an address or from storage is a **text**. If a program calculates with it, somebody must turn it into a number first. When you test a form, try `5`, `05`, `5e3`, `-1`, an empty field and a word. Forgotten conversions show up quickly.

| Operator | Meaning |
|---|---|
| `+ - * /` | The four you know |
| `%` | The rest of a division: `7 % 3` is 1 |
| `**` | Power: `2 ** 8` is 256 |
| `x += 3` | Short for `x = x + 3` |
| `x++` | Adds 1 |

## Comparing
| | Meaning | Example |
|---|---|---|
| `===` | Same type and same value | `1 === '1'` is false |
| `!==` | Not the same | |
| `==` | Same after converting | `1 == '1'` is true, `0 == ''` is true, `null == undefined` is true |
| `<`, `<=`, `>`, `>=` | Order | `10 < 9` is false, but `'10' < '9'` is true: texts are compared letter by letter |

**Use `===`.** The conversions of `==` follow rules that nobody remembers, and checks for passwords and roles have been bypassed because of them.

**`=` is not a comparison.** It stores. `if (role = 'admin')` makes everybody an admin and then says yes. The number for this mistake is CWE-481.

Combine: `a && b` (both), `a || b` (at least one), `!a` (not).

## True and false
An `if` accepts any value. These count as **false**: `false`, `0`, `''`, `null`, `undefined`, `NaN`. Everything else counts as true, also `'0'`, `'false'` and `[]`.

`||` and `??` give a value, not only yes or no:

```
name || 'guest'     the right side if the left one counts as false
berth ?? 'none'     the right side only for null and undefined
```

The difference matters when `0` or an empty text is a real value.

## Decisions
```
if (kg <= 5) {
  fee = 4;
} else if (kg <= 30) {
  fee = 9;
} else {
  fee = 25;
}
```

The first case that fits wins. The others are not looked at.

The short form gives one of two values: `const size = kg > 30 ? 'large' : 'small';`. You will meet it very often in shortened scripts.

`switch (zone) { case 'uk': ...; break; default: ... }` compares one value with many. Without `break` it runs on into the next case.

## Loops
```
for (const w of weights) {       one after the other
  sum += w;
}

for (let i = 0; i < 3; i++) {    i is 0, then 1, then 2
  console.log(i);
}

while (height > 0) {             as long as this is true
  height -= 5;
}
```

`break` leaves the loop. `continue` goes on with the next round.

If the condition of a loop never becomes false, the program hangs, and in a browser the whole page hangs with it. Such a loop is also a way to stop a server (CWE-835).

## Working with text
| | Result |
|---|---|
| `'Pier 7'.length` | 6 |
| `'Pier 7'[0]` | `'P'`. Counting begins with 0 |
| `.toUpperCase()`, `.toLowerCase()` | Capital, small letters |
| `.trim()` | Without spaces at both ends |
| `.includes('ier')`, `.startsWith('P')` | true or false |
| `.slice(0, 4)` | `'Pier'`: from place 0, up to but without place 4 |
| `.replaceAll(' ', '')` | Every space is replaced by nothing |
| `'a,b'.split(',')` | `['a', 'b']` |

These functions do not change the text. They give a **new** one, and you have to store it. You can chain them: `typed.trim().toUpperCase()`.

## When it goes wrong
```
Uncaught TypeError: Assignment to constant variable.        line 4
```

Read three things: the **kind** of error, the **sentence**, the **line**.

| Kind | Usual cause |
|---|---|
| `SyntaxError` | The text is not a valid program: a bracket or a quote is missing. Nothing has run at all |
| `ReferenceError: x is not defined` | A name that does not exist. Often a typing mistake |
| `TypeError: x is not a function` | The value exists, but it is not what the program thinks |
| `TypeError: Cannot read properties of undefined` | Something was empty, and the program went on asking |
| `TypeError: Assignment to constant variable` | A `const` cannot get a new value |

After an error the program stops. Lines above it have run, lines below it have not.

## Walkthrough
1. In `1-greeting.js` use backticks: `` `Good morning, ${name}. ${ships} ships today.` ``
2. Run `2-types.js` and read the second line.
3. Read the fifth line.
4. In `3-order.js`: `Number(boxes) + more`.
5. Run `4-equal.js` and read the second line.
6. In `5-door.js`: `role === 'admin'`.
7. In `6-fee.js` add `else if (kg <= 30)` and `else`.
8. In `7-sum.js`: `for (const w of weights) { sum += w; }`
9. In `8-number.js` chain `toUpperCase` and `replaceAll`, twice.
10. In `9-berth.js` replace `||` with `??`.
11. In `10-crane.js`: `height -= 5;`
12. Run `11-broken.js` and read the number at the right end of the message.
13. In `12-read.js`, go through the loop with a pencil. Then check.

## Further reading
- [MDN: JavaScript first steps](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting)
- [MDN: Equality comparisons and sameness](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness)
- [The ECMAScript standard](https://tc39.es/ecma262/)
- [CWE-481: Assigning instead of comparing](https://cwe.mitre.org/data/definitions/481.html)
