# CORS: doors in the wall

## What you'll learn
- How a server allows a page of another origin to read its answers
- What a preflight is, and when the browser sends one
- What changes when cookies come along
- Which settings are dangerous, and how to find them

## The idea
The same-origin policy says: a script reads only from its own origin. But a modern page often gets its data from another host, such as `rates.harbourline.lab`. So there is an official door: **CORS**, *cross-origin resource sharing*. It is part of the Fetch standard.

The rule in one sentence: **the server that owns the data says in a header who may read it, and the browser obeys.**

```
GET /today HTTP/2
Host: rates.harbourline.lab
Origin: https://office.harbourline.lab

HTTP/2 200
Access-Control-Allow-Origin: https://office.harbourline.lab
Vary: origin
```

The browser writes `Origin` by itself. No script can change it. If the header of the answer fits to it, the script gets the data. If not, you see the error in the console.

CORS does not make anything safer. It makes a hole into the wall, on purpose. So make it as small as possible.

## Simple requests
Some requests could always be sent by every page, with a form or a picture. The browser sends them **at once**, and checks only the answer. They are called simple:

| Part | Simple |
|---|---|
| Method | `GET`, `HEAD`, `POST` |
| Headers added by the script | Only a few harmless ones, such as `Accept` |
| `Content-Type` | `application/x-www-form-urlencoded`, `multipart/form-data`, `text/plain` |

The value of `Access-Control-Allow-Origin` is one of these:

| Value | Means |
|---|---|
| `https://office.harbourline.lab` | Exactly this origin. Only **one** is allowed here |
| `*` | Everybody. Good for data that is public anyway |
| (no header) | Nobody |

If you want to allow three origins, the server compares `Origin` with its list, and answers with the one that fits. Then the answer is not the same for everybody, and a cache must know this: `Vary: origin`.

## The preflight
A `PUT`, a `DELETE`, or a body with `application/json` is something that no old form could do. Servers from that time were never ready for it. So the browser asks first. This question is the **preflight**:

```
OPTIONS /prices/leith HTTP/2
Origin: https://office.harbourline.lab
Access-Control-Request-Method: PUT
Access-Control-Request-Headers: content-type

HTTP/2 200
Access-Control-Allow-Origin: https://office.harbourline.lab
Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS
Access-Control-Allow-Headers: accept, content-type
Access-Control-Max-Age: 600
```

If the answer fits, the real request follows. If not, it is **never sent**. The browser remembers a yes for the time in `Max-Age`, here ten minutes. Without this header, it is five seconds.

A preflight carries no cookies. A server that asks for a sign-in at every `OPTIONS` breaks it. This is a common reason for confusing errors.

## With cookies
By default, `fetch` sends no cookies to another origin. The script has to ask for it with `credentials: 'include'`. Then the server must agree twice:

```
Access-Control-Allow-Origin: https://office.harbourline.lab
Access-Control-Allow-Credentials: true
```

The star `*` is forbidden in this case. And the cookie must be allowed to travel: `SameSite` decides, as you know.

## Headers of the answer
Even with a permission, the script sees only a few headers of the answer, such as `Content-Type`. For all others, the server needs:

```
Access-Control-Expose-Headers: X-Total-Count
```

## The settings of Rates
The service uses the names of `django-cors-headers`, a well-known package:

| Setting | Header |
|---|---|
| `CORS_ALLOWED_ORIGINS` | A list of origins for `Access-Control-Allow-Origin` |
| `CORS_ALLOWED_ORIGIN_REGEXES` | The same, with patterns |
| `CORS_ALLOW_ALL_ORIGINS` | Everybody |
| `CORS_ALLOW_CREDENTIALS` | `Access-Control-Allow-Credentials: true` |
| `CORS_ALLOW_METHODS`, `CORS_ALLOW_HEADERS` | For the preflight |
| `CORS_EXPOSE_HEADERS` | `Access-Control-Expose-Headers` |
| `CORS_PREFLIGHT_MAX_AGE` | `Access-Control-Max-Age` |

A list looks like this: `["https://office.harbourline.lab", "https://partner.example"]`. After a change: `sudo systemctl restart rates`. An origin has no slash at the end and no path.

You test without a browser with one header:

```
curl -i -H 'Origin: https://partner.example' https://rates.harbourline.lab/today
```

## The mistakes
| Mistake | What happens |
|---|---|
| **Everybody, with credentials.** The server repeats each `Origin` | Every page on the web reads private data in the name of the visitor |
| A pattern that is too loose | A stranger registers a name that fits |
| `null` is allowed | Any page can produce the origin `null`, with a frame that has the attribute `sandbox` |
| `http://` origins are allowed | Somebody in the same Wi-Fi changes the page, and reads along |
| CORS instead of a sign-in | curl does not care |

The first one happens often, because it makes the error go away. Browsers forbid `*` with cookies, so the packages repeat the origin instead. `CORS_ALLOW_ALL_ORIGINS = True` together with `CORS_ALLOW_CREDENTIALS = True` does exactly this.

And the patterns. Compare what they let in:

| Pattern | Lets in, by mistake |
|---|---|
| `https://.*harbourline.lab` | `https://evilharbourline.lab` |
| `^https://.*\.harbourline\.lab` | `https://x.harbourline.lab.nosy.example`, because the end is open |
| `^https://\w+\.harbourline\.lab$` | Nothing. `^` and `$` hold both ends, and `\.` is a real dot |

A list of full names is better than any pattern.

## Walkthrough
1. Office page, first button, then `DevTools`, `Console`.
2. `CORS_ALLOWED_ORIGINS = ["https://office.harbourline.lab"]`, restart, the button again.
3. Add `"https://partner.example"` to the list, restart, then the curl command from above.
4. Sign in at `https://rates.harbourline.lab/login`. Office page, second button, `Console`.
5. `CORS_ALLOW_CREDENTIALS = True`, restart, the button again.
6. Third button. `Network`, first line.
7. `CORS_ALLOW_METHODS = ["GET", "POST", "PUT", "OPTIONS"]` and `CORS_ALLOW_HEADERS = ["accept", "content-type"]`, restart, the button again.
8. `CORS_EXPOSE_HEADERS = ["X-Total-Count"]`, restart, the last button.
9. `CORS_ALLOW_ALL_ORIGINS = True`, restart. `https://nosy.example/`, second button.
10. `CORS_ALLOW_ALL_ORIGINS = False`, restart, the button again.
11. `CORS_ALLOWED_ORIGIN_REGEXES = [r"^https://\w+\.harbourline\.lab$"]`, restart.
12. `grep nosy /var/log/rates/app.log`

## Further reading
- [Cross-Origin Resource Sharing, MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)
- [The CORS protocol, in the Fetch standard](https://fetch.spec.whatwg.org/#http-cors-protocol)
- [django-cors-headers](https://github.com/adamchainz/django-cors-headers)
