# Promises, fetch and modules

## What you'll learn
- Why some lines of a program run later than those below them
- What a promise is, and what `async` and `await` do
- How a page talks to an API, and how you do the same from the console
- What an answer with an error looks like
- How modern pages are built from modules

## Later
JavaScript in a page does one thing at a time. If it waited for a slow server, the whole page would freeze. So it does not wait. It says "call me when it is there", and goes on.

```
console.log('A');
setTimeout(() => console.log('B'), 0);
console.log('C');                         A, C, B
```

`setTimeout` puts the function into a queue, even with 0 milliseconds. The queue gets its turn when the running program has finished. This is called the **event loop**: run one piece to its end, then take the next one from the queue. Clicks, answers of servers and timers all wait in it.

## Promises
A **promise** is an object that stands for a result that is not there yet. It has three states:

| State | Meaning |
|---|---|
| pending | Still waiting |
| fulfilled | Here is the value |
| rejected | It went wrong, here is the error |

The older style hands over functions:

```
ask()
  .then((answer) => console.log(answer.ship))
  .catch((problem) => console.log('No answer'));
```

The newer one reads like an ordinary program:

```
async function show() {
  try {
    const answer = await ask();
    console.log(answer.ship);
  } catch (problem) {
    console.log('No answer');
  }
}
```

- **`await`** waits for the promise and gives its value. If it was rejected, `await` throws the error.
- **`async`** in front of a function allows `await` inside. Such a function always returns a promise itself.
- **`try` and `catch`** catch the error. If nobody does, the console says `Uncaught (in promise)`.

Forgetting `await` is the most common mistake. Then you hold the promise and not the value, and `answer.ship` is `undefined`.

Several at once: `const [a, b] = await Promise.all([ask1(), ask2()]);`. Both start immediately, and the slowest one decides how long it takes.

You can use `await` in async functions, in modules, and in the console.

## Ask a server
```
const r = await fetch('/api/berths');
r.status              200
r.ok                  true for 200 to 299
r.headers.get('content-type')
const data = await r.json();     reads the body as JSON
```

There are **two** things to wait for: first the head of the answer arrives, then its body. `r.json()` and `r.text()` read the body, and that works only once.

**fetch does not complain about 404 or 500.** An answer is an answer. It is only rejected when no answer comes at all, or when the browser hides the answer (the same-origin policy, module 15). A good program asks `if (!r.ok)`.

Sending data:

```
await fetch('/api/bookings', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ berth: 3, ship: 'Mary Celestine' }),
});
```

| Part | Meaning |
|---|---|
| `method` | GET if you say nothing |
| `headers` | Without the right `Content-Type`, many servers refuse the body |
| `body` | A text. So the object needs `JSON.stringify` |

Older scripts use `XMLHttpRequest` for the same. In DevTools both stand under **Fetch/XHR**.

## The API behind the page
Pages show data, and an **API** delivers it. An API is a set of addresses that answer programs instead of people, mostly with JSON.

For a tester the API is the interesting part. The page shows what its author wanted to show. The API often sends more. Here, the page shows only the free berths, and the answer holds all of them with the names of the ships. **Filtering in the browser hides nothing.** The list of the most frequent mistakes in APIs has a place for exactly that (OWASP API3:2023).

You find the addresses in the panel Network, and in the scripts: search all files for `fetch(` or `/api/`.

You do not need the page to use them. The console does it with your session, curl does it without.

## Modules
Large pages split their scripts into files that name each other:

```
// rates.js
export function perNight(length) { return 40 + length * 1.5; }

// main.js
import { perNight } from './rates.js';
```

The page only names the first one: `<script type="module" src="/js/main.js"></script>`. The browser reads it, sees the `import` lines and gets the others.

| Ordinary script | Module |
|---|---|
| Its names are known in the whole page | Its names stay inside the file |
| Runs where it stands | Runs after the HTML has been read |
| No import | `import` and `export` |
| `await` only in async functions | `await` also at the top level |

The console does not know the names in a module. But everybody can load it once more: `const m = await import('/js/rates.js')`, then `m.perNight(60)`. This is a good way to try a function of a page without understanding the rest.

Programs called **bundlers** put many modules into one or two large files, to save requests. Such files are the subject of lab 10.

## Walkthrough
1. Read `1-order.js`, decide, run it.
2. `const answer = await ask();`
3. Put `try { ... } catch { return 'No answer'; }` around the two lines.
4. `const [a, b, c] = await Promise.all([ask('berths', 300), ask('tides', 300), ask('ships', 300)]);`
5. In the console of the berth page run both lines.
6. `(await (await fetch('/api/berths')).json())[3]`, or click the request in Network, Response.
7. `(await fetch('/api/berths/99')).ok`
8. The call from "Ask a server".
9. Reload with Network open and click the filter JS.
10. `perNight(60)`
11. `m.perNight(100)`
12. `const r = await fetch('tides.json'); const t = await r.json(); high.textContent = t.high;`

## Further reading
- [MDN: Using promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises)
- [MDN: Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
- [MDN: JavaScript modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)
- [OWASP API3:2023 Broken Object Property Level Authorization](https://owasp.org/API-Security/editions/2023/en/0xa3-broken-object-property-level-authorization/)
