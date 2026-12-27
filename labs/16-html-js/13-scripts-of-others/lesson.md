# Scripts of other companies

## What you'll learn
- What a foreign script may do in your page
- How to find out to whom a page talks
- Versions, fingerprints and the attribute `integrity`
- How a policy limits the damage

## One line, full trust
```
<script src="https://cdn.widgets.example/chat/latest/chat.js"></script>
```

This line says: "whoever controls this address may do everything in my page". The browser does not separate foreign scripts from your own. They can read every field, change every price, and send everything to anybody. The same-origin policy does not help: the script runs **in your origin**, wherever its file came from.

Ordinary shops load scripts from ten to thirty other companies: chats, statistics, advertising, maps, payment. Each of them can load more. Nobody has an overview, and that is why this is part of every test.

An attack on you through one of your suppliers is called a **supply chain attack**.

## It has happened
- **2018, British Airways.** Attackers changed a script on the website. 22 lines copied the data of the payment form and sent them to a domain that looked as if it belonged to the airline. The changed script ran for 15 days, from 21 August to 5 September 2018, until somebody from outside told the airline. The attackers had been in its network since June. About 430,000 people were affected. The British data protection authority fined the company 20 million pounds in 2020.
- **2024, polyfill.io.** More than 100,000 websites loaded a small helper from this address. The domain was sold, and the new owner sent some visitors to betting sites. The original author had warned months before that nobody needs the script any more.

In both cases nobody touched the text of the page. A file behind a trusted line had changed, and the browsers of the visitors ran it.

## Who is in the page?
| Question | Where |
|---|---|
| Which scripts come from where? | Sources, the list on the left, one entry for each host |
| To whom does the page talk? | Network. Sort by name, or look for hosts that you do not know |
| Which script sent this request? | Network, column **Initiator**. Script and line |
| Does it react to what I do? | Keep Network open, fill in the form, send it |
| What does the script contain? | Sources, `{ }`, search for `fetch`, `sendBeacon`, `submit`, `input` |

In a real browser you do this without extensions, because these add requests of their own.

## Pin the version
`latest` means: whatever they publish next, runs on my page without anybody looking at it. Write a **fixed version** into the address, and update when you decide.

This helps against a bad new version. It does not help if somebody changes the file **behind** the fixed address.

## Subresource integrity
**Subresource Integrity**, short **SRI**, closes this gap. You write the fingerprint of the file into the page:

```
<script src="https://cdn.widgets.example/chat/2.4.1/chat.js"
        integrity="sha384-..."
        crossorigin="anonymous"></script>
```

The browser loads the file, makes a hash and compares. If one single character is different, the script does not start, and the console says so.

Make the value yourself, from a file that you have looked at:

```
curl -s https://cdn.widgets.example/chat/2.4.1/chat.js \
  | openssl dgst -sha384 -binary | openssl base64 -A
```

| Part | Meaning |
|---|---|
| `sha384-` | The kind of hash. `sha256` and `sha512` are possible, too |
| the rest | The hash in Base64, not in hexadecimal digits |
| `crossorigin="anonymous"` | Asks for the file with CORS and without cookies. For files of another origin it is **needed**: without it, the browser may not look into the file, and refuses it |

The other server must allow it with `Access-Control-Allow-Origin`. The public servers for libraries do. The attribute also works on `<link rel="stylesheet">`.

If you know hashes only from passwords: here nothing is secret. The value stands in the page for everybody. It is there so that a change is noticed.

**Limits:** a script that is meant to change often cannot be secured like this. And a script that loads further scripts passes nothing on.

## Keep a copy
For a small library the simplest way is the best: put a checked copy on your own server. Then there is one company less in your page, one connection less, and nobody can change the file. In return, you have to watch for updates.

And the question before all others: **do we need it?**

## Limit the rest with a policy
```
Content-Security-Policy: default-src 'self'; script-src 'self' https://cdn.widgets.example; connect-src 'self'
```

| Directive | Decides |
|---|---|
| `script-src` | From where scripts may come |
| `connect-src` | To whom `fetch`, `sendBeacon` and others may talk |
| `form-action` | Where forms may go |
| `img-src` | From where pictures may come. An address of a picture can carry data out, too |
| `default-src` | For all of these kinds that are not named. `form-action` is **not** among them |

The bad chat comes from an allowed host, so `script-src` lets it in. `connect-src` stops the sending. A policy like that turns "they have everything" into "they have a chat window".

If you cannot do without many foreign scripts on a site: at least keep them away from the pages where people pay or sign in. For pages with card payments, the rules of the card companies (PCI DSS 4.0) have asked since 2025 for a list of all scripts and for a way to notice changes.

## Walkthrough
1. View the source, or open Sources.
2. Open Network, fill in the form, press Register.
3. Look at the column Initiator. On a small screen: DevTools menu, Search in all files.
4. Open `chat.js` in Sources and read the comment.
5. In `index.html` change `chat/latest` to `chat/2.4.1`.
6. The command from the task, with the address of version 2.4.1.
7. Put `integrity` and `crossorigin` into the same `<script>`.
8. Open the address of the attack, then the page of the fair.
9. Open the Console. Chrome says it like this: "Failed to find a valid digest in the 'integrity' attribute".
10. `cp`, then change the address in `index.html` to `/js/countdown.js`.
11. One line in `headers.txt`, as in "Limit the rest with a policy".
12. Open `/old.html`, register, read the console.

## Further reading
- [MDN: Subresource Integrity](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity)
- [W3C: Subresource Integrity](https://www.w3.org/TR/SRI/)
- [OWASP Third Party JavaScript Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Third_Party_Javascript_Management_Cheat_Sheet.html)
- [CNBC: British Airways fined 20 million pounds](https://www.cnbc.com/2020/10/16/british-airways-fined-20-million-for-data-breach-by-ico.html)
