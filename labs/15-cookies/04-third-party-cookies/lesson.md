# Third-party cookies and tracking

## What you'll learn
- What first-party and third-party mean
- How a company follows a browser through many sites
- What happens when you block third-party cookies, and what breaks
- What a partitioned cookie is
- How tracking works without cookies

## First party and third party
Open one page of a newspaper, and your browser talks to many servers. The text comes from the newspaper. The advertisement, a font, a counter and a chat window may come from other companies.

**The address bar decides:**

| Word | Means | In the newspaper |
|---|---|---|
| **First party** | The site in the address bar | `harbour-times.example` |
| **Third party** | Every other site that delivers a part of the page | `pixel.adwave.example` |

The cookie itself is neither. The same cookie of Adwave is third-party inside the newspaper, and first-party if you open the page of Adwave directly.

A cookie travels with the requests inside foreign pages only if it has `SameSite=None; Secure`. You know this from the last lab. For a tracker, this is the whole point.

## How the tracking works
1. You open the newspaper. Its page contains a picture from Adwave.
2. The browser fetches the picture. Adwave answers with `Set-Cookie: aw_uid=u-51c0...`: your number.
3. You open a cooking page. It has a picture from Adwave, too.
4. The browser fetches it, and adds `Cookie: aw_uid=u-51c0...`.
5. Adwave writes into the file of this number: likes fish pie.

Nobody has read a foreign cookie. The three sites do not talk to each other. Adwave is present on all of them, and gets its own number back each time.

How does Adwave know which page you read? The browser sends the header `Referer`, but by default only with the name of the site. So the site helps: the address of the picture says it, `ad.svg?site=...&page=/fish-pie`. Such a picture is often only one point large and invisible. It is called a **tracking pixel**. On most real pages, a script does the same work and collects more.

The number has no name yet. But if you sign in at one of the sites, or order something, the number and the name can be put together. Then the whole old history belongs to a person.

## Blocking third-party cookies
All browsers have a switch, but they start differently (state: 2026):

| Browser | Without any setting |
|---|---|
| Safari | Blocks third-party cookies, since 2020 |
| Firefox | Gives every site its own jar, since 2022 |
| Chrome, Edge | Chrome allows them. You can block them in the settings, and they are blocked in a private window. Edge blocks known trackers |

Google wanted to switch them off in Chrome, moved the date several times, and gave the plan up in 2025.

In Tidebrowser, the switch is in the menu: `Block third-party cookies`. In the DevTools you then see two effects in the tab `Cookies` of a request: a new cookie is **refused**, and an old one is **held back**.

If you block them, some useful things break as well: a chat window, a video player that knows your settings, or a sign-in that is shared by several sites.

## Partitioned: one jar per site
There is a middle way. With the attribute `Partitioned`, the cookie gets a second label: the site around it.

```
Set-Cookie: chat_name=Lily; Path=/; Secure; HttpOnly; SameSite=None; Partitioned
```

| The chat window stands in | The browser uses the jar |
|---|---|
| `sea-kitchen.example` | `chat-dock.example` inside `sea-kitchen.example` |
| `tide-table.example` | `chat-dock.example` inside `tide-table.example` |

The chat works on both sites. But it gets two different cookies, so it cannot see that you are the same person. The DevTools show the label in the column `Partition Key`. The technique is also called **CHIPS**, cookies having independent partitioned state. It needs `Secure`.

## Tracking without cookies
No cookie does not mean no trace.

| Way | How it works | What helps |
|---|---|---|
| IP address | It comes with every request | VPN, or blocking the request |
| **Fingerprint** | Browser, screen size, fonts, language, time zone: together almost unique | Browsers that show the same values for everybody |
| **Marked links** | The click goes through the tracker, and your number hangs on the address: `?awclid=u-51c0` | Browsers and extensions that cut off such fields |
| Signing in | The same email address in ten shops | A different address for each shop |

The marked link is clever. For a moment, the address bar shows the tracker itself. So it is first-party, and may read its own cookie. Then it sends you on. The next site stores the number in a first-party cookie. No block for third-party cookies stops this.

An extension that blocks advertisements goes further than a cookie switch: the request is not sent at all.

## The law, in short
In the EU, the ePrivacy Directive asks for **consent** before something is stored on your device, unless it is strictly necessary for what you asked for. In the UK, the same rule stands in the PECR. That is why you see so many cookie windows. A box that is already ticked does not count as a yes. The European Court of Justice decided this in 2019, in the case Planet49. The authorities for data protection also ask that saying no is as easy as saying yes.

The cookie for your shopping cart or your sign-in needs no consent. The words cover not only cookies, but everything that is stored on the device, also the storage from the lab "Web storage".

This is an overview, not legal advice. More about it is in the module "Compliance and standards".

## Walkthrough
1. Open the article. `DevTools`, `Network`.
2. Click `ad.svg`, tab `Cookies`.
3. Read the end of the line `Set-Cookie`.
4. Click the first request `storm`, tab `Cookies`.
5. Open the two other sites, then `https://pixel.adwave.example/me`.
6. Click `ad.svg` on the cooking page, tab `Payload`.
7. Menu: `Block third-party cookies`, then `Clear all cookies and site data`. Open the newspaper.
8. Open `https://pixel.adwave.example/me`. Read the last sentence.
9. `https://harbour-times.example/help`. Type your name into the chat.
10. `https://sea-kitchen.example/help`
11. `https://tide-table.example/help`
12. `Storage`, `Cookies`, column `Partition Key`.
13. `https://harbour-times.example/`, click the advertisement.

## Further reading
- [Third-party cookies, MDN](https://developer.mozilla.org/en-US/docs/Web/Privacy/Guides/Third-party_cookies)
- [Cookies having independent partitioned state, MDN](https://developer.mozilla.org/en-US/docs/Web/Privacy/Guides/Privacy_sandbox/Partitioned_cookies)
- [Google keeps third-party cookies in Chrome, April 2025](https://privacysandbox.google.com/blog/privacy-sandbox-next-steps)
- [Judgment C-673/17, Planet49](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62017CJ0673)
