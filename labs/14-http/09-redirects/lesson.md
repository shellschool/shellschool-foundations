# Redirects: please go over there

## What you'll learn
- How a redirect works, and how to follow one step by step
- The difference between 301, 302, 303, 307 and 308
- Why some redirects run in circles
- What an **open redirect** is, and how to close it

## How a redirect works
The server does not send the page. It sends a status that begins with 3, and an address:

```
GET /today HTTP/1.1                   HTTP/1.1 302 Found
Host: track.harbourline.lab           Location: /timetable/2026-11-18
```

The browser immediately sends a second request to the new address. You see only the last page. `Location` can be a complete address, or a path on the same server. `../v3/HL-4402` is also allowed, and is counted from the current address.

If the first address had a fragment, such as `#prices`, the browser takes it along.

## Following with curl
Without an option, curl shows you the redirect and stops. That is good for looking around.

```
curl -I https://track.harbourline.lab/today        only the first answer
curl -L https://...                                follow to the end
curl -IL https://...                               the headers of every step
curl -sL -o /dev/null -w '%{num_redirects} %{url_effective}\n' https://...
```

The last line prints how many steps there were, and where the journey ended. curl gives up after 50 steps, a browser after about 20.

Every step costs a full round trip. Three steps on a slow mobile line are more than half a second, before anything appears. If you find a chain, let the first address lead directly to the last one.

## Five codes for one job

| Code | How long? | What happens to a POST? |
|---|---|---|
| **301** Moved Permanently | For ever | Usually becomes a GET, the body is lost |
| **308** Permanent Redirect | For ever | Stays a POST, with its body |
| **302** Found | This time | Usually becomes a GET |
| **307** Temporary Redirect | This time | Stays a POST, with its body |
| **303** See Other | This time | Always becomes a GET, on purpose |

Why are there five? 301 and 302 were meant to keep the method. The first browsers changed POST to GET anyway, and the whole web got used to it. So 307 and 308 were added, with a strict rule.

**For ever** is meant seriously. Browsers may store a 301 or a 308, and next time they go directly to the new address, without asking. If you make a mistake, you cannot call these browsers back. Try with 302 first.

## A form that you can reload
What happens if you press F5 after an order? If the page is the answer to a POST, the browser has to send the order again. It asks you first, and many people click yes.

The good way is **Post/Redirect/Get**:

```
POST /damage-ask        ->  303 See Other, Location: /damage-thanks
GET  /damage-thanks     ->  200 OK, "Thank you"
```

Now the page in the browser is the answer to a GET. You can reload it as often as you like.

## Going in circles
`/closed` says "go to `/welcome-back`", and `/welcome-back` says "go to `/closed`". The browser stops with an error such as "too many redirects".

Usual causes:

| Cause | What happens |
|---|---|
| A missing cookie | The page needs it, sends you to the sign-in, and that sends you back |
| Two servers disagree about https | The proxy speaks http with the application. The application wants https, and redirects for ever |
| With and without `www` | One rule adds it, another one takes it away |

Look at the steps with `curl -IL`, and ask: what would the server have to see, so that it does not send me away?

Not every redirect is a status. A page can contain `<meta http-equiv="refresh" content="1; url=/new">`, or a script that changes the address. curl does not follow those.

## Open redirects
Many sites have an address that sends you on: `/go?to=/timetable`. It is used for counting clicks, or for coming back after the sign-in. The danger is a target that nobody checks:

```
https://track.harbourline.lab/go?to=https://prizes.example/
```

This link begins with a name that customers know. It ends at a stranger. Criminals put such links into e-mails, because people and mail filters look at the beginning. If a sign-in uses the redirect, secrets in the address can travel along.

**What does not help:** to forbid `https://`. There are too many other ways to write a target:

| Target | Leads to |
|---|---|
| `//prizes.example/` | The same, with the scheme of the current page |
| `/\prizes.example/` | The same, because browsers read `\` as `/` |
| `https%3A%2F%2Fprizes.example` | The same, only encoded |

**What helps:** allow only what you know. A path on our own site begins with exactly **one** slash, and then a letter. In nginx:

```
location = /go {
    if ($arg_to !~* "^(/|%2F)\w") {
        return 400;
    }
    proxy_pass http://127.0.0.1:4000;
}
```

`$arg_to` is the value of `to` from the address, still encoded, so `%2F` can stand for the slash. `!~*` means "does not fit this pattern, upper or lower case". `\w` is a letter, a digit or `_`. Even better is a list of targets, with only a number in the address: `/go?id=7`.

After the change: `sudo nginx -t`, then `sudo systemctl reload nginx`.

## Walkthrough
1. `curl -I https://track.harbourline.lab/2019/HL-4402`
2. The same with `-IL`, and count the lines with `location`.
3. Look at the last `location`, or use `-w '%{url_effective}'`.
4. `curl -I https://track.harbourline.lab/today`
5. Open `/closed` in Tidebrowser.
6. `curl -sL https://track.harbourline.lab/closed; echo $?`
7. `curl -L -b member=1 https://track.harbourline.lab/closed`
8. `curl -vL -d text=wet https://track.harbourline.lab/damage-old`
9. `curl -iL -d text=wet https://track.harbourline.lab/damage-moved`
10. Use the form at `/damage`, then the button for reloading.
11. `curl -IL https://track.harbourline.lab/s/tide`
12. Type the link into the address bar.
13. Add the `if`, reload nginx, and test with `curl -I`.
14. Number 11 once more.

## Further reading
- [Redirections in HTTP, MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Redirections)
- [Redirection 3xx, in RFC 9110](https://www.rfc-editor.org/rfc/rfc9110#name-redirection-3xx)
- [Unvalidated Redirects and Forwards, OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html)
