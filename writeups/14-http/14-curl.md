# curl, the web in one line

Every morning Lily clicks through six pages to see if they work. Do it in one second. Tokens, cookies, patterns, exit codes and a small script that anybody can run.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/14-http/14-curl) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Talk to an API

### 1. Ask `https://api.harbourline.lab/v2/shipments` without a token. Which kind of sign-in does the header `WWW-Authenticate` want?

The door is closed, and a good server says which key it wants. Read the header, not only the number. There are several kinds of keys, and this one is typical for programs.

- `curl -i https://api.harbourline.lab/v2/shipments`
- Look at the line `www-authenticate`. The first word is the answer.

**Answer:** `Bearer`

### 2. Send the token from `~/token.txt`, and ask `/v2/me` who you are. To whom does it belong?

The file contains the complete header. So you do not have to write the token into the command, where it would stay in the history. The sign @ means: read it from this file.

- `-H @token.txt` sends all headers that are in the file.
- The address is `https://api.harbourline.lab/v2/me`.

**Answer:** `martin`

### 3. How many shipments are `at sea`? Let the server filter: the field is `status`, and it belongs into the address

You could load everything and count by yourself. With eight shipments that is fine, with eight million it is not. The value has a space, so it must be encoded. curl does that for you.

- `-G` puts the data into the address, and `--data-urlencode 'status=at sea'` encodes it.
- `curl -H @token.txt -G --data-urlencode 'status=at sea' https://api.harbourline.lab/v2/shipments`

**Answer:** `2`

### 4. Ask for only 3 shipments, with `limit=3`. A header tells you where the next page is. What is it called?

With `limit`, the server gives you a small piece of the list. A program must know how to get the rest. It should not build the next address by itself, because the server tells it.

- You only need the headers: `-I`.
- `curl -I -H @token.txt 'https://api.harbourline.lab/v2/shipments?limit=3'`, with quotes around the address.

**Answer:** `link`

### 5. Martin says the token can only read. Prove it: try to book something. Which status comes?

You found a key. What can it open? A tester asks this about every token. Here the answer calms you: the server knows Martin, but this token may not change anything.

- Book any shipment with `--json`, as in the lab about methods.
- `curl -i -H @token.txt --json '{"from": "Leith", "to": "Hull", "kg": 5}' https://api.harbourline.lab/v2/shipments`

**Answer:** `403`

## Be a browser

### 6. Sign in to the shop with curl: `POST` to `/login` with `user=mary` and `password=Lantern-Quay-7`. Keep the cookie in a file, and use it to read `/account`

Websites for people use a cookie. curl forgets it after every command, unless you give it a file to write it down. Two commands: the first signs in and keeps the cookie, the second shows it.

```
curl -c jar -d 'user=mary&password=Lantern-Quay-7' https://shop.harbourline.lab/login
curl -b jar https://shop.harbourline.lab/account
```

## For scripts

### 7. Print only the status code of `https://desk.harbourline.lab/rota`, without the page

Lily wants to know if the page works, she does not want to read it. Three options together give you exactly one number. You will use this line for the rest of your life.

```
curl -s -o /dev/null -w '%{http_code}\n' https://desk.harbourline.lab/rota
```

### 8. By itself, curl is content with every answer. Make it **fail** at `https://desk.harbourline.lab/report`. Which exit code do you get?

This page is broken, and curl does not mind. It got an answer, so it is happy, and says 0. A script would believe that everything is fine. One letter changes that.

- The option is `-f`, for fail.
- `curl -f https://desk.harbourline.lab/report; echo $?`

**Answer:** `22`

### 9. Nobody answers at `http://10.20.4.99/`. Do not wait for ever: give up after 3 seconds. Which exit code is that?

Behind this address is nothing, not even somebody who says no. Without a limit, curl would wait for more than two minutes. A script that checks a hundred pages would hang the whole morning.

- `-m` sets the longest time for everything, in seconds.
- `curl -m 3 http://10.20.4.99/; echo $?`

**Answer:** `28`

### 10. `https://desk.harbourline.lab/stock` says 503 and asks you to come back later. Let curl wait and try again by itself

The staff desk counts its stock, and says how long it takes. A polite program waits so long, and tries again. curl can do that alone. In this lab, the clock jumps, so that you do not have to wait two minutes.

```
curl --retry 3 https://desk.harbourline.lab/stock
```

### 11. Ask for the products 1 to 15 of the shop with **one** command, and print the status of each. Which is the first number that does not exist?

Fifteen requests, one command. The pattern in square brackets counts for you. Print the status and the address on one line each, so that you can see at once where the products end.

- The address is `'https://shop.harbourline.lab/products/[1-15]'`, in single quotes.
- Add `-s -o /dev/null -w '%{http_code} %{url}\n'`.

**Answer:** `13`

### 12. The new shop stands ready at `10.20.4.21`, but DNS still points to the old one. Ask the new server for `https://shop.harbourline.lab/`. What is the title of its page?

On Monday the DNS entry will change. Today only you can look at the new server. You keep the name, and tell curl which address to use for it. So the certificate is checked as well.

- The option is `--resolve`, and then name, port and address with colons.
- `curl --resolve shop.harbourline.lab:443:10.20.4.21 https://shop.harbourline.lab/`

**Answer:** `Quayside 2, opens on Monday`

## Make it easy

### 13. Let the browser write a command for you: in the DevTools of Tidebrowser, right-click a request and choose `Copy as curl`

Sometimes it is quicker to click first. The browser knows every header and every cookie of a request, and it writes the whole command for you. Then you change only what you want to change.

- Choose `Copy as curl`.
- You can paste it into the terminal.

### 14. Write `~/check.sh`: it reads `addresses.txt` and prints the status and the address of every page. Run it

Now put it together for Lily. A loop reads one address after the other, curl gives the number, and `echo` prints both. Two of the six pages have a problem today, and your script finds them.

```
printf '%s\n' '#!/usr/bin/env bash' 'while read -r url; do' "  code=\$(curl -s -o /dev/null -m 10 -w '%{http_code}' \"\$url\")" '  echo "$code $url"' 'done < addresses.txt' > check.sh
chmod +x check.sh
./check.sh
```
