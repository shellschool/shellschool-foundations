# Writing to an API with curl

## What you'll learn
- How a program proves who it is, and how to handle its key with care
- What `POST`, `PUT`, `PATCH` and `DELETE` do with a record
- What each error wants from you: change something, wait, or give up
- Why repeating a request can be dangerous, and how an `Idempotency-Key` helps

## A key for a program
People sign in with a name and a password. A program gets an **API key**: a long random text that belongs to an account. The usual way to send it is this header:

```
Authorization: Bearer mk_timber_7f3a19
```

*Bearer* means: whoever carries it may come in. Nobody asks for more. So a key is as valuable as a password, and it usually has no second factor.

- Each program gets a key of its own. Then you can switch off one without stopping all others.
- A key gets a **scope**: what may it do? The first key of Baltic Timber may only read.
- A key does not belong into an address (`?key=...`), because addresses stand in every log.
- It does not belong into a program or into Git either. More about that in the lab about configuration.

On your own computer there are two more places where it can leak: the history of the shell, and the list of processes, where other users can read your complete command line. `curl` can read headers from a file:

```
echo 'Authorization: Bearer mk_timber_7f3a19' > ~/key
chmod 600 ~/key
curl -H @key https://moorings.harbourline.lab/api/v1/bookings
```

(The line with `echo` stands in the history, too. An editor leaves no trace there.)

## Sending JSON
With `-d`, `curl` sends a body, and the method becomes `POST` by itself. But it says that the body is a web form. For JSON you have to say so:

```
curl -H @key -H 'Content-Type: application/json' -d '{"sailing_id": 3}' URL
curl -H @key --json '{"sailing_id": 3}' URL                     the short way
curl -H @key --json @booking.json URL                           the body from a file
```

`--json` sets the content type and `Accept`, and sends the body. It exists since curl 7.82. Use single quotes around the JSON, because it is full of double quotes. `-i` shows the headers of the answer, and today you need them.

## Four ways to change something
| Method | Meaning | Status when it worked | Twice the same? |
|---|---|---|---|
| `POST /bookings` | make a new one. The server chooses the number | 201 Created, with `Location` | makes **two** |
| `PUT /bookings/7` | replace number 7 completely | 200 or 204 | the same result |
| `PATCH /bookings/7` | change only the fields that I send | 200 or 204 | usually the same result |
| `DELETE /bookings/7` | delete it | 204 No Content | it stays deleted |

The trap is `PUT`. It means: *this is the new version*. Fields that are missing in it are gone. Many records have lost a field this way, because a program knew only the old fields and sent back what it knew.

`GET` must never change anything. Browsers, search engines and caches call such addresses whenever they like.

## Doing it twice
A method is **idempotent** if doing it twice has the same effect as doing it once. `GET`, `PUT` and `DELETE` are idempotent. `POST` is not.

Why this matters: networks fail in the worst moment. The program sent an order, and no answer came. Was the order lost, or only the answer? Both look the same. If it sends the order again, there may be two.

The solution is an **Idempotency-Key**. The program thinks of a random text for each order, and sends it with the request:

```
curl -H @key -H 'Idempotency-Key: 5d1c-0007' --json '{...}' URL
```

If the same key comes again, the server does not book a second time. It repeats its first answer. This API then adds the header `Idempotent-Replayed: true`. Payment companies work like this. The header has no finished standard yet, but many APIs use this name.

## What the error wants from you
| Status | Meaning | What a program should do |
|---|---|---|
| 400, 415, 422 | the request is wrong: no JSON, wrong type, a value makes no sense | do not repeat it. Repair the program |
| 401 | no key, or an unknown one | get a new key |
| 403 | the key is right, but it may not do this | ask for the right, or stop |
| 404 | it does not exist, **or it is not yours** | stop |
| 409 Conflict | it does not fit the present state, for example the ship is full | tell the user |
| 429 Too Many Requests | you are too fast | wait as long as `Retry-After` says |
| 500, 502, 503, 504 | the server has a problem | wait, try again, and wait longer each time |

A limit for the number of requests is called **rate limiting**. It keeps one careless program from slowing down all others, and it makes guessing keys and passwords expensive.

"Wait longer each time" (1 second, 2, 4, 8...) is called **exponential backoff**. Without it, a thousand programs that try again every second keep a sick server from getting well.

## Whose booking is it?
The bookings are numbered: 1, 2, 3. So anyone can ask for number 3. The server has to check two questions at every request: is the key valid, **and** does this booking belong to it? If the second question is forgotten, every customer can read all others. This mistake is number 1 in the list of OWASP for APIs (*broken object level authorization*). It is easy to test: use two accounts, and ask with one for the things of the other. Only with permission, of course.

## Walkthrough
1. `curl -H 'Authorization: Bearer mk_timber_7f3a19' .../bookings`. Read `total`.
2. Write the file `~/key`, `chmod 600`, then `curl -H @key`.
3. `-X POST` with the read key.
4. Take the other key. Use `-d` alone, without a content type.
5. The same with `--json`, and `-i`.
6. Read the headers of this answer.
7. The number 800 in double quotes.
8. `curl -X PATCH --json '{"weight_kg": 900}' .../bookings/7`
9. `curl -X PUT --json '{...}' .../bookings/2`. Read the answer.
10. `PATCH` with only the note.
11. The same `POST` twice, with `-H 'Idempotency-Key: ...'`.
12. `curl -i -X DELETE .../bookings/7`. If there are more bookings with oak, delete them, too.
13. Ask for `/bookings/3`.
14. A loop with six requests, or press the arrow key six times.

## Further reading
- [RFC 9110, section 9: Methods](https://www.rfc-editor.org/rfc/rfc9110#section-9)
- [RFC 5789: PATCH](https://www.rfc-editor.org/rfc/rfc5789)
- [curl: --json](https://curl.se/docs/manpage.html#--json)
- [OWASP: Broken object level authorization](https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/)
