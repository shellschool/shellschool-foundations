# Talk to an API
## scheme > Three ways to sign in
The door is closed, and a good server says which key it wants. Read the header, not only the number. There are several kinds of keys, and this one is typical for programs.
? `curl -i https://api.harbourline.lab/v2/shipments`
? Look at the line `www-authenticate`. The first word is the answer.
? It wants a **Bearer** token.
~ ans Basic: That would be a name and a password, as at the staff desk. Read the header of the API.
~ prog curl
## me > Three ways to sign in
The file contains the complete header. So you do not have to write the token into the command, where it would stay in the history. The sign @ means: read it from this file.
? `-H @token.txt` sends all headers that are in the file.
? The address is `https://api.harbourline.lab/v2/me`.
? `curl -H @token.txt https://api.harbourline.lab/v2/me` says **martin**.
~ if sentLike(/\/v2\/me 401/): Still 401, so the token did not arrive. Are you in your home folder, and did you write the `@`?
~ prog curl
## sea > Asking an API
You could load everything and count by yourself. With eight shipments that is fine, with eight million it is not. The value has a space, so it must be encoded. curl does that for you.
? `-G` puts the data into the address, and `--data-urlencode 'status=at sea'` encodes it.
? `curl -H @token.txt -G --data-urlencode 'status=at sea' https://api.harbourline.lab/v2/shipments`
? Count the `id` lines: there are **2**, HL-4402 and HL-4405.
~ ans 8: Then nothing was filtered. The field must stand in the address, so use `-G`.
~ ans 0: Is it spelled `at sea`, with a space, in small letters?
## pages > Asking an API
With `limit`, the server gives you a small piece of the list. A program must know how to get the rest. It should not build the next address by itself, because the server tells it.
? You only need the headers: `-I`.
? `curl -I -H @token.txt 'https://api.harbourline.lab/v2/shipments?limit=3'`, with quotes around the address.
? The header is **link**, and its value contains `rel="next"`.
~ ans x-total-count: This one says how many there are in total. Which one leads to page 2?
~ ans location: That is for redirects. Look for `rel="next"`.
## write > Three ways to sign in
You found a key. What can it open? A tester asks this about every token. Here the answer calms you: the server knows Martin, but this token may not change anything.
? Book any shipment with `--json`, as in the lab about methods.
? `curl -i -H @token.txt --json '{"from": "Leith", "to": "Hull", "kg": 5}' https://api.harbourline.lab/v2/shipments`
? The status is **403** Forbidden: this needs the right to write.
~ ans 401: Then the token was missing. Add `-H @token.txt`.
~ ans 405: You need POST and the address of the list. `--json` does it.
# Be a browser
## jar > Three ways to sign in
Websites for people use a cookie. curl forgets it after every command, unless you give it a file to write it down. Two commands: the first signs in and keeps the cookie, the second shows it.
? First: `-c jar` and the two fields of the form with `-d`, to `https://shop.harbourline.lab/login`.
? Second: `-b jar`, and the address `https://shop.harbourline.lab/account`.
? `curl -c jar -d 'user=mary&password=Lantern-Quay-7' https://shop.harbourline.lab/login`, then `curl -b jar https://shop.harbourline.lab/account`
! curl -c jar -d 'user=mary&password=Lantern-Quay-7' https://shop.harbourline.lab/login
! curl -b jar https://shop.harbourline.lab/account
~ if sentLike(/^curl POST \S+\/login 401/): Name and password do not fit. The fields are called `user` and `password`, and the password is `Lantern-Quay-7`.
~ if sentLike(/^curl GET \S+\/account 302/): The shop does not know you. Did you write the cookie with `-c jar`, and send it with `-b jar`?
~ prog curl
# For scripts
## facts > Only the facts
Lily wants to know if the page works, she does not want to read it. Three options together give you exactly one number. You will use this line for the rest of your life.
? `-s` for silent, `-o /dev/null` for the page, and `-w` for the text at the end.
? The name of the value is `http_code`, written as `%{http_code}`.
? `curl -s -o /dev/null -w '%{http_code}\n' https://desk.harbourline.lab/rota`
! curl -s -o /dev/null -w '%{http_code}\n' https://desk.harbourline.lab/rota
~ if said(/curl .*http_code/, /<html|<!doctype/i): The page is still there. Throw it away with `-o /dev/null`.
~ prog curl
## exit > How curl says that it failed
This page is broken, and curl does not mind. It got an answer, so it is happy, and says 0. A script would believe that everything is fine. One letter changes that.
? The option is `-f`, for fail.
? `curl -f https://desk.harbourline.lab/report; echo $?`
? The exit code is **22**.
~ ans 0: That is curl without `-f`. Add the option.
~ ans 500: That is the status of the page. The question is about the number that `echo $?` prints.
## time > How curl says that it failed
Behind this address is nothing, not even somebody who says no. Without a limit, curl would wait for more than two minutes. A script that checks a hundred pages would hang the whole morning.
? `-m` sets the longest time for everything, in seconds.
? `curl -m 3 http://10.20.4.99/; echo $?`
? The exit code is **28**: the time was over.
~ ans 7: That would mean that somebody refused the connection. Here nobody answers at all.
## retry > How curl says that it failed
The staff desk counts its stock, and says how long it takes. A polite program waits so long, and tries again. curl can do that alone. In this lab, the clock jumps, so that you do not have to wait two minutes.
? The option is `--retry` with a number, for example 3.
? `curl --retry 3 https://desk.harbourline.lab/stock`
! curl --retry 3 https://desk.harbourline.lab/stock
~ if sentLike(/^curl GET \S+\/stock 503/): It said 503. Add `--retry 3`, so that curl comes back by itself.
~ prog curl
## pattern > Many addresses at once
Fifteen requests, one command. The pattern in square brackets counts for you. Print the status and the address on one line each, so that you can see at once where the products end.
? The address is `'https://shop.harbourline.lab/products/[1-15]'`, in single quotes.
? Add `-s -o /dev/null -w '%{http_code} %{url}\n'`.
? The first one with 404 is number **13**.
~ ans 14: That one is missing, too. Which is the first?
~ ans 12: Number 12 still exists. The pocket knife is only sold out.
## resolve > A new server before it is public
On Monday the DNS entry will change. Today only you can look at the new server. You keep the name, and tell curl which address to use for it. So the certificate is checked as well.
? The option is `--resolve`, and then name, port and address with colons.
? `curl --resolve shop.harbourline.lab:443:10.20.4.21 https://shop.harbourline.lab/`
? The title is **Quayside 2, opens on Monday**.
~ ans Everything for the harbour | Quayside: That is the old shop. curl still asked DNS. Is the port 443, and is the name exactly the same as in the address?
# Make it easy
## copy > From the browser to the terminal
Sometimes it is quicker to click first. The browser knows every header and every cookie of a request, and it writes the whole command for you. Then you change only what you want to change.
? Open `https://shop.harbourline.lab/` in Tidebrowser, and press F12.
? Right-click a line in the list, or press the three dots in the details on a phone.
? Choose `Copy as curl`. You can paste it into the terminal.
~ if tide.devtools: The DevTools are open. Reload the page if the list is empty, and then right-click a request.
## script > A small script
Now put it together for Lily. A loop reads one address after the other, curl gives the number, and `echo` prints both. Two of the six pages have a problem today, and your script finds them.
? The lesson has the complete script. Write it with `nano check.sh`, or in the editor.
? `while read -r url; do ... done < addresses.txt`. Inside: `code=$(curl -s -o /dev/null -w '%{http_code}' "$url")`, then `echo "$code $url"`.
? Then `chmod +x check.sh`, and `./check.sh`.
! printf '%s\n' '#!/usr/bin/env bash' 'while read -r url; do' "  code=\$(curl -s -o /dev/null -m 10 -w '%{http_code}' \"\$url\")" '  echo "$code $url"' 'done < addresses.txt' > check.sh
! chmod +x check.sh
! ./check.sh
~ if exists(/home/learner/check.sh) && !typed(/check\.sh$/): The script is there. Start it with `bash check.sh`.
~ if said(/check\.sh/, /[Pp]ermission denied/): Make it runnable first: `chmod +x check.sh`.
~ if said(/check\.sh/, /No such file/): The script did not find a file. Start it in the folder where `addresses.txt` is.
~ prog bash
