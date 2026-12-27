# Input validation

## What you'll learn
- How to say which values are right: type, range, length, form, meaning
- How to keep a path inside of its folder
- How to accept files from strangers
- Why some patterns stop a whole server

## What is right?
**Input validation** means: before a program works with a value from outside, it checks whether the value makes sense. The OWASP Top 10 has no category for it, because it belongs to many of them. A path that leaves its folder is an A01, a value that becomes an order is an A05, a missing rule is an A06.

Everything from outside is input: fields of a form, parts of the address, headers, cookies, files, answers of other programs, and also rows of a database that others have filled.

Ask five questions about each value:

| Question | Example: length of a ship |
|---|---|
| Which **type**? | a number, not the text "42" |
| Which **range**? | 3 to 400 |
| How **long**? | for texts: 1 to 40 signs |
| Which **form**? | for a date: `2026-12-01` |
| Does it make **sense**? | 30 February does not exist, and it must not lie in the past |

Describe what is right, and refuse everything else. This is an **allowlist**. A denylist, the list of what is wrong, is always too short.

```js
const errors = [];
if (typeof length !== 'number' || !(length >= 3 && length <= 400)) errors.push('length: a number from 3 to 400');
if (errors.length) return res.status(400).json({ errors });
```
`!(length >= 3 && length <= 400)` also catches a value that is "not a number", because each comparison with it is false.

**Refuse, do not repair.** Who turns "42" into 42 and " Tern " into "Tern" makes guesses. Each guess is a chance to be wrong. Say 400, and say which field.

**The server decides.** `type="number"`, `min`, `max` and `required` in the page help honest people. curl does not know them.

**Names are difficult.** People and ships are called O'Neil, Brontë, Zoë and L'Étoile. `[A-Za-z]` refuses them. In JavaScript, `\p{L}` with the flag `u` fits the letters of all languages. In Python, `str.isalpha()` does.

In Python the same check looks like this:
```python
if isinstance(length, bool) or not isinstance(length, (int, float)) or not 3 <= length <= 400:
    errors.append("length: a number from 3 to 400")
```
For many fields there are libraries: `pydantic` in Python, `zod` or `joi` in JavaScript. You describe the data once, and they do the checks.

## A path that leaves its folder
```js
path.join(__dirname, 'forms', name)      // name = '../data/harbour.json'
```
`..` goes one folder up. So the visitor reads files that nobody wanted to show. This is **path traversal**, CWE-22. In the log you see `../`, `..%2F`, `%2e%2e/`, and in Windows also `..\`.

Two good ways:
```js
// 1. the folder is the list
if (!fs.readdirSync(folder).includes(name)) return res.sendStatus(404);

// 2. resolve the whole path, then look where it lies
const file = path.resolve(folder, name);
if (!file.startsWith(folder + path.sep)) return res.sendStatus(404);
```
Not good: to delete `../` from the name. From `....//` it makes `../`.

In Flask, `send_from_directory(folder, name)` does it right. In Express, `res.sendFile(name, { root: folder })` does the same: it answers 403 for a way out of the folder, and 404 for a file that is not there. Even better is a number in place of a name: `/forms/2`.

## An upload that becomes a page
A file from a stranger is input, too, and the most dangerous one. If it lies in a folder that the web server shows, the visitor has a page on your site. With his script inside, it runs with the rights of your site. On some servers, an uploaded program could even be started.

| Take out of his hands | How |
|---|---|
| the **name** | make one: `crypto.randomUUID() + '.csv'` |
| the **place** | outside of the public folder. Hand it out through your program |
| the **type** | look into the content. The ending and the header `Content-Type` are only claims |
| the **size** | a limit: `express.text({ limit: '1mb' })`, `MAX_CONTENT_LENGTH` in Flask |

When you hand it out again: `Content-Disposition: attachment` makes a download of it, and `X-Content-Type-Options: nosniff` stops the browser from guessing. Pictures are often read and written new by a library, so that nothing else stays in them.

## A pattern that never ends
A **regular expression** tries to fit a text. If it fails, it goes back and tries another way. With a repetition **inside of a repetition**, the number of ways explodes:
```js
/^([a-z0-9]+[._-]?)+@/       // for 'aaaa...!' without an @
```
Each additional letter doubles the time. 20 letters need nothing, 30 need seconds, 40 would need about an hour. Node.js does one thing at a time, so everybody waits. This attack is called **ReDoS**, denial of service with a regular expression, CWE-1333.

True story: on 2 July 2019, a single new pattern in a firewall rule of Cloudflare used up all processors, worldwide. For 27 minutes, a large part of the web was hard to reach. It was no attack, only a pattern.

- No repetition inside of a repetition that can cut the same text in more than one way: no `(x+)+`, no `(x*)*`, no `(a|a)+`. A group like `(\.[a-z]+)+` is fine, because each round begins with a dot.
- A limit for the length before the pattern.
- Simple patterns. For a mail address, look for one `@` with something on both sides. Whether it is real, you learn by sending a mail.

## Two walls
Validation is the first wall. It keeps nonsense out, makes errors visible early, and makes many attacks harder. It does **not** replace the right tool at the output: parameters for SQL, a list of arguments for programs, encoding for HTML. `L'Étoile` is a correct name, and it contains an apostrophe. A program with both walls has no problem with it.

## The application of this lab
It is written in JavaScript with Express. `node --check server.js` finds typing errors, `journalctl -u berthbook -n 20` tells why the service does not start. If a request keeps the program busy for more than 6 seconds, the lab stops it, and you have to restart the service. A real server would go on thinking.

## Walkthrough
1. Send a normal request in the browser.
2. The same with curl, with `"length": -5`.
3. `/forms?name=../data/harbour.json`
4. Upload `hello.html`, open it under `/uploads/`.
5. A mail of 30 letters and a `!`, with `-w '%{time_total}\n'`.
6. `grep 'name=\.\.' /var/log/nginx/berthbook.access.log`
7. A list of errors, one line for each field.
8. `fs.readdirSync(folder).includes(name)`
9. Content line by line, your own name, a folder outside of `public`.
10. One repetition for each part of the pattern.
11. Ask for `../data/harbour.json` again.
12. `retest`

## Further reading
- [OWASP Cheat Sheet: Input Validation](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html)
- [OWASP Cheat Sheet: File Upload](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)
- [OWASP: Regular expression Denial of Service](https://owasp.org/www-community/attacks/Regular_expression_Denial_of_Service_-_ReDoS)
- [Cloudflare: details of the outage on 2 July 2019](https://blog.cloudflare.com/details-of-the-cloudflare-outage-on-july-2-2019/)
