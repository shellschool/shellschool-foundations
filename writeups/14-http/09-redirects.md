# Redirects: please go over there

The tracking site has moved four times. Some links go in circles, a damage report gets lost on the way, and one link of ours leads to strangers. Follow every step.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/14-http/09-redirects) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Follow the trail

### 1. Ask for `https://track.harbourline.lab/2019/HL-4402`, an address from an old e-mail. Which status do you get?

curl does not follow by itself. That is an advantage, because you see what the server really says. The answer has no page, only a number and a new address in `location`.

- `curl -I` shows only the headers.
- `curl -I https://track.harbourline.lab/2019/HL-4402`

**Answer:** `301`

### 2. Follow the trail to its end. How many redirects are there on the way?

The first address leads to the second, and that is not the end. Somebody added a new redirect at every move, and never cleaned up. Each step costs the customer time.

- Now add `-L`, together with `-I`.
- Count the lines that begin with `location`, or let curl count: `-w '%{num_redirects}'`.

**Answer:** `3`

### 3. What is the last address, where the page really is?

The first link could lead directly to this place. Then the customer would wait for one step instead of three. This is the repair for the first complaint.

- Look at the last line with `location`. It is written relative to the address before.
- `../v3/HL-4402`, seen from `/v2/HL-4402`, is `/v3/HL-4402`. curl can also tell you: `-w '%{url_effective}'`.

**Answer:** `https://track.harbourline.lab/v3/HL-4402`

### 4. `/today` leads to the timetable of the day. Which status fits a target that changes every day?

Tomorrow this address leads somewhere else. If the browser remembered it for ever, you would see the timetable of today for the rest of your life. So the server uses a code that counts only this time.

- `curl -I https://track.harbourline.lab/today`
- Read the first line.

**Answer:** `302`

## Round and round

### 5. Open `https://track.harbourline.lab/closed` in Tidebrowser

This is the second complaint. The browser follows and follows, and after about 20 steps it has had enough. Open the DevTools and look at the list: two addresses take turns.

- `https://track.harbourline.lab/closed`.
- The browser shows an error, and that is what you want to see.

### 6. Let curl follow the same address. With which **exit code** does it give up?

A script cannot see an error page. It looks at the **exit code** of the program: 0 is good, everything else is a problem. curl has its own number for too many redirects.

- The variable `$?` holds the exit code of the last command.
- `curl -sL https://track.harbourline.lab/closed; echo $?`

**Answer:** `47`

### 7. The page waits for a cookie that nobody sets any more: `member`. Send it, and get out of the circle

Why does the page send you away? It looks for a cookie, `member`. The old sign-in used to set it, and the new one does not. If you bring the cookie yourself, the circle ends. So you have found the cause.

```
curl -L -b member=1 https://track.harbourline.lab/closed
```

## What happens to a form?

### 8. Send `text=wet` with `-L` to `/damage-old`, like the old app. Nothing is stored. With which method did the **second** request arrive?

This is the third complaint. The report is sent, no error appears, and nothing is stored. Look at both requests with `-v`. The lines with `>` are what curl sends.

- `curl -vL -d text=wet https://track.harbourline.lab/damage-old`
- Look for the lines that begin with `> POST` and `> GET`.

**Answer:** `GET`

### 9. The address `/damage-moved` leads to the same place, but with another status. Send the report there. Which status keeps the method and the body?

Only the number is different, and the report arrives. This code came later than the others, and it forbids to change the method. The old app can stay as it is, if the server uses it.

- The same command with `/damage-moved`. Add `-i` to see every answer.
- `curl -iL -d text=wet https://track.harbourline.lab/damage-moved`

**Answer:** `308`

### 10. Now with a good form: open `/damage` in Tidebrowser, send a report, and reload the page that thanks you. Only one report is stored

After an order you see a page. If you reload it, is there a second order? Not here. The server answers the form with 303, and your browser loads the thank-you page with a normal GET.

- No question appears, and `/damage` still counts only one report from the form.

## Where does it lead?

### 11. In the e-mails of Harbourline stands `https://track.harbourline.lab/s/tide`. Where does it end?

Before you click a short link, you can ask where it goes. curl does not run scripts and does not show pictures, so it is a safe way to look. Read every step on the way.

- `curl -IL https://track.harbourline.lab/s/tide`
- The last `location` is the place where it ends.

**Answer:** `https://track.harbourline.lab/timetable/2026-11-19`

### 12. On the way was `/go?to=...`. Use it to build a link that begins with `https://track.harbourline.lab/`, but opens `https://prizes.example/`. Open it in Tidebrowser

Think like somebody who wants to cheat. The address `/go` takes any target. Your link begins with the name of a company that people know, and it leads to a stranger. Open it yourself, and look at the address bar.

- `https://track.harbourline.lab/go?to=https://prizes.example/`

### 13. Close it in `/etc/nginx/sites-available/track`: `/go` may only lead to pages of our own site. Other targets get **400**

Do not collect a list of bad targets, there is always one more. Say what is allowed: one slash, then a letter. Everything else gets 400. Then test with the two usual tricks.

```
sudo sed -i 's#location = /go {#&\n        if ($arg_to !~* "^(/|%2F)\\w") {\n            return 400;\n        }#' /etc/nginx/sites-available/track
sudo nginx -t && sudo systemctl reload nginx
curl -I 'https://track.harbourline.lab/go?to=https://prizes.example/'
curl -I 'https://track.harbourline.lab/go?to=//prizes.example/'
```

### 14. Make sure that you broke nothing: follow `/s/tide` once more, to the end

A lock that also keeps the owner out is not a good lock. The short links in the e-mails must still work. Follow one to its end.

```
curl -IL https://track.harbourline.lab/s/tide
```
