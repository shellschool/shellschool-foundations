# A06: Insecure design

This ticket shop does exactly what its rules say. The rules are the problem. A visitor names his own price, buys minus three seats, uses a voucher for ever, and holds a whole ship. Think like him, write the missing rules, and put them into the program.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/22-owasp-top-10/07-insecure-design) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The shop that keeps its rules

### 1. Be a normal customer first. Sign in with `FC-1007` and PIN `4410` in Tidebrowser, and buy 2 seats to **Leith**

Before you look for holes, see how the shop is meant. The page shows the price, multiplies nothing, and sends an order. Everything looks fine, and for an honest customer it is.

- The page says: Order 5001: 2 seats for 48.00.

### 2. Look at what the browser sent: `DevTools`, `Network`, `orders`, `Payload`. One field should never come from the visitor. Which one?

Look behind the button. The page sends four facts to the server. Three of them are wishes: which ferry, how many seats, which voucher. One of them is no wish. It is a fact that the server knows better than anybody else.

- `DevTools`, `Network`, click the line `orders`, then the tab `Payload`.
- Without DevTools: look into `public/shop.js`, at the line with `/api/orders`.

**Answer:** `price`

### 3. Send the order yourself, with curl, and name your own price. The task is done when 2 seats cost less than 1

For an attacker the page is only a suggestion. He sends what he likes. The programmers trusted `shop.js`, because they have written it. But it runs on the computer of the visitor, and there it belongs to him.

```
curl -s -c j --json '{"card":"FC-1007","pin":"4410"}' https://ticketdesk.harbourline.lab/api/login
curl -s -b j --json '{"sailing":1,"seats":2,"price":0.01}' https://ticketdesk.harbourline.lab/api/orders
```

### 4. Buy **-3** seats to Leith for the right price of 24. Which total does the shop write down?

The programmers thought of 1, 2 and 9 seats. Attackers think of 0, of -3, of 1.5 and of 999999. For arithmetic, a negative number is a number like every other. For a shop it means: we pay the customer.

- The same command, with `"seats":-3` and `"price":24`.
- Read `total` in the answer.

**Answer:** `-72`

### 5. Has somebody done this before? In `/var/log/ticketdesk/app.log`, which ferry card has an order with a total below zero?

A scanner does not find this. No signature, no strange sign, no error: only orders that make no sense. You need the log of the application itself, because the access log shows only that somebody sent an order. This shop writes one line of JSON for each event.

- `grep '"event":"order"' /var/log/ticketdesk/app.log`
- Look for a minus. With jq: `jq -c 'select(.total < 0)' /var/log/ticketdesk/app.log`. Your own order is there, too.

**Answer:** `fc-2044`

### 6. And the empty ship: how many seats to Bristol (sailing `3`) did this card hold on 17 November, all `hold` lines together?

Now the empty ship. A **hold** keeps seats for somebody who is filling in the form. Six requests, seven seconds apart, and no order after them. Nobody had to pay, and nobody else could buy.

- `grep hold /var/log/ticketdesk/app.log`
- Add up the seats for card `FC-2044` and sailing 3.

**Answer:** `180`

## Think, then write

### 7. `RULES.md` has four rules, and the program keeps all of them. Rule 4 says that seats are held. What does it forget to say: how many, and for how ...?

Read the rules like somebody who wants to cheat. Every rule says what people **may** do. None says what must **not** happen. A misuse case turns a rule round: "Somebody holds seats, and never buys." Then you see at once what is missing: a number, and a time.

- `cat RULES.md`, rule 4.
- The ship was blocked for the whole evening. What would have opened it again?

**Answer:** `long`

### 8. Repair 1: the total comes from the price list of the server, whatever the visitor sends

The repair is short, because the server has the price already: `found.price`, from its own list. The field of the visitor is not checked, not compared, not cleaned. It is not read at all. What you do not read cannot cheat you.

```
patch -p0 <<'EOF'
--- server.js
+++ server.js
@@ -60,3 +60,3 @@
 app.post('/api/orders', cardRequired, (req, res) => {
-  const { sailing, seats, price, voucher } = req.body ?? {};
+  const { sailing, seats, voucher } = req.body ?? {};
   const found = sailings.find((s) => s.number === sailing);
@@ -65,3 +65,3 @@
 
-  let total = price * seats;
+  let total = found.price * seats; // from our own list
   if (voucher && Object.hasOwn(vouchers, voucher)) {
EOF
sudo systemctl restart ticketdesk
```

### 9. Repair 2: `seats` must be a whole number from 1 to 9. Everything else gets the status `400`

Do not list the wrong numbers. Say which ones are right: whole, at least 1, at most 9. `Number.isInteger` also refuses texts, lists and `null`, because it does not convert anything. Both functions that take seats need the check, so write it once.

```
patch -p0 <<'EOF'
--- server.js
+++ server.js
@@ -30,2 +30,4 @@
 
+const seatsOk = (n) => Number.isInteger(n) && n >= 1 && n <= 9;
+
 function cardRequired(req, res, next) {
@@ -63,2 +65,3 @@
   if (!found) return res.status(404).json({ error: 'There is no such ferry.' });
+  if (!seatsOk(seats)) return res.status(400).json({ error: 'Please choose 1 to 9 seats.' });
   if (seats > free(found)) return res.status(409).json({ error: 'Not enough seats.' });
EOF
sudo systemctl restart ticketdesk
```

### 10. Repair 3: remember who has used a voucher. The second time, the full price counts

Rule 2 says "a voucher gives 10 percent less", and the comment in the code says "one time for each customer". Nobody has written the line that remembers it. The memory belongs to the **card**, not to the session. A new session costs nothing.

```
patch -p0 <<'EOF'
--- server.js
+++ server.js
@@ -69,3 +69,4 @@
   let total = found.price * seats; // from our own list
-  if (voucher && Object.hasOwn(vouchers, voucher)) {
+  const used = orders.some((o) => o.card === req.session.card && o.voucher === voucher);
+  if (voucher && Object.hasOwn(vouchers, voucher) && !used) {
     total = total * (1 - vouchers[voucher] / 100);
EOF
sudo systemctl restart ticketdesk
```

### 11. Repair 4: a customer holds at most 9 seats of a ferry, and a hold ends after 15 minutes

Everything that is free of charge and scarce needs two limits: how many, and how long. Count what this customer already holds, not only what he asks for now. Otherwise he comes twelve times. And a hold that is too old does not count any more.

```
patch -p0 <<'EOF'
--- server.js
+++ server.js
@@ -26,3 +26,3 @@
   const sold = orders.filter((o) => o.sailing === sailing.number).reduce((sum, o) => sum + o.seats, 0);
-  const held = holds.filter((h) => h.sailing === sailing.number).reduce((sum, h) => sum + h.seats, 0);
+  const held = holds.filter((h) => h.sailing === sailing.number && h.until > Date.now()).reduce((sum, h) => sum + h.seats, 0);
   return sailing.seats - sold - held;
@@ -55,4 +55,7 @@
   if (!found) return res.status(404).json({ error: 'There is no such ferry.' });
+  if (!seatsOk(seats)) return res.status(400).json({ error: 'Please choose 1 to 9 seats.' });
+  const mine = holds.filter((h) => h.card === req.session.card && h.sailing === sailing && h.until > Date.now()).reduce((sum, h) => sum + h.seats, 0);
+  if (mine + seats > 9) return res.status(409).json({ error: 'You can hold 9 seats at most.' });
   if (seats > free(found)) return res.status(409).json({ error: 'Not enough seats.' });
-  holds.push({ card: req.session.card, sailing, seats });
+  holds.push({ card: req.session.card, sailing, seats, until: Date.now() + 15 * 60 * 1000 });
   log('hold', { card: req.session.card, sailing, seats });
EOF
sudo systemctl restart ticketdesk
```

## Prove it

### 12. Prove it by hand: the order with your own price once more. The shop asks for the right total, or refuses

Do what the attacker did, once more. The order may even succeed: he gets two seats, for the full price. That is a good repair, too, because the lie has no effect any more.

```
curl -s -c j --json '{"card":"FC-1007","pin":"4410"}' https://ticketdesk.harbourline.lab/api/login
curl -s -b j --json '{"sailing":1,"seats":2,"price":0.01}' https://ticketdesk.harbourline.lab/api/orders
```

### 13. Run `retest`. All 16 cases must pass

One thing is left to do at work: write the new rules into `RULES.md`. The next programmer, or the next agency, reads the rules, and not your thoughts. And delete the test account with the PIN 0000.

```
retest
```
