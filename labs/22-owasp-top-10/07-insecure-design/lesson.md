# A06: Insecure design

## What you'll learn
- Why a program without errors can still be easy to cheat
- How to find misuse cases before an attacker does
- Which decisions never belong into the browser
- How to set limits: per customer, in number and in time

## A rule that is missing
Most categories of the OWASP Top 10 are about a mistake in the work: a line was forgotten, a setting is wrong. **Insecure design** is about the plan. The program does what the plan says, and the plan has a hole. Perfect code cannot repair it.

| Plan | What nobody wrote down |
|---|---|
| "A voucher gives 10 percent less" | ... once for each customer |
| "Seats are held while somebody fills in the form" | ... at most 9, and at most 15 minutes |
| "Forgotten your password? Answer a question" | ... the answers stand on social networks |
| "The page sends the price" | ... and the page belongs to the visitor |

The category is new since 2021. In 2025 it is number 6. No scanner finds such mistakes, because no scanner knows your business.

OWASP has names for such attacks on the plan itself. When bots reserve all seats or all goods and never buy, it is called **denial of inventory**. Shops, airlines and ticket sellers know it well. The pages work as planned. Only nobody has asked what happens if somebody does this a thousand times.

## The visitor decides too much
Everything in the browser belongs to the visitor: HTML, JavaScript, hidden fields, disabled buttons, `min` and `max`. He can change all of it, or send his own request with curl. So sort the fields of every form:

| Kind | Example | Who decides |
|---|---|---|
| A wish | ferry, number of seats, voucher | the visitor, and the server checks it |
| A fact | price, discount, role, customer number, date | the server alone |

A fact is not checked, it is **not read** from the request at all:
```js
const { sailing, seats, voucher } = req.body ?? {};   // no price
let total = found.price * seats;                      // from our own list
```
JavaScript in the page may calculate a total, so that the customer sees it at once. That is comfort, and no protection.

## Numbers that nobody thought of
Ask for each number: what if it is 0, negative, not whole, huge, a text, or missing? Then write down which ones are **right**:
```js
const seatsOk = (n) => Number.isInteger(n) && n >= 1 && n <= 9;
if (!seatsOk(seats)) return res.status(400).json({ error: 'Please choose 1 to 9 seats.' });
```
`Number.isInteger("2")` is `false`. That is good: do not repair strange input, refuse it. In Python: `isinstance(n, int) and not isinstance(n, bool) and 1 <= n <= 9`.

Money is a topic of its own. Floating-point numbers cannot hold 0.10 exactly. Real shops calculate in cents, with whole numbers, or with `Decimal` in Python.

## The trace in the log
Cheating looks like normal use. There is no error and no strange sign. You find it only in the log of the application, when it writes the facts of the business: who, what, how many, for how much. One line of JSON for each event is easy to search with `jq`:
```bash
jq -c 'select(.event == "order" and .total < 0)' app.log
jq -s '[.[] | select(.event == "hold" and .sailing == 3) | .seats] | add' app.log
```
`-s` reads all lines into one list, so that `add` can build a sum. Numbers that make no sense are the best alarms of a shop: a total below zero, a discount above 50 percent, one customer with 180 seats.

## Misuse cases
A **use case** says what somebody may do. A **misuse case** says what somebody does in order to cheat. Take each function, and ask:

1. What if he does it 1,000 times?
2. What if he sends a number that makes no sense?
3. What if he leaves out a step, or does the steps in another order?
4. What if he does it for somebody else?
5. What if he begins and never finishes?
6. Which of the facts that we use come from him?

This is the small form of **threat modelling**. The big form has four questions, too: What are we building? What can go wrong? What are we going to do about it? Did we do a good job? A drawing on a whiteboard and one hour with developers, sellers and somebody from security find more than a week of tests after the launch.

Write the result down as rules with "must not": "One customer must not hold more than 9 seats of a ferry." Such a sentence can be programmed, and it can be tested.

## Remember what has happened
Many rules need a memory: used vouchers, orders already paid, codes already entered. Where does it belong? Not into the session, because a new session is free. Bind it to something that is not free: the customer, the card, the payment. The list of orders often knows it already:
```js
const used = orders.some((o) => o.card === req.session.card && o.voucher === voucher);
```
In a database, a rule like `UNIQUE (card, voucher)` is even safer. It also holds when two requests arrive in the same moment. Such a double request is called a **race condition**, and a check in the program alone can lose this race.

## Limits in number and in time
What is scarce and costs nothing will be hoarded. Give it two limits:
```js
const mine = holds.filter((h) => h.card === req.session.card && h.sailing === sailing && h.until > Date.now())
                  .reduce((sum, h) => sum + h.seats, 0);
if (mine + seats > 9) return res.status(409).json({ error: 'You can hold 9 seats at most.' });
holds.push({ card: req.session.card, sailing, seats, until: Date.now() + 15 * 60 * 1000 });
```
Count what the customer **already has**, not only what he asks for now. Store the end of the hold and compare it with the clock. Then no timer can get lost.

The same thinking protects a sign-in (tries per hour, lab 8), a mail form (mails per day) and every function that costs money for each call.

## The application of this lab
It is written in JavaScript with **Express**, a small framework for Node.js. `app.post('/api/orders', ...)` binds an address to a function. `req.body` is the JSON of the visitor, `res.status(400).json({...})` is an answer. The orders are only in memory here, so a restart empties the list. A real shop has a database.
```bash
node --check server.js                 # typing errors
sudo systemctl restart ticketdesk
journalctl -u ticketdesk -n 20         # if it does not start
```

## Prove it
Test the rules, not only the functions: one test for each "must not". And test the honest customer: 2 seats cost 48.00, the first voucher counts, Owen has his own. Rules that annoy honest people do not live long.

## Walkthrough
1. Sign in with the ferry card, buy 2 seats to Leith.
2. `DevTools`, `Network`, `orders`, `Payload`.
3. Sign in with curl, send an order with `"price":0.01`.
4. The same with `"seats":-3,"price":24`.
5. `jq -c 'select(.total < 0)' /var/log/ticketdesk/app.log`
6. Add up the `hold` lines for sailing 3.
7. `cat RULES.md`
8. `found.price * seats`
9. `Number.isInteger`, from 1 to 9, in both functions.
10. Look into `orders` for a used voucher.
11. Count the seats of this card, and give each hold an end.
12. Send the cheap order again.
13. `retest`

## Further reading
- [OWASP Top 10:2025, A06 Insecure Design](https://owasp.org/Top10/2025/A06_2025-Insecure_Design/)
- [OWASP Cheat Sheet: Threat Modeling](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html)
- [Threat Modeling Manifesto](https://www.threatmodelingmanifesto.org/)
- [OWASP: Automated Threats to Web Applications](https://owasp.org/www-project-automated-threats-to-web-applications/)
