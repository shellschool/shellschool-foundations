# The same-origin policy

## What you'll learn
- What an origin is, and how to compare two addresses
- What a page may do with another origin, and what it may not
- The difference between origin and site
- Why the rule lives in the browser, and what follows from this

## The wall between the tabs
Your browser is signed in to your mail, your bank and the staff portal, all at the same time. And next to it, you open a page that you have never seen before. This page brings its own scripts. Why can they not fetch your mails, with your cookies?

Because of one rule, the **same-origin policy** (SOP):

> A script may read only what comes from its own origin.

Netscape brought the first form of it in 1995, soon after JavaScript was born. Without it, no sign-in on the web would be safe.

## What is an origin?
An **origin** is three things together: the scheme, the host and the port. All three must be the same.

Compared with `https://board.harbourline.lab/`:

| Address | Same origin? | Why |
|---|---|---|
| `https://board.harbourline.lab/archive?year=2025` | Yes | The path does not matter |
| `https://board.harbourline.lab:443/` | Yes | 443 is the normal port of https |
| `http://board.harbourline.lab/` | **No** | Another scheme (and port) |
| `https://board.harbourline.lab:8443/` | **No** | Another port |
| `https://www.board.harbourline.lab/` | **No** | Another host |
| `https://harbourline.lab/` | **No** | Another host |

In the console, `location.origin` tells you the origin of the page.

The origin of a **script** is the page in which it runs, not the server from which it was loaded. You have seen in the lab "Web storage" what follows from this.

## Embed, send, read
The wall is not equally high for everything:

| Between two origins | Allowed? | Examples |
|---|---|---|
| **Embed** | Mostly yes | Pictures, style sheets, scripts, videos, frames |
| **Send** | Mostly yes | Links, forms, simple requests with `fetch` |
| **Read** | **No** | The answer of `fetch`, the content of a frame, the storage, the points of a picture |

So a page may show a picture from somewhere else, but its script gets no look inside. It may show a frame, but the frame is a closed window:

```
document.querySelector('iframe').contentDocument      null
```

And it may send a request. Look into the panel `Network`: the server has answered with 200, and all the data has arrived in your computer. Only then the browser says to the script: this is not for you.

This has an important consequence. **The rule protects the reading, not the sending.** If the request alone changes something, the damage is done. This is why CSRF exists, and why it needs its own defence.

## Only in the browser
The rule is a promise of the browser to its user. The server does not know it. curl, a script in Python or an app on a phone read everything that the server gives them.

Is that a hole? No. curl does not have the cookies of the victim. The rule protects data that only **this browser** can get, because this person is signed in. But it means that the rule is no protection for the server. If data must not be public, the server has to ask who is there.

## Origin and site
You know the word **site** from `SameSite`. A site is larger than an origin:

| | Origin | Site |
|---|---|---|
| Made of | Scheme, host, port | Scheme and registered name |
| `https://board.harbourline.lab` and `https://rates.harbourline.lab` | Different | The same |
| `https://board.harbourline.lab` and port 8443 | Different | The same |
| `https` and `http` | Different | Different |
| Used by | Scripts, storage, frames | `SameSite` cookies |

The registered name is the ending from the Public Suffix List, and one word more: `harbourline.lab`.

The browser tells every server how near the sender is, in the header `Sec-Fetch-Site`: `same-origin`, `same-site`, `cross-site`, or `none` if you typed the address yourself.

And the cookies? They are older than the rule, and they follow their own ones: domain and path. They **ignore the port**. `https://board.harbourline.lab:8443` gets the cookies of port 443. So do not run something doubtful on another port of an important host.

## Doors in the wall
Sometimes two origins have to work together. There are two honest doors:

- **CORS:** the server says in a header which origins may read its answers. This is the next lab.
- **postMessage:** a page and its frame send messages to each other. The receiver must check from whom the message comes:

```
addEventListener('message', (e) => {
  if (e.origin !== 'https://rates.harbourline.lab') return;
  ...
});
```

If this line is missing, every page can send commands. (Tidebrowser does not simulate `postMessage`.)

An old trick was **JSONP**: the other server packs its data into a script, because scripts may be embedded. Then this server can run anything inside your page. Do not use it any more.

## Walkthrough
1. Open the address, `DevTools`, `Console`, `location.origin`.
2. Open `https://board.harbourline.lab/`, and type the line from the task into the console.
3. The same with the other address.
4. `Network`, the request `today`.
5. `curl https://rates.harbourline.lab/today`
6. In the console of the board: `fetch('https://board.harbourline.lab:8443/api/tide')`
7. `cat ~/addresses.txt`, and compare with the table.
8. The same file, now with the rule for sites.
9. `Network`, the request `ship.svg`, or `View page source`.
10. The line from the task, in the console of the start page.
11. `https://nosy.example/`, the first button.
12. `Network`, the request `tide`, `Request headers`.
13. Open `https://board.harbourline.lab:8443/`, then `Network`, tab `Cookies`.

## Further reading
- [Same-origin policy, MDN](https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy)
- [RFC 6454, The Web Origin Concept](https://www.rfc-editor.org/rfc/rfc6454.html)
- [Same-site and same-origin, web.dev](https://web.dev/articles/same-site-same-origin)
