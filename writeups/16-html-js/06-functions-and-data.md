# JavaScript 2: functions, objects, arrays

Every real script is made of these three. You write small functions, dig values out of nested data as it comes from a server, and read the short style in which programmers write lists, so that no script looks foreign any more.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/16-html-js/06-functions-and-data) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Functions

### 1. `1-tax.js` prints `undefined`. The function calculates, but gives nothing back. Repair it

The function calculates the right number and throws it away. Nobody outside ever hears of it. One word hands the result over.

- `return price * 1.2;`

### 2. `2-label.js`: write the function `label`. Without a desk, it takes `Gate`

A small function in the arrow form. The desk is often missing, so the parameter gets a value for that case. You write it into the brackets with `=`.

- `const label = (name, desk = 'Gate') => `${name} (${desk})`;`

### 3. `3-scope.js`: what will it print? Decide first, then run it

`let` in the function makes a second name `code`. It lives between the curly brackets and disappears with them. In long scripts this is a common reason why a change "does nothing".

- How many different variables called `code` are there?
- The last line stands outside the function, so it sees the outer one.

**Answer:** `red`

## Objects and arrays

### 4. `4-booking.js`: print the `sku` of the **last** item.

Answers of servers look like this: objects in arrays in objects. Go step by step, and print each step if you are lost.

- `booking.items.at(-1).sku` works for every length.

### 5. In the same file, the name `internal-note` contains a minus. Print its value

`booking.internal-note` would mean: `booking.internal` minus `note`. Names with odd characters need square brackets. By the way: should a server send such a note to a browser at all?

- `console.log(booking['internal-note']);`

### 6. `5-phone.js` crashes for a customer without contact. Make it answer `no phone`

The second customer has no `contact`. The program asks "nothing" for a phone number, and stops. This is the most common error message on the web.

- `return customer.contact?.phone ?? 'no phone';`

### 7. `6-heavy.js`: get the ids of all boxes over 30 kg, with `filter` and `map`

Two steps. First keep the boxes that fit, then take only the id of each. You will read this pattern in almost every script.

- `const heavy = boxes.filter((b) => b.kg > 30).map((b) => b.id);`

### 8. `7-total.js`: write `total`, the price of all pieces together

Two pieces at 14.50 are 29 pounds. So each line is pieces times price, and all lines are added. A loop is fine, `reduce` is shorter.

- With reduce: `return list.reduce((sum, x) => sum + x.pieces * x.price, 0);`

### 9. `8-json.js`: read a value out of JSON text, and make JSON text yourself

What arrives over the network is a text. `'{"ship": ...}'.crew` does not exist. First it has to become an object.

- `const crew = JSON.parse(text).crew.length;` and `const answer = JSON.stringify({ ship: 'Grey Heron', berth: 2 });`

## Read what others write

### 10. `9-same.js`: two names, one object. What will the program print?

There are three names, but only two objects. Draw them: which names point to which box?

- `yours = mine` makes no copy. `{ ...mine }` does.
- So `mine.role` was changed through the name `yours`. The desk of `mine` was not touched.

**Answer:** `admin 4`

### 11. `10-counter.js`: work out what `gate()` in the last line gives. Then take away the slashes and check

Each counter has an `n` of its own, and nobody else can reach it. The function that comes back remembers it.

- `gate` begins at 100. The call of `crane()` does not concern it.
- `gate()` has been called twice before the last line.

**Answer:** `103`

### 12. `11-short.js` is one long line, as in real scripts. What does it say about `root`?

Take it apart from left to right. First the filter keeps the entries that failed. Then `reduce` begins with an empty object, and for each name it adds 1.

- `{ u }` takes the name out of the entry. `[u]: ...` writes under this name.
- `(a[u] ?? 0) + 1`: what has been counted so far, or 0, plus 1. So `r` holds the number of failed sign-ins for each user.

**Answer:** `2`

### 13. `12-access.js` lets Jason in, who has left, and crashes for a name that nobody has. Repair `mayOpen`

A function that decides about access must have an answer for every case: the wrong role, a person who has left, a name that does not exist. A crash is not an answer.

- `return p?.role === 'lead' && p.active;`
