# JavaScript 1: values and decisions

You have changed pages with single lines. Now you read and write small programs. Numbers, texts, comparisons, conditions and loops, and the odd corners of the language that attackers know better than most authors.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/16-html-js/05-javascript-values) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Values and their types

### 1. `1-greeting.js`: let `greeting` use the values of `name` and `ships`, instead of the words in capitals

The program has the name and the number, but the sentence does not use them. A template string puts values into a text. You will see this in every modern script.

- `const greeting = `Good morning, ${name}. ${ships} ships today.`;`, then Run.

### 2. Run `2-types.js`. Which type has `'42'`, with quotes?

Quotes make the difference. `42` is a number that you can calculate with. `'42'` is a text of two characters. On the screen they look the same.

- Choose `2-types.js` at the top left, and press Run.
- Six lines, six answers. The one for `'42'` is the second.

**Answer:** `string`

### 3. The same file has a famous mistake of the language: what does it call the type of `null`?

`null` is a simple value that means "nothing on purpose". The answer of `typeof` is a mistake from the first version of the language, in 1995. A repair would break old pages, so it stays.

- It is the fifth line.
- Arrays get the same answer in the sixth line.

**Answer:** `object`

### 4. `3-order.js` says that 5 and 10 make 510. Repair `total`

The form gave the text `'5'`. Plus sees a text and joins instead of adding. In real shops this mistake makes strange totals.

- `const total = Number(boxes) + more;`

### 5. Run `4-equal.js`. `0 == ''` is true. What does `0 === ''` give?

Two equals signs convert until something fits. Three compare what is there. The number 0 and an empty text are not the same thing.

- Run `4-equal.js`. The second line answers it.

**Answer:** `false`

## Decisions and loops

### 6. `5-door.js` opens the door for a guest. One character is missing. Repair it

Read the condition slowly. It does not ask whether the role is admin. It makes the role admin. A mistake of one character opens the door for everybody.

- `if (role === 'admin') {`

### 7. `6-fee.js`: add the two missing cases for the fee

The comment at the top is the rule, and the program knows only a third of it. Mind the borders: exactly 30 kg still costs 9 pounds. Borders are where testers look first.

- `} else if (kg <= 30) { fee = 9; } else { fee = 25; }`

### 8. `7-sum.js`: add up all weights with a loop

A loop does the same for every value in the list. The variable `sum` starts at 0 and grows with each round.

- Inside: `sum += w;`

### 9. `8-number.js`: make `HLXU2041185` out of what people type

Never store what people type without cleaning it. Otherwise the same container has five names. This is also the first step before every check of a value.

- `const clean = typed.toUpperCase().replaceAll(' ', '').replaceAll('-', '');`

### 10. `9-berth.js` says that berth 0 is not known. Repair it with one other operator

0 counts as false, so `||` jumps to the right side. But here 0 is the number of a real place. The newer operator only looks for "nothing there".

- `const shown = berth ?? 'not known';`

### 11. Run `10-crane.js`. It never ends, and the pad has to stop it. Repair it

The condition says: as long as the height is above 0. Does the height ever change? Look at what the line in the loop does with its result.

- `height -= 5;` or `height = height - 5;`

## Read

### 12. Run `11-broken.js`. Which line does the error message name?

The message names the kind of mistake, says what is wrong, and gives the line. People who read all three parts find most mistakes in a minute.

- Run `11-broken.js`. The line stands at the right end of the message, and is marked on the left.

**Answer:** `4`

### 13. `12-read.js`: read it first, and work out what `result` is at the end. Then take away the two slashes in the last line and run it

Reading a program means: be the computer. Take a sheet of paper, write down the value of `result`, and go through the list, code by code.

- `continue` jumps to the next code. So nothing happens for `B2` and `B8`.
- `code[1]` is the second character, because counting begins with 0. `+=` joins texts.

**Answer:** `79`
