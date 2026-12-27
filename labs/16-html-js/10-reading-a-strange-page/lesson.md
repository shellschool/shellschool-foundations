# Reading a strange page

## What you'll learn
- How to make a minified script readable
- What a source map gives away
- What to look for in the code of a page: addresses, keys, comments, switches
- What to do when a key has leaked, and in which order

## Minified and bundled
A **bundler** puts all files of a program into one. A **minifier** then removes spaces and comments and gives everything the shortest name that is possible:

```
function price(weight, zone) { return RATES[zone] * weight; }
function t(e,r){return n[r]*e}
```

This makes files small, and that is the reason for it. It is not a protection. Texts, addresses and the names of functions of the browser cannot be shortened. `fetch("/api/v2/parcels")` is as readable as before.

Now and then you meet code that was made unreadable **on purpose**, with numbers instead of texts. This is called obfuscation. Even that only costs time: at the end the browser has to run it, and you can stop it there with a breakpoint.

## Make it readable
In Sources, the button **{ }** at the lower edge formats a file. Breakpoints work in the formatted text, too. The names stay short, but you read the shape of the program.

How to find your way in thousands of lines, in this order:

1. Search for texts that you see on the page.
2. Search for what a program cannot hide: `fetch(`, `/api/`, `localStorage`, `addEventListener`, `innerHTML`, `eval`, `postMessage`.
3. In Network, the column **Initiator** says which script has sent a request.
4. Put a breakpoint on the click or on the request (last lab), and read the call stack.

**Search in all files** (Ctrl+Shift+F, or the three dots of the DevTools) looks through everything that the page has loaded, with regular expressions if you like.

## Source maps
Programmers want to find mistakes in their own files, not in line 1, column 48211. So the bundler writes a **source map**, a JSON file that says which place belongs to which original:

```
//# sourceMappingURL=app.min.js.map
```

| Key | Content |
|---|---|
| `version` | 3 |
| `sources` | The names of the original files, with their folders |
| `sourcesContent` | **The complete text of these files**, with comments |
| `names` | The long names |
| `mappings` | The places, in a short code |

If DevTools find this last line, they load the map and show the original files, as if they were there. For a test this is a present. For a company it can be a leak: everybody can download the map.

A good compromise: the map is made, but it goes only to the company's own service for errors, and not to the public server. Or it is only reachable from inside. If the last line is missing, testers try the address with `.map` at the end.

## What does not belong into a page
| Find | Why it matters |
|---|---|
| Keys and passwords | Can be used by everybody, until they are changed |
| Addresses of test servers | Often less protected, with real data |
| Old API addresses | Still answer, and miss newer checks |
| Comments with names and plans | Material for a convincing false mail |
| Switches such as `invoices: false`, words that open a panel | Show what is coming, or what was meant to be hidden |

**Not every key is a secret.** Some are made for the page, for example for pictures of a map. They can do little, and the provider limits them to your domain. The question is always: what can a stranger do with it?

Texts with a form that can be recognised, such as `hbl_live_`, are found by programs. Attackers search public pages and repositories for them all day long, and so should you.

**What the page uses, the visitor has.** You cannot hide a key in a page, not by shortening, not by splitting, not by encrypting it (the page needs the key for that, too). If something needs a secret, the page asks your own server, and the server talks to the service.

## When a key has leaked
1. **Make it invalid and issue a new one.** This is called rotating. Everything else can wait.
2. Check that the old one is really dead.
3. Look into the logs: who used it, since when, for what?
4. Take it out of the page, and out of the history of the repository. That is tidying up. It repairs nothing by itself.
5. Change the design, so that the page does not need the key.

Deleting the file first is the usual mistake. Copies are in caches, in archives and with whoever has used it.

A function that breaks because of the new key is annoying. A stolen key that works is worse.

## Look, but stay inside the limits
Reading what a page has sent you is always possible. **Using** a key or an address that you found is something else. You may do that only on systems that you own or for which you have written permission. In a real test you check a key once, with a request that changes nothing, write it down and report it at once.

## Walkthrough
1. Sources, `js/visit.min.js`, then `{ }`.
2. Look for `sendBeacon`. The first value is the address.
3. Read the names in the object behind it.
4. Open `app.min.js` and scroll to the end.
5. Open the folder `src` in the list on the left.
6. Search in all files for `https://`.
7. Search for `KEY`, or open `config.js`.
8. In the console: `await fetch('/api/mail/status', { headers: { 'X-Api-Key': '...' } })`. Or `curl -H 'X-Api-Key: ...' https://portal.harbourline.lab/api/mail/status`
9. `curl -s https://portal.harbourline.lab/api/v1/customers/export`
10. Read `debug.js`. Type the address of the portal with the word behind `#`.
11. In the editor change `MAIL_KEY` in `~/portal/.env` (tick hidden files in Files, or use `nano`). Then repeat step 8.
12. `rm ~/portal/public/js/app.min.js.map`, then `curl -I` its address.
13. `grep -o 'hbl_live_[0-9a-f]*' ~/portal/public/js/app.min.js`

## Further reading
- [OWASP: Review web page content for information leakage](https://owasp.org/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/01-Information_Gathering/05-Review_Web_Page_Content_for_Information_Leakage)
- [ECMA-426: Source map format](https://tc39.es/ecma426/)
- [Chrome DevTools: Debug your original code with source maps](https://developer.chrome.com/docs/devtools/javascript/source-maps)
- [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- [CWE-540: Inclusion of sensitive information in source code](https://cwe.mitre.org/data/definitions/540.html)
