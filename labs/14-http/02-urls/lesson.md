# URLs, piece by piece

## What you'll learn
- The seven parts of a URL, and which of them the server receives
- **Percent encoding**: what `%20` and `%C3%A9` mean
- How a browser completes a short link
- Five tricks that make a foreign address look like yours

## The parts
**URL** means Uniform Resource Locator. It is the address of one thing on the web.

```
https://mary@shop.harbourline.lab:443/products/3?colour=blue&size=large#reviews
\___/   \__/ \___________________/ \_/\_________/ \____________________/ \_____/
scheme  user         host          port   path            query          fragment
```

| Part | What it says | Goes to the server? |
|---|---|---|
| Scheme | How to talk: `http` or `https` | no, it decides about the connection |
| User info | A name, and maybe a password | only as a header, browsers mostly drop it |
| Host | Which server | yes, in the header `Host` |
| Port | Which door of the server. Without a number: 80 for http, 443 for https | with the host, if it is unusual |
| Path | What you want there | yes |
| Query | Extra values, `name=value`, separated by `&` | yes |
| Fragment | A place inside the page | **never** |

The server receives only this:

```
GET /products/3?colour=blue&size=large HTTP/1.1
Host: shop.harbourline.lab
```

Upper and lower case: scheme and host do not care, the path and the query do. `/Cart` and `/cart` can be two different pages.

## Percent encoding
A URL may contain only some characters: letters, digits and `- . _ ~`, and the characters that have a job, such as `/ ? # & =`. Everything else is **encoded**. One byte becomes a percent sign and two hexadecimal digits.

| Character | Encoded | Why |
|---|---|---|
| space | `%20`, in a form also `+` | a space would end the address |
| `&` | `%26` | it would begin the next value |
| `=` | `%3D` | it would end the name |
| `?` | `%3F` | it would begin the query |
| `#` | `%23` | it would begin the fragment |
| `/` | `%2F` | it would begin a new part of the path |
| `%` | `%25` | it is the sign of the encoding itself |
| `+` | `%2B` | it would be read as a space |

The rule in one sentence: **a character that has a job must be encoded when it is only text.**

Letters outside English are first turned into bytes with UTF-8, and then each byte is encoded. The letter ü has the two bytes C3 BC, so it is written `%C3%BC`.

If you encode twice, `%20` becomes `%2520`, because the percent sign itself turns into `%25`. When you see `%25` followed by two digits, somebody encoded twice. Decode twice. Attackers do this on purpose, hoping that a filter decodes only once.

Let tools do the work:

```
curl -G --data-urlencode 'q=rope & hook' https://shop.harbourline.lab/search
```

`--data-urlencode` encodes the value, and `-G` puts it into the address. Always use single quotes in the shell: without them, the shell takes the `&` for itself.

Encoding is **not** encryption. Everybody can turn it back. The same is true for **Base64**, another way of writing bytes with letters, which you will meet in many headers.

## Relative links
Pages often contain short links. The browser completes them with the address of the page. For the page `https://a.example/shop/rope/20m.html`:

| Link in the page | Leads to | Rule |
|---|---|---|
| `30m.html` | `/shop/rope/30m.html` | the same folder |
| `../mug.html` | `/shop/mug.html` | one folder up |
| `/cart` | `/cart` | from the start of the site |
| `?page=2` | `/shop/rope/20m.html?page=2` | the same page, another query |
| `#top` | the same page | nothing is sent |
| `//b.example/x` | `https://b.example/x` | another host, the same scheme |

The browser also **cleans** the path. From `/a/../b` it makes `/b` before it sends anything, and `curl` does the same. If you test how a server treats dots, use `curl --path-as-is`. The danger behind it is called **path traversal**: a badly written server follows `../../` out of the folder of the website.

## Who owns this address?
Only the host decides where you land. Read it **from the right**: the last part is the ending, such as `.example`. The part before it was bought by somebody. That person owns everything to the left of it.

```
shop.harbourline.lab.parcel-check.example
\__________________/ \__________________/
   free invention         the owner
```

| Trick | Example | What it does |
|---|---|---|
| A name before the @ | `https://bank.example@evil.example/` | everything before @ is only a user name |
| A foreign ending | `https://bank.example.evil.example/` | the owner is evil.example |
| A number | `http://3405803876/` | an IP address written as one number |
| Letters that look the same | `https://bаnk.example/` with a Cyrillic а | in reality `xn--bnk-6cd.example` |
| A long path | `https://evil.example/bank.example/login` | the known name stands after the first slash |

Names with other letters are translated into **Punycode** for DNS. They begin with `xn--`. Browsers show the Punycode when the mix of letters is suspicious. If you see `xn--` where you expected an English name, stop.

A **secret in the query** is always a mistake. Addresses are written into logs, into the history, and into the `Referer` header of the next page.

## Walkthrough
1. Look at the coloured address in the lens. The last part begins with #.
2. Type the http address and read the line `Port`.
3. `cat links.txt`, then paste link 1 into the lens.
4. Tab `Encode`, `Percent (one value)`: type the text on the left.
5. Type `caf%C3%A9` on the right side of the same tab.
6. Decode the end of link 6, and decode the result again.
7. Tab `Follow a link`: enter the page and the link.
8. Paste link 2 and read the line `Host`.
9. Paste link 3 and read who owns it.
10. Paste link 4: the lens translates the number.
11. Paste link 5 and read the line `Host`.
12. `curl -G --data-urlencode 'q=crane & gate 7' https://echo.harbourline.lab/search`
13. `curl --path-as-is https://echo.harbourline.lab/echo/a/../b`

## Further reading
- [RFC 3986, URI: Generic Syntax](https://www.rfc-editor.org/rfc/rfc3986)
- [URL Standard, WHATWG](https://url.spec.whatwg.org/)
- [What is a URL?, MDN](https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_URL)
