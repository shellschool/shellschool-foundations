# Output encoding

In the last lab you checked what comes in. That is not enough. A text can be correct when it arrives, and dangerous when it goes out. `I <3 soup` is a friendly greeting. `Tim O'Neil` is a real name. Both contain signs that mean something in another language. This lab is about the way out: how a text stays a text, wherever it lands.

## What you'll learn

- to find every place where an input comes out again
- why each place needs its own encoding
- to repair templates, links, script blocks, browser code and tables
- why you encode at the output, and store the text as it was typed

## One text, many places

A web page is a mixture of languages. HTML gives the structure, JavaScript the movement, and addresses connect the pages. Your program puts foreign texts into this mixture. If a text can leave its place and become a command, it is an **injection**. In a web page it is called **cross-site scripting**, or **XSS**: a script of a stranger runs in the browser of every visitor, with the rights of your page. It can read what the visitor reads, and click what the visitor may click.

The place where a text lands is called its **context**. Each context has other dangerous signs.

| Context | Example | What breaks out |
| --- | --- | --- |
| Text between tags | `<p>HERE</p>` | `<` starts a tag |
| Attribute with quotes | `title="HERE"` | a quote ends it |
| Attribute without quotes | `title=HERE` | a space is enough |
| Address | `href="HERE"` | the scheme `javascript:` |
| Script block | `const x = HERE;` | `</script>`, quotes |
| Written by JavaScript | `box.innerHTML = HERE` | `<` starts a tag |
| Cell of a table | `"HERE"` in a CSV file | `=`, `+`, `-`, `@` at the start |

To find all places, use a **marker**: a word like `ZZname` that appears nowhere else. Send it in, then search for it in everything that comes out: the page source, the answers of the API, files to download, emails, and the page after its scripts have run.

## Text between tags

**Encoding** writes a sign in a way that shows it, but gives it no power. In HTML, `<` becomes `&lt;`. The browser shows `<`, and starts no tag.

| Sign | In HTML |
| --- | --- |
| `<` | `&lt;` |
| `>` | `&gt;` |
| `&` | `&amp;` |
| `"` | `&#34;` or `&quot;` |
| `'` | `&#39;` |

Good template languages do this by themselves. In Flask, Jinja encodes every `{{ value }}` in files that end in `.html`. The word `|safe` switches it off. It does not make a text safe. It is a promise from you that the text **is** safe. Almost every XSS in a Flask program begins with this word, or with `Markup(...)` around a foreign text.

Do not delete tags with a pattern instead. You would lose the soup of Lily, and somebody always finds a spelling that your pattern does not know.

## Inside of a tag

In an attribute without quotes, a space ends the value. A name like `x onmouseover=...` contains no `<`, no `>` and no quote. Jinja has nothing to encode, and the browser sees a new attribute.

```html
<div title={{ p.name }}>      wrong
<div title="{{ p.name }}">    right
```

Always write the quotes. Then a quote inside of the name is the only danger, and that one is encoded.

Some attributes can never hold a foreign text: `onclick`, `onerror` and all others that begin with `on`, and `style`. Their value is a program of its own.

## An address can be a program

`javascript:alert(1)` is a complete address, and it contains no dangerous sign. `data:` can carry a whole page. Here you must **check**, not encode. List what you want, and refuse the rest:

```python
from urllib.parse import urlsplit

def web(address):
    return urlsplit(address.strip()).scheme in ("http", "https")
```

Do not search for the word `javascript`. Browsers accept it with large letters, and with a space in front. Check when the text arrives, so that the person gets a message. Check again when you show it, because old entries were never checked.

## Data in a script block

Sometimes a page hands data to its own script. The browser reads a page in two steps. First the HTML parser looks for the end of the block, the letters `</script>`. It knows nothing about quotes. Only then does JavaScript read what is in between.

So HTML encoding is wrong here, because JavaScript does not understand `&#34;`. Plain JSON is wrong too, because it leaves `</script>` as it is. Jinja has a tool for this place:

```html
<script>const PINS = {{ pins|tojson }};</script>
```

`tojson` writes `<` as `\u003c`. For JavaScript this is the same sign. The HTML parser sees nothing in it.

## What the browser script writes

A page can be clean when it leaves the server, and be broken afterwards. Scripts fetch data and write them into the page. This is called **DOM XSS**. The server log does not show it, because the mistake happens in the browser.

| Do not use with foreign text | Use |
| --- | --- |
| `box.innerHTML = text` | `box.textContent = text` |
| `box.insertAdjacentHTML(...)` | `box.append(text)` |
| `document.write(text)` | `document.createElement('b')` and `textContent` |
| `eval(text)`, `setTimeout('text')` | a function |

`textContent`, `append` and `replaceChildren` take a text as a text. Nothing in it is ever read as HTML. Libraries for user interfaces do the same by default, and all have one door with a warning in its name, for example `dangerouslySetInnerHTML`. Search for that door when you read code.

## A table can calculate

A CSV file is a text file, but people open it in a spreadsheet. There, a cell that begins with `=`, `+`, `-` or `@` is a formula. A formula can load an address from the internet and carry other cells with it. This is called **CSV injection**, or formula injection. The quotes of CSV do not help, because they only hold the commas.

The usual cure is an apostrophe in front: `'=1+1`. The spreadsheet then shows a text. It has a price: another program that reads the file sees the apostrophe too, and a negative number becomes a text. So do it in files for people, and only for cells that hold foreign text.

## Encode at the way out

It is tempting to encode once, on arrival. Do not do it, for three reasons.

1. On arrival you do not know the context. The same name goes to HTML, to a table, and to an email.
2. If the template encodes again, people see `&amp;lt;` on the page.
3. The database holds a changed text. Searching and sorting give strange results.

So: **check** on arrival, **store** as typed, **encode** on the way out, with the tool of that place.

There is a second wall behind the first, the **Content Security Policy**. This header tells the browser which scripts may run. With `script-src 'self'`, scripts inside of the page and in attributes do not run, only files of your own server. Set it, but do not rely on it alone. A foreign text can still change what the page shows, for example with a false login form.

> Test only your own applications, or those for which you have a written permission. A marker like `ZZname` is harmless, but it stays in the data of other people.

## Walkthrough

1. Find the pin that is a tag, and the event that starts its script.
2. Leave a marker, and count the places in the source.
3. Leave the name with a space, and find the new attribute.
4. Leave an address that is a program.
5. Leave a formula, and open the table.
6. Repair the text: remove `|safe`.
7. Repair the attribute: add the quotes.
8. Repair the address: only http and https.
9. Repair the script block with `tojson`.
10. Repair the browser script with `textContent`.
11. Repair the table with an apostrophe.
12. Look at the wall, and run the complete `retest`.

## Further reading

- [OWASP: Cross Site Scripting Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
- [OWASP: CSV Injection](https://owasp.org/www-community/attacks/CSV_Injection)
- [Flask: Security considerations](https://flask.palletsprojects.com/en/stable/web-security/)
- [MDN: Node.textContent](https://developer.mozilla.org/en-US/docs/Web/API/Node/textContent)
