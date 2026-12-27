# When input becomes HTML

## What you'll learn
- How a text from a visitor turns into elements and into a program
- Three ways in which it reaches the page
- The cure: `textContent`, encoding, checking addresses
- What a Content Security Policy adds

## Data becomes code
The guest book puts two texts together:

```
li.innerHTML = m.name + ': ' + m.text;
```

If the message is `Good coffee`, all is well. If it is `<b>hello</b>`, the browser reads a tag, and the text becomes bold. The browser cannot know that these characters came from a stranger. It got one text, and reads it as HTML.

Bold letters are harmless. But HTML can also start programs. A program in this page can do **everything that the page can**: read what is shown, change it, send requests with the session of the visitor. For the browser it belongs to the site.

This mistake is called **cross-site scripting**, short **XSS**. The number is CWE-79, and it has been one of the most frequent weaknesses for more than twenty years.

Testers prove it with a harmless `alert(1)`: a small window that shows "my text ran as a program here". More is not needed for a report, and more is not allowed without a clear agreement.

## Not only script
| Text | What happens |
|---|---|
| `<script>alert(1)</script>` | Runs when it is in the HTML that the **server** sends. Put in with `innerHTML` it does **not** run. The HTML standard says so |
| `<img src=x onerror=alert(1)>` | The picture does not exist, so the error handler runs. Works in both cases |
| `" onfocus="alert(1)` | Ends the value of an attribute and adds a new one |
| `javascript:alert(1)` as the address of a link | Runs when somebody clicks |

That is why it does not help to remove the word `script`. There are more than a hundred event attributes. **Lists of forbidden words always have gaps.**

## Three ways into the page
| Kind | The text comes from | Who is hit |
|---|---|---|
| **Stored** | The database: a message, a name, a comment | Everybody who opens the page |
| **Reflected** | The request: a search word in the address comes straight back | Whoever opens a prepared link |
| **DOM-based** | Anywhere, but a script **in the page** makes HTML out of it | Depends on the source |

The guest book is stored and DOM-based at once: the server only delivers JSON, and `wall.js` makes the mistake. The search is reflected: the server makes the mistake.

## Cure 1: textContent
In a script in the page:

```
li.textContent = m.name + ': ' + m.text;
```

`textContent` never makes elements. The reader sees exactly the characters that were written. The same is true for `append('text')`, `createTextNode`, `.value`, and for `setAttribute` with a harmless attribute such as `title`.

Dangerous places in a script are called **sinks**. Search for them when you read code: `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, `setTimeout` with a text, `location = ...`, `href`, `src`.

If visitors may really write with formatting, a **sanitiser** is needed: a well-known library that takes the HTML apart and only keeps harmless elements. Never write one yourself.

## Cure 2: encode on the server
When the server builds HTML, the characters with a meaning must be written as entities. You know the table from lab 1:

```
function encode(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
```

`&` must be the **first** one. Otherwise the `&` of `&lt;` is encoded once more.

The quotes matter in attributes. In `value="..."`, a `"` ends the value, and what follows is a new attribute.

The rule: **encode where the text goes out, for the place into which it goes.** Not when it comes in: at that time nobody knows whether it will land in HTML, in an address or in a mail. Good template systems and frameworks encode everything by themselves. Mistakes then hide in the exceptions, with names such as `raw`, `safe`, `v-html` or `dangerouslySetInnerHTML`.

## Cure 3: check addresses
Encoding does not help with a link. `javascript:alert(3)` contains no special character, and is a valid address. So check the beginning:

```
if (/^https?:\/\//i.test(m.link)) {
  a.href = m.link;
}
```

Again: say what is allowed. A list of forbidden beginnings would forget `JavaScript:` with capital letters, or a space in front of it.

## The second belt: Content Security Policy
With one header, the site tells the browser from where scripts may come:

```
Content-Security-Policy: default-src 'self'
```

`'self'` allows files of the own site. Scripts **inside** the HTML, event attributes and `javascript:` addresses are then blocked, whoever wrote them. The console says what was blocked. In Chrome this line says that something "violates the following Content Security Policy directive". Lab 13 of the module about HTTP has the details.

| | Repairs the mistake | Works when somebody has overlooked one |
|---|---|---|
| Encoding, `textContent` | **Yes** | No |
| Content Security Policy | No | **Mostly** |

You need both. With `'unsafe-inline'` in the policy, the belt is open again.

There is one more help in newer browsers, **Trusted Types**: with `require-trusted-types-for 'script'` the browser refuses plain texts at the sinks such as `innerHTML`. It is good for large projects.

## A true story
In October 2005, a young man named Samy Kamkar put a small script into his profile on MySpace. Whoever looked at the profile added him as a friend without knowing it, and got the script into the own profile. In about 20 hours more than a million profiles were infected, and MySpace had to go offline. MySpace had filtered `<script>` and many other words. He was convicted, and was not allowed to use computers for some time. He meant it as a joke.

## Walkthrough
1. Write the message with `<b>`.
2. Sources, `wall.js`, the line with the message.
3. Write the message, and wait a moment.
4. Write the message with `<img`. Then reload.
5. In `wall.js`: `li.textContent = m.name + ': ' + m.text;`
6. Type `https://guests.harbourline.lab/search?q=<script>alert(2)</script>` into the address bar.
7. Search for `coffee`, then View page source.
8. Put the function `encode` into `search.js`, and write `q = encode(q);` as the first line of `searchPage`. Then `rules-test`.
9. Write a message with `javascript:alert(3)` as the home page, and click the link.
10. Change `if (m.link)` into a check with `/^https?:\/\//i.test(m.link)`.
11. Add `Content-Security-Policy: default-src 'self'` to `headers.txt`, and load a page.
12. Open `https://guests.harbourline.lab/old.html`, then the console.

## Further reading
- [OWASP Cross Site Scripting Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
- [OWASP DOM based XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html)
- [MDN: Element.innerHTML, security considerations](https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML)
- [CWE-79](https://cwe.mitre.org/data/definitions/79.html)
- [Samy Kamkar: The MySpace worm, technical explanation](https://samy.pl/myspace/tech.html)
