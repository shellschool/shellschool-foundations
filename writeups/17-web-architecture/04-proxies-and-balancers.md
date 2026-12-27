# Reverse proxies and load balancers

One copy of the portal is not enough any more, so now there are three. Let nginx share the work, tell the application who the visitor really is, take one copy out without anybody noticing, and cure the strange sign-out that follows.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/17-web-architecture/04-proxies-and-balancers) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Who is asking?

### 1. The page `/debug/request` shows what the application receives. Ask for it through nginx. Which `Host` does the application see?

The application cannot tell you how it feels, but this page comes close. It repeats the request exactly as it arrived behind nginx. Compare it with what you sent.

- `curl -s https://moorings.harbourline.lab/debug/request`
- Look into the part `headers`. The name that you typed is not there.

**Answer:** `127.0.0.1:8001`

### 2. Which address does the application take for the address of the client?

Imagine that somebody tries passwords all night. You open the log of the application to find his address, and there is only this one, for everybody.

- It stands in the same answer.
- The line is called `client_address_in_the_log`.

**Answer:** `127.0.0.1`

### 3. Let nginx pass on the three facts: `Host`, `X-Forwarded-For` and `X-Forwarded-Proto`. Reload, and check with `/debug/request`

nginx knows all three facts. It only has to pass them on. Every reverse proxy in the world needs these lines, so you will meet them again and again.

```
sudo sed -i 's#^        proxy_pass http://127.0.0.1:8001;#&\n        proxy_set_header Host $host;\n        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n        proxy_set_header X-Forwarded-Proto $scheme;#' /etc/nginx/sites-available/moorings
sudo nginx -t && sudo systemctl reload nginx
curl -s https://moorings.harbourline.lab/debug/request
```

## Three copies

### 4. Now make a group `moorings_app` of all three copies, and send the requests to it

Three copies are running, but two of them have nothing to do. Give the group a name, and send the requests to the name. From now on you can change the group without touching the rest.

```
sudo sed -i '1a upstream moorings_app {\n    server 127.0.0.1:8001;\n    server 127.0.0.1:8002;\n    server 127.0.0.1:8003;\n}\n' /etc/nginx/sites-available/moorings
sudo sed -i 's#proxy_pass http://127.0.0.1:8001;#proxy_pass http://moorings_app;#' /etc/nginx/sites-available/moorings
sudo nginx -t && sudo systemctl reload nginx
for i in 1 2 3; do curl -s https://moorings.harbourline.lab/debug/request | jq -r .answered_by; done
```

### 5. Send six requests in a row to `/debug/request`, and read `answered_by`. How many of the six went to `moorings-1`?

Round robin means: one after the other, like dealing cards. Count it yourself. A loop in the shell saves you from typing the same line six times.

- The lesson has the loop in step 5 of the walkthrough.
- `for i in 1 2 3 4 5 6; do curl -s https://moorings.harbourline.lab/debug/request | jq -r .answered_by; done`

**Answer:** `2`

### 6. The first copy has more memory. Give it `weight=2`, so that it gets half of the requests

Computers are not always equal. A strong one can take more. `weight=2` means: two turns, while the others get one. So the first copy gets two of four requests.

```
sudo sed -i 's#server 127.0.0.1:8001;#server 127.0.0.1:8001 weight=2;#' /etc/nginx/sites-available/moorings
sudo nginx -t && sudo systemctl reload nginx
for i in 1 2 3 4; do curl -s https://moorings.harbourline.lab/debug/request | jq -r .answered_by; done
```

## One falls out

### 7. Stop `moorings-2`. Then ask for the start page several times. Do visitors notice anything?

Now the test that counts. Switch off one of the three while visitors are coming. With one copy, this was a 502 for everybody.

```
sudo systemctl stop moorings-2
for i in 1 2 3 4 5; do curl -s -o /dev/null -w '%{http_code}\n' https://moorings.harbourline.lab/; done
```

### 8. One of these requests has a mark in Wake. How many servers did nginx try for it, before a visitor got an answer?

All answers were 200. But one visitor waited a little longer than the others, and nginx learned something from it. Afterwards it left the dead copy out for ten seconds.

- In Wake, choose `Only with errors`, and open the trace.
- A line that begins with `try` is a failed attempt. After it comes the copy that answered.

**Answer:** `2`

### 9. Start `moorings-2` again. Now a customer complains. Sign in as `nora`, keep the cookie, and ask for `/account` four times

Three copies are fast, and now Nora writes: "I sign in, I click, and I have to sign in again." On your own computer you would never have found this. It takes several copies and more than one click.

```
sudo systemctl start moorings-2
curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://moorings.harbourline.lab/login
for i in 1 2 3 4 5 6; do curl -s -o /dev/null -w '%{http_code}\n' -b jar.txt https://moorings.harbourline.lab/account; done
```

### 10. Sometimes Nora is signed in, sometimes not. Which setting in `/etc/moorings/moorings.env` says where a session is kept?

The copy that let Nora in remembers her. The others do not know her. So the question is: where does Moorings keep its sessions? Its settings know the answer.

- `sudo cat /etc/moorings/moorings.env`
- Look for the word session. The comment above it explains both values.

**Answer:** `SESSION_STORE`

## Two cures

### 11. The quick cure: let nginx send the same visitor always to the same copy, with `ip_hash`

If only one copy knows Nora, then always send her to this one. nginx calculates a number from her address, and the number chooses the copy. It takes one line, and it helps at once.

```
sudo sed -i 's/^upstream moorings_app {/&\n    ip_hash;/' /etc/nginx/sites-available/moorings
sudo nginx -t && sudo systemctl reload nginx
```

### 12. The good cure: all copies keep their sessions in the `database`. Change the setting, restart all three, and take `ip_hash` out again

Sticky sessions hide the problem. If this one copy stops, Nora is out again. The clean way: no copy keeps anything for itself. Put the sessions where all can read them.

```
sudo sed -i 's/^SESSION_STORE=.*/SESSION_STORE=database/' /etc/moorings/moorings.env
sudo systemctl restart moorings-1 moorings-2 moorings-3
sudo sed -i '/ip_hash;/d' /etc/nginx/sites-available/moorings
sudo nginx -t && sudo systemctl reload nginx
```

### 13. Prove it: sign in again. `/account` must work on at least two different copies

Never call something repaired before you have seen it work. The old cookie is worthless now, because the restart emptied the memory. So sign in again, then ask often enough.

```
curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://moorings.harbourline.lab/login
for i in 1 2 3 4 5 6; do curl -s -o /dev/null -w '%{http_code}\n' -b jar.txt https://moorings.harbourline.lab/account; done
```
