# Promises, fetch and modules

A page asks the server for data while you look at it, and the answer comes later. You learn how programs wait, talk to an API from the console, and see how a modern page is put together from many small files.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/16-html-js/08-promises-and-fetch) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Wait for it

### 1. Script Pad, `1-order.js`: the timer waits 0 milliseconds. In which order do the letters appear?

Zero milliseconds sounds like now. But the function goes into the queue, and the queue has to wait until the program has come to its end.

- A comes first, that is safe. What runs next: the line below, or the timer?
- Run the file and look.

**Answer:** `ACB`

### 2. `2-wait.js` prints `undefined`, because it does not wait for the answer. One word is missing

The program has a promise in its hand and asks it for a ship. A promise has no ship. It has to wait until the value is there.

- `const answer = await ask();`

### 3. `3-catch.js`: when the server does not answer, `load` must give the text `No answer`

Lines die, servers restart. A page that says nothing is worse than one that says "No answer". When `await` throws an error, `catch` takes it.

- In the `catch` part: `return 'No answer';`

### 4. `4-together.js` is slow, because it asks one after the other. Ask all three at once

Nobody has to wait for the tides before asking for the ships. `Promise.all` takes a list of promises, and gives a list of values when all are there.

- `const [a, b, c] = await Promise.all([ask('berths', 300), ask('tides', 300), ask('ships', 300)]);`

## Talk to the API

### 5. In the console of `https://berths.harbourline.lab/`: `const r = await fetch('/api/berths')`, then `(await r.json()).length`. How many berths does the server know?

The console may use `await` directly. You ask with the same rights as the page, because you are in the page.

- Open the berth page in Tidebrowser, then DevTools, Console. Run the two lines one after the other.
- Did you read the body twice? It can be read only once. Run the first line again.

**Answer:** `5`

### 6. The page shows only the free ones. Which ship lies at berth 4, according to the answer of the server?

Compare the page with the answer. The page leaves out what is taken. That is only cosmetics: the names have already been sent to your browser.

- Panel Network, request `berths`, tab Response. Or `await (await fetch('/api/berths/4')).json()`.
- Look for the object with `"id": 4` and read `ship`.

**Answer:** `Northern Lark`

### 7. Ask for `/api/berths/99` with `fetch`. There is no such berth. What is the value of `ok` in the answer?

fetch is content: it asked and got an answer. That the answer is "there is no such thing" does not bother it. Programs that forget to look at `ok` show strange things.

- `const x = await fetch('/api/berths/99')`
- Then `x.status` and `x.ok`.

**Answer:** `false`

### 8. Book berth **3** for the **Mary Celestine**: send JSON with `POST` to `/api/bookings`

No button is needed. The page would send the same request. Read the answer of the server when it refuses: it says what it wants.

- `await fetch('/api/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ berth: 3, ship: 'Mary Celestine' }) })`

## Modules

### 9. The page loads its script as a **module**. How many `.js` files does it get in total? Panel Network or Sources

The HTML names only one script. This one imports two others. In Network you see how the browser finds them step by step: first `main.js`, then the rest.

- Reload the page with Network open, and click the filter **JS**.
- Or count them in Sources, folder `js`.

**Answer:** `3`

### 10. Type `perNight(60)` into the console. The page uses this function, but the console says: Uncaught ...?

The names of a module are only known inside its file. The console stands outside. That is tidiness, not protection.

- Type it and press Enter. The word before the colon is the kind of the error.

**Answer:** `ReferenceError`

### 11. Get it anyway: `const m = await import('/js/rates.js')`. What does a berth of **100** metres cost for one night?

What the page can load, you can load. `import()` with brackets gets a module while the program runs, and gives you everything that it exports.

- Run the line from the task. Then `m` holds the functions. Type `m` to see them.
- `m.perNight(100)`

**Answer:** `190`

### 12. Your page: in `~/site/tides.js`, fetch `tides.json` and write the time of high water into `#high`

Your script is a module, so `await` works at the top level. Two steps: get the answer, then read its body.

```
cat >> ~/site/tides.js << 'EOF'
const answer = await fetch('tides.json');
const tides = await answer.json();
high.textContent = `High water at ${tides.high}`;
EOF
```
