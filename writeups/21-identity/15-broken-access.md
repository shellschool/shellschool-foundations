# Number 4101 is not yours

Everybody signs in correctly, and still a stranger reads the pay of the whole company. The checks after the sign-in are missing. Find five holes in a small Python program, use each of them once, see their trace in the log, and close them where they belong, on the server.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/21-identity/15-broken-access) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Change one number

### 1. Sign in to Locker as Mary: `mary`, `Lantern-Quay-7`. Open her payslip for September. How many pounds does she get?

First see how it should be. Mary signs in and sees her own two payslips. Nothing is wrong with that.

- The page is open in Tide. Sign in, then click `Open 4102`.
- The answer appears below, in the line `amount`.

**Answer:** `2780`

### 2. Mary has the number 4102. In the address bar, open `https://locker.harbourline.lab/api/payslips/4101`. Whose payslip is it?

Now the smallest attack of the world. You do not need a tool, only the address bar.

- Type the address, or change the last digit.
- Read the line `owner`.

**Answer:** `paige`

### 3. The stranger did the same last night from `198.51.100.23`, with one number after the other. How many payslips did he get? Count the lines with a number and the status 200

The stranger did not know which numbers exist. So he tried them all, one per second.

- `grep 198.51.100.23 /var/log/locker/access.log`
- `grep 'ip=198.51.100.23 GET /api/payslips/.* 200' /var/log/locker/access.log | wc -l`

**Answer:** `14`

### 4. Close it in `/srv/locker/app.py`, in `one_payslip`: only the owner may read a payslip, and the role `pay`. Everybody else gets 404. Then restart `locker`

The function gives the slip to everybody who is signed in. Add the missing question. The pay office has the role `pay` and must still read all of them.

```
sed -i 's/^    if slip is None:/    if slip is None or (slip["owner"] != session["user"] and me()["role"] != "pay"):/' /srv/locker/app.py
sudo systemctl restart locker
```

### 5. Now be the attacker once more. As Mary, ask for all numbers from 4101 to 4114 with `curl`. Only her own two may answer with 200

A repair without a test is a hope. Do what the stranger did, and enjoy the refusals.

```
curl -s -c jar -d 'user=mary&password=Lantern-Quay-7' https://locker.harbourline.lab/login
for n in $(seq 4101 4114); do curl -s -b jar -o /dev/null -w "$n %{http_code}\n" https://locker.harbourline.lab/api/payslips/$n; done
```

## Only hidden

### 6. The page has a button that Mary cannot see. Find its address in the script `/locker.js`, and open this address as Mary

The page of Lily has one button more than the page of Mary. The script decides about it, in the browser. And the script is there for everybody to read.

```
curl -s https://locker.harbourline.lab/locker.js | grep staff
curl -s -b jar https://locker.harbourline.lab/api/staff
```

### 7. Hiding is not forbidding. Let the program refuse this list for everybody who has not the role `pay`

The comment in the code is honest: the page shows the button only to the pay office. The function must know this rule as well.

```
sed -i 's/^def staff():/def staff():\n    if me()["role"] != "pay":\n        abort(403)/' /srv/locker/app.py
sudo systemctl restart locker
```

## Whom do you believe?

### 8. Mary has asked for a holiday, number 31. Only her boss may approve it. Read the function `approve`, and approve it yourself, as Mary

This function has a check. Read carefully where it gets its answer from.

```
curl -s -b jar -H 'Content-Type: application/json' -d '{"role": "boss"}' https://locker.harbourline.lab/api/holidays/31/approve
```

### 9. The rule was there, but it asked the wrong person. Repair it: the role must come from the server. Martin must still be able to approve

Enjoy the holiday, Mary! Now ask somebody who does not lie. The server has the role of each person.

```
sed -i 's/request.json.get("role") != "boss"/me()["role"] != "boss"/' /srv/locker/app.py
sudo systemctl restart locker
```

### 10. Mary may change her phone number with `PATCH /api/me`. What else does this function take? Give Mary the role `boss`

The loop in `change_me` stores what it gets, field after field. It never asks which fields those are.

```
curl -s -b jar -X PATCH -H 'Content-Type: application/json' -d '{"role": "boss"}' https://locker.harbourline.lab/api/me
```

### 11. Let people change only `phone` and `address`. And take the stolen role away again: `data.json` still has it

Two repairs in one. The program gets a short list of fields. And the data gets the right role back, because a closed door does not send the thief home.

```
sed -i -e 's/for field, value in request.json.items():/for field in ("phone", "address"):/' -e 's/^        me()\[field\] = value/        if field in request.json:\n            me()[field] = request.json[field]/' /srv/locker/app.py
sudo sed -i '/"mary": {/,/}/s/"role": "boss"/"role": "staff"/' /srv/locker/data.json
sudo systemctl restart locker
```

## The oldest door

### 12. Look at the last two lines of the stranger in the log. They use another address. Which path is it, without the part after the question mark?

After the numbers, the stranger was quiet for six minutes. Then he came back with something that he had found.

- `grep 198.51.100.23 /var/log/locker/access.log | tail -3`
- It is `/api/old/payslips`, and he wrote the name of the person behind it.

**Answer:** `/api/old/payslips`

### 13. Nobody uses the phone app of 2023 any more. Remove this function. All your other repairs must still work

The comment says "TODO: remove". It says so since 2023. Today is the day.

```
sed -i '/^@app.get("\/api\/old/,$d' /srv/locker/app.py
sudo systemctl restart locker
```

### 14. You know the five holes now. Find them in the code of others: open **Code of five other programs**

Five short pieces from other programs. For each, ask the same: who sends this, and which question did nobody ask?

- The staff discount: it believes the request.
- Two addresses: **the old version** was forgotten.
