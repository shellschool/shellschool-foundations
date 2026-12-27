# Headers, the small print

Headers choose the language, name the program and tell where you come from. One of them opens the door of the control room to anybody. Find it, and close it.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/14-http/06-headers) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Read the small print

### 1. Look at the headers of `https://port.harbourline.lab/`. Which program makes the pages behind the web server?

Servers like to talk about themselves. `Server` names the web server in front. Another header often names the language that makes the pages, with its exact version. A tester writes both down first.

- `curl -I` shows only the headers.
- Look for a name that begins with `x-`.

**Answer:** `PHP/8.1.2`

### 2. Send a header of your own invention, `X-Berth: 5`, to `https://echo.harbourline.lab/headers`

A header is only a name, a colon and a value. Nobody has to give you permission for a new one. The echo server sends back what it received, so you can see that your line arrived.

```
curl -H 'X-Berth: 5' https://echo.harbourline.lab/headers
```

## One address, many versions

### 3. The page `/notice` exists in several formats. Ask for it as **JSON**, with the header `Accept`

People want a page, programs want data. With `Accept`, the client says which format it can read. The names are the same as in `Content-Type`.

```
curl -H 'Accept: application/json' https://port.harbourline.lab/notice
```

### 4. Ask for the same page in **German**. What is its title?

Your browser sends your languages with every request. That is why many sites greet you in your own language, without asking. Languages have short codes: `en`, `de`, `fr`.

- The header is called `Accept-Language`.
- Add `-H 'Accept-Language: de'` to the command from before.

**Answer:** `Hinweis für Schiffe`

### 5. A browser sends `Accept-Language: it, en;q=0.5, fr;q=0.8`. In which language does the page come?

This visitor has three wishes with different weights. There is no Italian version. So the server takes the next best wish. Do not look at the order in the line, look at the numbers.

- Send exactly this header, in single quotes, and read the page.
- No Italian here. Between English with 0.5 and French with 0.8, the higher number wins.

**Answer:** `fr`

### 6. One address, many versions. Which header warns every cache about that?

Many visitors share one cache. If it stored the German page under this address and gave it to everybody, there would be complaints. The server names the request headers that made a difference.

- `curl -I https://port.harbourline.lab/notice`
- One header has the value `Accept, Accept-Language`.

**Answer:** `vary`

## What clients say about themselves

### 7. In Tidebrowser, open the port office and click `What we know about you`. Which header told the server the page that you came from?

Nobody asked you, but your browser said where you came from. Sites use it for statistics. It can also give away addresses that nobody should see, for example the name of an internal page.

- Open the DevTools, click the last request, and read the request headers.
- The value is `https://port.harbourline.lab/`. The page shows it in the row `You come from`.

**Answer:** `referer`

### 8. Old terminals in the harbour get `/berths` as plain text. Pretend to be one: the program calls itself `Dockhand/1.3`

Some servers send another page to old programs. They recognise them by the name in `User-Agent`. A name costs nothing, so anybody can get the other version. Testers do this often: old versions are rarely looked after.

```
curl -A 'Dockhand/1.3' https://port.harbourline.lab/berths
```

## The hole

### 9. Ask for `/control`. Which address is allowed to see it?

Here is the page with the secret code. It refuses you, and it is too friendly: it tells you what it checks, and what it thinks who you are. Both help an attacker.

- `curl https://port.harbourline.lab/control`
- Read the sentence in the paragraph. There are two addresses.

**Answer:** `10.20.4.5`

### 10. The program believes the header `X-Forwarded-For`. Claim to be the control room. What is the barrier code?

The application cannot see who really connects, because nginx stands in front. So it reads the address from a header. Nobody thought about a visitor who writes this header himself.

- It is a header like every other: `-H 'X-Forwarded-For: ...'`.
- Write the address of the control room as the value.

**Answer:** `tern-58`

## Close it

### 11. Close the hole: in `/etc/nginx/sites-available/port`, let nginx overwrite `X-Forwarded-For` with the real address, and reload

nginx knows the real address of every visitor. It is in the variable `$remote_addr`. If nginx writes this value into the header, whatever the visitor sent is gone before the application reads it.

```
sudo sed -i 's/^ *proxy_set_header Host .*/&\n        proxy_set_header X-Forwarded-For $remote_addr;/' /etc/nginx/sites-available/port
sudo nginx -t
sudo systemctl reload nginx
```

### 12. Try the trick again, and see that it is refused now

A repair without a test is only a hope. Do the attack once more. The answer should be 403, with your real address in the text.

```
curl -i -H 'X-Forwarded-For: 10.20.4.5' https://port.harbourline.lab/control
```

### 13. The world does not need to know the version of PHP. Remove the header `X-Powered-By` with `proxy_hide_header`

The version of PHP is of no use to a visitor. nginx can take a header out of the answer. Remember the reload, and then look at the result with your own eyes.

```
sudo sed -i 's/^ *proxy_pass .*/&\n        proxy_hide_header X-Powered-By;/' /etc/nginx/sites-available/port
sudo nginx -t && sudo systemctl reload nginx
curl -I https://port.harbourline.lab/
```
