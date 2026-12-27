# curl, the web in one line

## What you'll learn
- The twelve options that you need every week
- How to sign in: Basic, a token, or a cookie
- How curl tells a script that something went wrong
- How to turn a click in the browser into a command

## The options you need

| Option | Does |
|---|---|
| `-i`, `-I`, `-v` | Headers too, only headers, everything |
| `-s`, `-S` | Silent, but show errors |
| `-o FILE`, `-O` | Save as, save under its own name |
| `-L` | Follow redirects |
| `-H 'Name: value'` | Add a header |
| `-d`, `--json`, `-F` | Send a form, JSON, a form with files |
| `-G` | Move the data of `-d` into the address |
| `-X METHOD` | Another method |
| `-u name:password` | Sign in with Basic |
| `-b`, `-c` | Send cookies, keep cookies |
| `-w TEXT` | Print facts at the end |
| `-f`, `-m`, `--retry` | Fail at errors, give up after a time, try again |

Always put the address into quotes if it contains `?` or `&`. Otherwise the shell takes the `&` for itself.

`curl` comes with almost every system, also with Windows 10 and 11. In the old Windows PowerShell 5.1, `curl` is a different command. Write `curl.exe` there.

## Three ways to sign in
**Basic.** Name and password with every request: `curl -u miso https://...` asks you for the password, so that it does not appear in the history.

**Token.** An API often gives you a long random text, a **token**. Who has it may come in, like with a cinema ticket. That is why the method is called **Bearer**:

```
Authorization: Bearer tide-read-8842
```

A good token can do only what it must, and it expires. The answer **401** means: no token, or a bad one. **403** means: the token is good, but it is not enough for this.

Do not write a token into the command. It stays in the history of the shell, and other users can see it in the list of processes. Put the whole header into a file that only you can read, and point to it with `@`:

```
chmod 600 token.txt
curl -H @token.txt https://api.harbourline.lab/v2/me
```

**Cookie.** A website for people gives you a cookie after the sign-in. curl can keep it in a file, the **cookie jar**:

```
curl -c jar -d 'user=miso&password=...' https://shop.harbourline.lab/login
curl -b jar https://shop.harbourline.lab/account
```

`-c` writes the jar, `-b` reads it. With both, it behaves like a browser that remembers.

## Asking an API
Long lists come in pages. This API understands `limit` and `page`, and it says in the header `Link` where to go on:

```
link: </v2/shipments?limit=3&page=2>; rel="next"
```

For a filter with a space or an umlaut, let curl encode it:

```
curl -H @token.txt -G --data-urlencode 'status=at sea' https://api.harbourline.lab/v2/shipments
```

To read JSON in a script, most people use the program `jq`. For a simple count, `grep -c` is enough.

## Only the facts
`-w` prints values after the transfer. `\n` is a new line.

| Name | Value |
|---|---|
| `%{http_code}` | Status |
| `%{url}`, `%{url_effective}` | The address you gave, the address at the end |
| `%{size_download}` | Bytes |
| `%{time_namelookup}`, `%{time_connect}`, `%{time_appconnect}` | Until DNS, TCP and TLS were ready |
| `%{time_starttransfer}` | Until the first byte of the answer |
| `%{time_total}` | Everything, in seconds |

The most useful line of all:

```
curl -s -o /dev/null -w '%{http_code}\n' https://desk.harbourline.lab/rota
```

## How curl says that it failed
A program ends with a number, the **exit code**. The shell keeps it in `$?`.

| Code | Means |
|---|---|
| 0 | An answer came. It may still be a 404 or a 500! |
| 6 | The name is unknown |
| 7 | Nobody listens there |
| 22 | With `-f`: the status was 400 or higher |
| 28 | The time was over |
| 35 | TLS did not work |
| 60 | The certificate is bad |

For scripts, `-sSf` is a good start: silent, but with error messages, and it fails at an error status. Always add a limit, such as `-m 10`. Without it, a script can hang for minutes.

`--retry 3` tries again after a timeout, and after 408, 429, 500, 502, 503 and 504. If the server says `Retry-After`, curl waits exactly so long. Use it only where a repetition does no harm.

## Many addresses at once
curl knows two patterns of its own. Put them in quotes, so that the shell leaves them alone:

```
curl 'https://shop.harbourline.lab/products/[1-15]'
curl 'https://shop.harbourline.lab/img/{mug,cap}.svg' -o '#1.svg'
```

`#1` stands for the value of the first pattern.

A tester uses this to see which numbers exist. If the server shows you things that belong to others, only because you changed a number, you have found a serious mistake. It is called **IDOR**, insecure direct object reference. Do this only on systems that you may test, and slowly.

## A new server before it is public
DNS leads everybody to the old server. With `--resolve` you send one single command to another address:

```
curl --resolve shop.harbourline.lab:443:10.20.4.21 https://shop.harbourline.lab/
```

Name, port and address, with colons between them. The name in the request and the check of the certificate stay as they are. That is better than `-k` or a changed header `Host`.

## From the browser to the terminal
In the DevTools, right-click a request and choose `Copy as curl`. You get a command with the same method, headers, body and **cookies**. It is the fastest way to repeat something, and to change one thing.

Look at the command before you send it to anybody. Your cookie is in it, and with it everybody is you.

## A small script
```
#!/usr/bin/env bash
while read -r url; do
  code=$(curl -s -o /dev/null -m 10 -w '%{http_code}' "$url")
  echo "$code $url"
done < addresses.txt
```

`while read` takes the file line by line. `$( )` catches what curl prints. Make it runnable with `chmod +x check.sh`, and start it with `./check.sh`. To show only the bad ones, compare the code: `[ "$code" = 200 ] || echo "$code $url"`. If nobody answers at all, the code is `000`.

## Walkthrough
1. `curl -i https://api.harbourline.lab/v2/shipments`
2. `curl -H @token.txt https://api.harbourline.lab/v2/me`
3. Add `-G --data-urlencode 'status=at sea'` for the list, and count.
4. `curl -I -H @token.txt 'https://api.harbourline.lab/v2/shipments?limit=3'`
5. `curl -i -H @token.txt --json '{"from": "Leith", "to": "Hull", "kg": 5}' https://api.harbourline.lab/v2/shipments`
6. First `-c jar`, then `-b jar`, as shown above.
7. The most useful line of all.
8. `curl -f https://desk.harbourline.lab/report; echo $?`
9. `curl -m 3 http://10.20.4.99/; echo $?`
10. `curl --retry 3 https://desk.harbourline.lab/stock`
11. `curl -s -o /dev/null -w '%{http_code} %{url}\n' 'https://shop.harbourline.lab/products/[1-15]'`
12. Use `--resolve`, as shown above.
13. Open the shop, F12, right-click a line.
14. Write the script, `chmod +x check.sh`, `./check.sh`

## Further reading
- [The manual of curl](https://curl.se/docs/manpage.html)
- [Everything curl, the free book](https://everything.curl.dev/)
- [RFC 6750, Bearer tokens](https://www.rfc-editor.org/rfc/rfc6750)
