# REST APIs and JSON

## What you'll learn
- What an API is, and why most sites have one
- How addresses and methods work together in REST
- How to read JSON, and how to cut out values with `jq`
- How lists are filtered and split into pages, and how errors look

## A door for programs
An **API** (application programming interface) is a door for programs. A page contains colours, menus and pictures, because people look at it. A program wants only the data.

The same sailing, twice:

| As a page | As an answer of the API |
|---|---|
| `GET /sailings/14` | `GET /api/v1/sailings/14` |
| 880 bytes of HTML | 180 bytes of JSON |
| changes when a designer changes the colours | stays the same for years |

Who uses an API? The app on your phone, the script inside a modern page, the systems of customers, and other parts of the same company. When you look at the Network panel of a modern site, most requests go to an API.

## Resources and methods
Most web APIs follow a style that is called **REST**. The idea: everything is a **resource**, a thing with an address. The method says what you want to do.

| Request | Meaning |
|---|---|
| `GET /sailings` | the list of all sailings |
| `GET /sailings/14` | this one sailing |
| `GET /sailings?from=GBLON` | the list, filtered |
| `POST /bookings` | make a new booking |
| `PATCH /bookings/7` | change a part of booking 7 |
| `DELETE /bookings/7` | delete it |

So addresses are nouns, not verbs. You write `DELETE /bookings/7` and not `GET /deleteBooking?id=7`. The next lab is about the methods that change something. Today you only read.

REST is a style and no law. You will also meet:

| Style | How you recognise it |
|---|---|
| REST | many addresses, all methods, JSON |
| GraphQL | one address (often `/graphql`), almost always `POST`, the question stands in the body |
| SOAP | older, XML, common in banks and authorities |
| gRPC | binary, between services inside a company |

The `v1` in the address is the **version**. Programs of customers depend on the exact form of the answers. If you have to change it, you add `v2` and keep `v1` for some time. Forgotten old versions are a favourite of attackers, because nobody repairs them any more.

## JSON
**JSON** (JavaScript Object Notation) is a way to write data as text. It has two containers and four simple values:

| Type | Example | Remark |
|---|---|---|
| object | `{"id": 14, "ship": "Curlew"}` | names with values |
| array | `[1, 2, 3]` | a list, the order counts |
| string | `"Lisbon"` | always double quotes |
| number | `14100`, `0.38` | no quotes |
| boolean | `true`, `false` | |
| null | `null` | no value |

Typical mistakes: single quotes, a comma behind the last entry, comments. All three are not allowed. `"800"` and `800` are different things: a text and a number. Dates have no type of their own. They are texts, usually like `2026-11-18T09:40:00Z`. The `Z` means the time UTC.

JSON is only data. It can contain others inside itself: a list of objects, which contain lists again.

## Cutting out values with jq
You know `jq` from the module about text and data. The most useful patterns for APIs:

```
curl -s URL | jq .                                     nicely printed
curl -s URL | jq .total                                one field
curl -s URL | jq '.data | length'                      how many entries
curl -s URL | jq '.data[0]'                            the first entry
curl -s URL | jq -r '.data[].ship'                     one field of each entry
curl -s URL | jq -r '.data[] | select(.free_kg > 9000) | .id'     only some
```

- `.data[]` opens the list and hands on one entry after the other.
- `|` inside of the quotes passes the result to the next step.
- `-r` prints texts without quotes. You need it when another program reads them.

Put the address into quotes as soon as it contains `?` or `&`. For the shell, `&` means "do this in the background".

## Lists, pages, filters
Nobody wants a million entries in one answer. So long lists come in pages:

```
{
  "data": [ ... ],
  "total": 24,
  "limit": 10,
  "offset": 0,
  "next": "/api/v1/sailings?limit=10&offset=10"
}
```

`limit` says how many entries you get at most, `offset` how many are left out at the beginning. `next` is the address of the next page, and `null` on the last one. Other APIs use `page=2`, or the header `Link`. The names differ, the idea is the same.

Filters stand behind the question mark. This API knows `from`, `to` and `status` for sailings.

## Errors
A good API uses the right status and explains the problem. RFC 9457 describes a common form for it, with a content type of its own:

```
HTTP/2 404
content-type: application/problem+json

{ "type": "about:blank", "title": "Not Found", "status": 404, "detail": "There is no sailing 99" }
```

| Status | Meaning in an API |
|---|---|
| 400 | your request is wrong, for example a word where a number is expected |
| 401 | I do not know who you are. Send a key |
| 403 | I know you, but you may not do this |
| 404 | this thing does not exist |
| 405 | this address does not know this method. The header `Allow` names the right ones |
| 422 | I understand it, but a value makes no sense |
| 429 | too many requests, wait a moment |
| 5.. | the fault is on the side of the server |

Some APIs answer everything with 200 and write the error into the body. So never look only at the status of an API that you do not know.

## How to explore an unknown API
1. Ask for its root, here `/api/v1`. Some APIs list everything there.
2. Look for a description that programs can read: `openapi.json` or `swagger.json`. It names all addresses and fields.
3. Open the site in the browser, and read the Network panel. Its own pages use the API.
4. Ask with small, harmless requests: `GET` first. Read the errors, they explain a lot.

Do this only with systems that belong to you, or if you have written permission.

## Walkthrough
1. `curl -s https://moorings.harbourline.lab/api/v1`
2. `curl -I`, line `content-type`.
3. Field `total`.
4. `jq '.data | length'`
5. The address of the third page has `offset=20`.
6. The number of the sailing belongs to the end of the path.
7. Read the value, or let `jq` say it: `jq '.free_kg | type'`.
8. `?from=GBLON`, with quotes around the address. Then `total`.
9. `select(.name == "Lisbon")`
10. `curl -i .../sailings/99`
11. `curl -i '.../sailings?limit=ten'`
12. The header stands in the answer with status 405.
13. One request with `limit=100`, then `select`, then `> ~/space.txt`.

## Further reading
- [RFC 8259: JSON](https://www.rfc-editor.org/rfc/rfc8259)
- [RFC 9457: Problem Details for HTTP APIs](https://www.rfc-editor.org/rfc/rfc9457)
- [jq manual](https://jqlang.org/manual/)
- [OWASP API Security Top 10](https://owasp.org/API-Security/editions/2023/en/0x11-t10/)
