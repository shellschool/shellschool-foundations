# Big files: pieces and compression

## What you'll learn
- How to load only a part of a file, and how to continue a broken download
- How to prove that a file is complete
- The difference between `Content-Encoding` and `Transfer-Encoding`
- Why some answers have no `Content-Length`

## Ask before you load
`HEAD` gives you the size and the date, and costs almost nothing:

```
curl -I https://depot.harbourline.lab/film.bin

content-length: 24014
last-modified: Sat, 02 May 2026 09:14:06 GMT
accept-ranges: bytes
```

`Accept-Ranges: bytes` means: you may ask for parts.

## Only a part
The header `Range` says which bytes you want. The first byte has the number 0, and the last one is included.

| Range | curl | Bytes |
|---|---|---|
| `bytes=0-11` | `-r 0-11` | The first 12 |
| `bytes=10000-` | `-r 10000-` | From number 10000 to the end |
| `bytes=-14` | `-r -14` | The last 14 |

The answer is **206 Partial Content**, with a header that says what you got and how large the whole thing is:

```
Content-Range: bytes 0-11/24014
```

If the part does not exist, the answer is **416 Range Not Satisfiable**. A server that does not know ranges ignores the header and sends the whole file with 200. So look at the status before you put pieces together.

Who needs this? A film player that jumps to the middle, a program that loads a large file over four connections at once, and you, when the line has dropped.

A tester uses it as well. The first bytes of a large file show what it is, and the last bytes of a log are the newest ones.

## Continue a download
```
curl -O https://depot.harbourline.lab/film.bin              breaks off after 10000 bytes
curl -C - -O https://depot.harbourline.lab/film.bin         continues
```

`-C -` means: look at the file on my disk, and ask for the rest. curl then sends `Range: bytes=10000-` and appends what comes.

One danger is left. What if the file on the server was changed in between? Then your copy is half old and half new. Browsers avoid this with `If-Range` and the ETag: if the version is not the same any more, the server sends everything from the start.

## Is it complete?
A **checksum** is a short fingerprint of a file. If one single bit changes, the whole fingerprint is different. Many download pages offer one in a second file:

```
curl -O https://depot.harbourline.lab/film.bin.sha256
sha256sum -c film.bin.sha256
film.bin: OK
```

This finds damage from the way. It does **not** stop an attacker who sits on the server: he changes the checksum, too. Against him you need a **signature**, made with a key that is not on the server.

## Compression
Text has much repetition, and compression removes it. A table with shipments often shrinks to one seventh. The browser and the server agree on it:

```
Accept-Encoding: gzip, br          I can unpack these
Content-Encoding: gzip             So I packed it like this
Vary: Accept-Encoding              Caches: there are two versions
```

| Name | What it is |
|---|---|
| `gzip` | The old one, understood everywhere |
| `br` | Brotli. Smaller for text, only over https in browsers |
| `zstd` | Zstandard. Very fast, and the newest of the three |

curl does not ask for compression by itself. With `--compressed` it does, and it unpacks the answer. If you write the header `Accept-Encoding: gzip` by hand, you get packed bytes, and your terminal shows rubbish.

Pictures, films and ZIP files are compressed already. Packing them again only costs time.

Two dangers. A small packed file can contain an enormous amount of zeros. A server that unpacks what visitors send needs a limit. This attack is called a **decompression bomb**. And if a page puts a secret and a text of the visitor into the same compressed answer, the size can betray the secret. The attack BREACH from 2013 works like that.

## When the end is unknown
Usually `Content-Length` tells the size in advance. A counter that runs for hours has no size. HTTP/1.1 then sends the body in **chunks**:

```
HTTP/1.1 200 OK
Transfer-Encoding: chunked

18
crane 2: lifted box 1
cr
18
ane 2: lifted box 2
...
0

```

Each piece has its size in front, as a **hexadecimal** number. This way of counting has 16 digits: 0 to 9, then a to f. `18` means 1 x 16 + 8 = 24 bytes. The pieces do not care about lines or words. A piece of size 0 is the end.

Do not mix up the two headers:

| Header | Is about |
|---|---|
| `Content-Encoding: gzip` | The file itself. It is packed, until somebody unpacks it |
| `Transfer-Encoding: chunked` | Only the way on this one connection |

HTTP/2 and HTTP/3 have no chunks. They cut everything into frames anyway, and `Transfer-Encoding` is forbidden there.

## Sending a file
`curl -T` uploads a file with `PUT`. If the address ends with a slash, curl adds the name of the file:

```
curl -T berth-plan.txt https://depot.harbourline.lab/inbox/
```

For very large files, a client can send `Expect: 100-continue` first. The server then says **100 Continue**, or refuses before you waste an hour.

## Walkthrough
1. `curl -I https://depot.harbourline.lab/film.bin`
2. Look at the same answer once more.
3. `curl -r 0-11 https://depot.harbourline.lab/film.bin`
4. `curl -r -14 ...`
5. `curl -r 0-9999 -o film.bin ...`
6. `curl -C - -O ...`
7. `curl -O https://depot.harbourline.lab/film.bin.sha256`, then `sha256sum -c film.bin.sha256`
8. `curl -i -r 90000- ...`
9. `curl -v --compressed https://depot.harbourline.lab/shipments.csv -o /dev/null`
10. Print the bytes with `-w '%{size_download}\n'`, once with and once without `--compressed`.
11. `curl -i --http1.1 https://depot.harbourline.lab/live`
12. `curl --raw --http1.1 https://depot.harbourline.lab/live`
13. `curl -T ~/Documents/berth-plan.txt https://depot.harbourline.lab/inbox/`

## Further reading
- [Range requests, MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Range_requests)
- [Compression in HTTP, MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Compression)
- [Chunked transfer coding, RFC 9112](https://www.rfc-editor.org/rfc/rfc9112#name-chunked-transfer-coding)
