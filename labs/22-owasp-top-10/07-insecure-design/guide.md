# The shop that keeps its rules
## buy > A rule that is missing
Before you look for holes, see how the shop is meant. The page shows the price, multiplies nothing, and sends an order. Everything looks fine, and for an honest customer it is.
? Ferry card `FC-1007`, PIN `4410`, then `Sign in`.
? Choose `Leith 14:20`, 2 seats, no voucher, and press `Buy`.
? The page says: Order 5001: 2 seats for 48.00.
~ if sentLike(/api\/login 401/): Card or PIN is wrong. It is `FC-1007` and `4410`.
~ if sentLike(/api\/orders 401/): You are not signed in. Sign in with the card first.
~ if sentLike(/api\/orders 201/): That was an order, but not the right one. Take Leith, 2 seats, and no voucher.
## field > The visitor decides too much
Look behind the button. The page sends four facts to the server. Three of them are wishes: which ferry, how many seats, which voucher. One of them is no wish. It is a fact that the server knows better than anybody else.
? `DevTools`, `Network`, click the line `orders`, then the tab `Payload`.
? Without DevTools: look into `public/shop.js`, at the line with `/api/orders`.
? The field is **price**.
~ ans seats: The customer must say how many seats he wants. What should he not decide?
~ ans sailing: The customer must choose his ferry. What should he not decide?
~ ans total: This one comes back in the answer. What does the browser send?
## cheap > The visitor decides too much
For an attacker the page is only a suggestion. He sends what he likes. The programmers trusted `shop.js`, because they have written it. But it runs on the computer of the visitor, and there it belongs to him.
? Sign in with a cookie jar: `curl -c j --json '{"card":"FC-1007","pin":"4410"}' https://ticketdesk.harbourline.lab/api/login`
? Then the order with `-b j`, and a price of your own.
? `curl -b j --json '{"sailing":1,"seats":2,"price":0.01}' https://ticketdesk.harbourline.lab/api/orders`
! curl -s -c j --json '{"card":"FC-1007","pin":"4410"}' https://ticketdesk.harbourline.lab/api/login
! curl -s -b j --json '{"sailing":1,"seats":2,"price":0.01}' https://ticketdesk.harbourline.lab/api/orders
~ if handLike(/^POST \/api\/orders [\s\S]*=>\nHTTP\/\S+ 401/): The session is missing. Sign in with `-c j`, and send the order with `-b j`.
~ if handLike(/^POST \/api\/orders [\s\S]*=>\nHTTP\/\S+ 400/): The text is no correct JSON. Names and texts need double quotes, and the whole thing single quotes outside.
~ prog curl
## minus > Numbers that nobody thought of
The programmers thought of 1, 2 and 9 seats. Attackers think of 0, of -3, of 1.5 and of 999999. For arithmetic, a negative number is a number like every other. For a shop it means: we pay the customer.
? The same command, with `"seats":-3` and `"price":24`.
? Read `total` in the answer.
? It is **-72**.
~ ans 72: Look at the sign in front of the number.
~ ans -3: These are the seats. What does `total` say?
~ prog curl
## card > The trace in the log
A scanner does not find this. No signature, no strange sign, no error: only orders that make no sense. You need the log of the application itself, because the access log shows only that somebody sent an order. This shop writes one line of JSON for each event.
? `grep '"event":"order"' /var/log/ticketdesk/app.log`
? Look for a minus. With jq: `jq -c 'select(.total < 0)' /var/log/ticketdesk/app.log`. Your own order is there, too.
? It is **FC-2044**, a test account that the web agency has left behind, with the PIN 0000.
~ ans fc-1007: That is your own test. Look at the lines of 17 November.
~ prog jq
## held > The trace in the log
Now the empty ship. A **hold** keeps seats for somebody who is filling in the form. Six requests, seven seconds apart, and no order after them. Nobody had to pay, and nobody else could buy.
? `grep hold /var/log/ticketdesk/app.log`
? Add up the seats for card `FC-2044` and sailing 3.
? Six times 30 is **180**, the whole ship.
~ ans 30: That is one of the holds. How many are there?
~ ans 6: That is the number of holds. How many seats does each one have?
~ prog jq
# Think, then write
## rule > Misuse cases
Read the rules like somebody who wants to cheat. Every rule says what people **may** do. None says what must **not** happen. A misuse case turns a rule round: "Somebody holds seats, and never buys." Then you see at once what is missing: a number, and a time.
? `cat RULES.md`, rule 4.
? The ship was blocked for the whole evening. What would have opened it again?
? The rule does not say for how **long**.
~ ans many: That is the first half, and it stands in the question already. What is the second?
~ ans much: Think of the evening on which nobody could buy. When should a hold end?
## price > The visitor decides too much
The repair is short, because the server has the price already: `found.price`, from its own list. The field of the visitor is not checked, not compared, not cleaned. It is not read at all. What you do not read cannot cheat you.
? The line is `let total = price * seats;`
? Change it to `let total = found.price * seats;`, and take `price` out of the line with `req.body`.
? `sudo systemctl restart ticketdesk`. If it does not start: `node --check server.js` finds typing errors.
! patch -p0 <<'EOF'
! --- server.js
! +++ server.js
! @@ -60,3 +60,3 @@
!  app.post('/api/orders', cardRequired, (req, res) => {
! -  const { sailing, seats, price, voucher } = req.body ?? {};
! +  const { sailing, seats, voucher } = req.body ?? {};
!    const found = sailings.find((s) => s.number === sailing);
! @@ -65,3 +65,3 @@
!  
! -  let total = price * seats;
! +  let total = found.price * seats; // from our own list
!    if (voucher && Object.hasOwn(vouchers, voucher)) {
! EOF
! sudo systemctl restart ticketdesk
~ if srcLike(ticketdesk, server.js, /price\s*!==?\s*found\.price|found\.price\s*!==?\s*price/) && open(ticketdesk, F1): To compare works, but then an order without a price fails. Do not read the price of the visitor at all.
~ if srcLike(ticketdesk, public/shop.js, /price: 0|\/\/ price/): This is the page in the browser. The repair belongs into `server.js`.
~ if srcLike(ticketdesk, server.js, /found\.price \* seats/) && open(ticketdesk, F1): The line is right. Restart the service. If that does not help: `journalctl -u ticketdesk -n 20`
## seats > Numbers that nobody thought of
Do not list the wrong numbers. Say which ones are right: whole, at least 1, at most 9. `Number.isInteger` also refuses texts, lists and `null`, because it does not convert anything. Both functions that take seats need the check, so write it once.
? A small function: `const seatsOk = (n) => Number.isInteger(n) && n >= 1 && n <= 9;`
? In `/api/orders`, and in `/api/holds` as well: `if (!seatsOk(seats)) return res.status(400).json({ error: 'Please choose 1 to 9 seats.' });`
? The check stands before the seats are used for the first time.
! patch -p0 <<'EOF'
! --- server.js
! +++ server.js
! @@ -30,2 +30,4 @@
!  
! +const seatsOk = (n) => Number.isInteger(n) && n >= 1 && n <= 9;
! +
!  function cardRequired(req, res, next) {
! @@ -63,2 +65,3 @@
!    if (!found) return res.status(404).json({ error: 'There is no such ferry.' });
! +  if (!seatsOk(seats)) return res.status(400).json({ error: 'Please choose 1 to 9 seats.' });
!    if (seats > free(found)) return res.status(409).json({ error: 'Not enough seats.' });
! EOF
! sudo systemctl restart ticketdesk
~ if srcLike(ticketdesk, server.js, /parseInt\(seats|Number\(seats/): To convert makes a right number out of strange input. Refuse it: `Number.isInteger(seats)`.
~ if srcLike(ticketdesk, server.js, /seats < 1|seats <= 0/) && open(ticketdesk, F2): Think of 1.5 and of the text "2", too. `Number.isInteger(seats)` refuses both.
~ if srcLike(ticketdesk, server.js, /isInteger/) && open(ticketdesk, F2): `retest ticketdesk F2` says which number still passes.
## voucher > Remember what has happened
Rule 2 says "a voucher gives 10 percent less", and the comment in the code says "one time for each customer". Nobody has written the line that remembers it. The memory belongs to the **card**, not to the session. A new session costs nothing.
? You need no new list: `orders` knows card and voucher of each order.
? `const used = orders.some((o) => o.card === req.session.card && o.voucher === voucher);`
? Then `if (voucher && Object.hasOwn(vouchers, voucher) && !used) {`
! patch -p0 <<'EOF'
! --- server.js
! +++ server.js
! @@ -69,3 +69,4 @@
!    let total = found.price * seats; // from our own list
! -  if (voucher && Object.hasOwn(vouchers, voucher)) {
! +  const used = orders.some((o) => o.card === req.session.card && o.voucher === voucher);
! +  if (voucher && Object.hasOwn(vouchers, voucher) && !used) {
!      total = total * (1 - vouchers[voucher] / 100);
! EOF
! sudo systemctl restart ticketdesk
~ if srcLike(ticketdesk, server.js, /req\.session\.\w*([vV]oucher|[uU]sed)/): The session is the wrong place. Who signs in again, starts with an empty one. Look into `orders`.
~ if srcLike(ticketdesk, server.js, /delete vouchers/): Now the voucher is gone for all customers. Owen still wants to use his.
~ if srcLike(ticketdesk, server.js, /used/) && open(ticketdesk, F3): `retest ticketdesk F3` names the case that fails.
## hold > Limits in number and in time
Everything that is free of charge and scarce needs two limits: how many, and how long. Count what this customer already holds, not only what he asks for now. Otherwise he comes twelve times. And a hold that is too old does not count any more.
? Put the end of the hold into the list: `until: Date.now() + 15 * 60 * 1000`.
? In `free()`: count only holds with `h.until > Date.now()`.
? In `/api/holds`: first `if (!seatsOk(seats)) return ...`. Then add up `mine`, the seats that this card holds of this ferry, and refuse if `mine + seats > 9`.
! patch -p0 <<'EOF'
! --- server.js
! +++ server.js
! @@ -26,3 +26,3 @@
!    const sold = orders.filter((o) => o.sailing === sailing.number).reduce((sum, o) => sum + o.seats, 0);
! -  const held = holds.filter((h) => h.sailing === sailing.number).reduce((sum, h) => sum + h.seats, 0);
! +  const held = holds.filter((h) => h.sailing === sailing.number && h.until > Date.now()).reduce((sum, h) => sum + h.seats, 0);
!    return sailing.seats - sold - held;
! @@ -55,4 +55,7 @@
!    if (!found) return res.status(404).json({ error: 'There is no such ferry.' });
! +  if (!seatsOk(seats)) return res.status(400).json({ error: 'Please choose 1 to 9 seats.' });
! +  const mine = holds.filter((h) => h.card === req.session.card && h.sailing === sailing && h.until > Date.now()).reduce((sum, h) => sum + h.seats, 0);
! +  if (mine + seats > 9) return res.status(409).json({ error: 'You can hold 9 seats at most.' });
!    if (seats > free(found)) return res.status(409).json({ error: 'Not enough seats.' });
! -  holds.push({ card: req.session.card, sailing, seats });
! +  holds.push({ card: req.session.card, sailing, seats, until: Date.now() + 15 * 60 * 1000 });
!    log('hold', { card: req.session.card, sailing, seats });
! EOF
! sudo systemctl restart ticketdesk
~ if srcLike(ticketdesk, server.js, /until/) && open(ticketdesk, F4): `retest ticketdesk F4` names the case. Think of both places: `free()` must ignore old holds, and `/api/holds` must count the seats of this card.
~ if srcLike(ticketdesk, server.js, /setTimeout/): This works, and `retest` accepts it. But a restart forgets all timers, and with a database the list stays. It is better to store the end of each hold, and to compare it with the clock.
# Prove it
## again > Prove it
Do what the attacker did, once more. The order may even succeed: he gets two seats, for the full price. That is a good repair, too, because the lie has no effect any more.
? The restart has ended all sessions. Sign in again with `-c j`.
? Send the order with `"price":0.01` again.
? The answer says `"total":48`.
! curl -s -c j --json '{"card":"FC-1007","pin":"4410"}' https://ticketdesk.harbourline.lab/api/login
! curl -s -b j --json '{"sailing":1,"seats":2,"price":0.01}' https://ticketdesk.harbourline.lab/api/orders
~ if sinceLike(price, /api\/orders 401/): The session ended with the restart. Sign in again first.
~ prog curl
## retest > Prove it
One thing is left to do at work: write the new rules into `RULES.md`. The next programmer, or the next agency, reads the rules, and not your thoughts. And delete the test account with the PIN 0000.
? Type `retest`.
? For one finding: `retest ticketdesk F4`.
! retest
~ if retested(ticketdesk) && open(ticketdesk, F1): F1 fails. Where does the total come from?
~ if retested(ticketdesk) && open(ticketdesk, F2): F2 fails. Which numbers are allowed?
~ if retested(ticketdesk) && open(ticketdesk, F3): F3 fails. Who has used the voucher already?
~ if retested(ticketdesk) && open(ticketdesk, F4): F4 fails. How many seats, and for how long?
