# Methods, the verbs of the web

## What you'll learn
- What each method means, and which one to choose
- The two promises **safe** and **idempotent**, and who relies on them
- How to read, create, change and delete data with curl
- Why a link that deletes something will be clicked by a robot one day

## One address, many verbs
The first word of a request is the **method**. The address says *which thing*, the method says *what to do with it*.

```
GET    /v2/shipments           give me the list
POST   /v2/shipments           add a new one to the list
GET    /v2/shipments/HL-4403   give me this one
PATCH  /v2/shipments/HL-4403   change a part of it
DELETE /v2/shipments/HL-4403   remove it
```

An **API** (application programming interface) is a website for programs. It answers with data instead of pages, mostly in the format **JSON**. An API that uses addresses and methods in this way is often called a REST API.

| Method | Meaning | Body in the request | Safe | Idempotent |
|---|---|---|---|---|
| `GET` | Give me this | no | yes | yes |
| `HEAD` | The same as GET, but only the headers | no | yes | yes |
| `OPTIONS` | What is allowed here? | rarely | yes | yes |
| `POST` | Here is something, process it | yes | no | **no** |
| `PUT` | Store this at exactly this address | yes | no | yes |
| `PATCH` | Change a part | yes | no | not guaranteed |
| `DELETE` | Remove it | rarely | no | yes |

There are two more. `CONNECT` opens a tunnel through a proxy, and `TRACE` sends your request back to you. TRACE is switched off on most servers, because old attacks used it.

Methods are written in capital letters. `get` is not `GET`.

## Two promises
**Safe** means: the method only reads. Nobody can be blamed for sending it. That is why a search engine may follow every link, why a browser may load a page before you click it, and why a chat program fetches a preview of an address. They all send `GET` and trust the promise.

**Idempotent** means: once or ten times, the effect is the same. It is about the effect, not about the answer. The first `DELETE` answers 204, the second one 404, and in both cases the thing is gone. If a connection breaks, a program may simply repeat an idempotent request.

The server has to keep these promises. HTTP cannot force it. A program can delete things in the middle of the night with `GET`, if somebody wrote it like that.

## Reading: GET, HEAD, OPTIONS
```
curl https://api.harbourline.lab/v2/shipments          GET, the body
curl -i https://api.harbourline.lab/v2/shipments       GET, headers and body
curl -I https://api.harbourline.lab/v2/shipments       HEAD, only headers
curl -i -X OPTIONS https://api.harbourline.lab/v2/shipments/HL-4403
```

`HEAD` is good to ask for the size or the date of a large file without loading it. The headers are the same as for GET.

`OPTIONS` gives a header `Allow`, for example `Allow: GET, HEAD, PUT, DELETE, OPTIONS, PATCH`. If you use a method that is not on this list, you get **405 Method Not Allowed**. If the server does not know the method at all, it says **501 Not Implemented**.

A tester asks this question often. A method that nobody thought of is sometimes less protected than the others. Do not trust the list alone: the server may forget to name a method that works.

## Creating: POST
`POST` sends a body to a collection. The server decides about the number of the new thing. It answers **201 Created**, and the header `Location` says where the new thing lives.

```
curl -i --json '{"from": "Leith", "to": "Hull", "kg": 40}' https://api.harbourline.lab/v2/shipments
```

`--json` does four things: it sends the text as the body, it switches to POST, and it writes `Content-Type: application/json` and `Accept: application/json`. It exists since curl 7.82. For older versions write:

```
curl -i -X POST -H 'Content-Type: application/json' -d '{"from": "Leith"}' https://...
```

Use single quotes around the JSON, because JSON itself needs double quotes.

**POST twice, and you have two.** What if the line breaks, and you do not know if the first one arrived? Many payment APIs solve this with an **idempotency key**: the client invents a random text and sends it in a header, `Idempotency-Key: 7c1e-41`. If the same key comes again, the server does not work again. It repeats the first answer. This header is used widely, but it is not part of the HTTP standard, so read the manual of the API.

## Changing: PUT and PATCH
- `PATCH` sends **only the changes**: `{"status": "at sea"}`. Everything else stays.
- `PUT` sends **the complete new version**. Fields that are missing are gone. A careful server refuses an incomplete one with **422 Unprocessable Content**.

`PUT` can also create something at an address that **you** choose. Then the answer is 201 instead of 200.

```
curl -X PATCH --json '{"status": "at sea"}' https://api.harbourline.lab/v2/shipments/HL-4403
curl -X PUT --json '{"from": "Bergen", "to": "Leith", "kg": 75}' https://api.harbourline.lab/v2/shipments/HL-4500
```

What happens if two people change the same thing? The second one overwrites the first. You can prevent it: the server gives every version a name, the `ETag`. Send it back as `If-Match: "..."`. If the thing has changed since then, the server answers **412 Precondition Failed**.

## Deleting: DELETE
```
curl -i -X DELETE https://api.harbourline.lab/v2/shipments/HL-4410
```

**204 No Content** means: done, and there is nothing to say. A second DELETE gives 404, and that is fine. Sometimes a rule forbids it. A shipment that is at sea cannot be deleted, so the API answers **409 Conflict**.

## Links that do harm
HTML knows only two methods: a link always sends `GET`, and a form sends `GET` or `POST`. All the others need a script or a program.

Our old list has links like this:

```
<a href="/old/delete?id=HL-4401">delete</a>
```

It works, and it is a bug. Everything that follows links will delete: a search robot, a program that loads pages in advance, a virus scanner that checks links in e-mails. An attacker needs even less. A picture with this address on any other page is enough, and the browser of a signed-in employee does the rest. This attack is called **cross-site request forgery** (CSRF). You will meet it again in the module about the OWASP Top 10.

The repair: change things only with POST, PUT, PATCH or DELETE, and check where the request comes from. A `robots.txt` that forbids the address is not a repair. It is only a polite request.

## Walkthrough
1. `curl -s https://api.harbourline.lab/v2/shipments` and count the numbers, or add `| grep -c '"id"'`.
2. The same with `-I`, and read the headers.
3. `curl -i -X OPTIONS https://api.harbourline.lab/v2/shipments/HL-4403`
4. `curl -i -X DELETE https://api.harbourline.lab/v2/shipments`
5. `curl -i --json '{"from": "Leith", "to": "Hull", "kg": 40}' https://api.harbourline.lab/v2/shipments`
6. Arrow up, Enter. Read the `id`.
7. The same with `-H 'Idempotency-Key: my-1'`, twice.
8. `curl -X PATCH --json '{"status": "at sea"}' .../HL-4403`
9. The same body with `-X PUT` to `.../HL-4404`.
10. A complete body with `-X PUT` to `.../HL-4500`.
11. `curl -i -X DELETE .../HL-4410`
12. Once more.
13. `cat ~/old-list.log`. Look for the line with `delete`.
14. Click in the browser, and look at the column `Method` in the DevTools.

## Further reading
- [Methods, in RFC 9110, HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110#name-methods)
- [RFC 5789, PATCH](https://www.rfc-editor.org/rfc/rfc5789)
- [Request methods, MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods)
