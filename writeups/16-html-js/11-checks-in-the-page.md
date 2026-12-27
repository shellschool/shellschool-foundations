# Checks in the page protect nothing

The order desk checks everything, and all of it in your browser. You find the rules, walk around each of them in a different way, delete all orders as a member of the crew, and then write the rules where they belong. On the server.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/16-html-js/11-checks-in-the-page) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Who refuses?

### 1. Order **50** ropes in the page. It refuses. Did the browser send a request to `/api/orders`? Look at Network

The first question of every test of a form: who says no? If no request goes out, the server has never heard of your 50 ropes. The page decided alone.

- Open DevTools, Network. Then type 50 into Pieces and press Order.
- Is there a new line in the list? The message in the page came from somewhere else.

**Answer:** `no`

### 2. So the refusal comes from the page itself. In which line of `order.js` is the number of pieces compared with 10?

A message on the page is a perfect search word. Behind it you find the rule, with its exact limits.

- Search in all files for `Between 1 and 10`, or open `js/order.js` in Sources.
- The condition stands one line above the message.

**Answer:** `15`

### 3. Order 50 ropes anyway. Send the request yourself, with the console or with `curl`

The server only sees requests. Whether they come from the button or from you, it cannot tell. The field names stand in `order.js`.

```
curl -s https://orders.harbourline.lab/api/orders -H 'Content-Type: application/json' -d '{"item":"rope","pieces":50,"total":725}'
```

### 4. The voucher is written backwards, so that nobody finds it. What is it?

Written backwards is not hidden. You can turn the text around in your head, or let the page do it: run the line in the console.

- In `order.js` look at the function `goodVoucher`.
- `'02SDNEIRF'.split('').reverse().join('')`

**Answer:** `FRIENDS20`

## Without permission

### 5. Who calculates the price? Order one **coat**, and pay **1** pound for it

The page multiplies and sends the result. If the server takes this number as it is, the customer decides on the price.

```
curl -s https://orders.harbourline.lab/api/orders -H 'Content-Type: application/json' -d '{"item":"coat","pieces":1,"total":1}'
```

### 6. The page has a part for shift leaders. Make it appear

For the crew this part is only hidden. It is in the HTML of everybody. You know two or three ways to show it.

- `document.querySelector('#lead').hidden = false`, or take the attribute away in Elements.

### 7. Now delete all orders, although you are only crew. The server must say yes

The button is visible now. If the server says no, look at what the page sends with it. You can change that, too.

```
curl -s https://orders.harbourline.lab/api/orders/clear -H 'Content-Type: application/json' -d '{"role":"lead"}'
```

### 8. Which value in the request did the server believe, so that it let you do that?

The visitor writes into the request who he is, and the server believes it. That is as if the doorman asked "are you the boss?" and took every yes.

- Look at the body of the last request, in Network, Payload.
- There is only one field in it.

**Answer:** `role`

## Rules where they belong

### 9. Now the server. In `~/orders/server/rules.js`, let `check` refuse everything that is not a whole number from 1 to 10

Now you are the author. Say what is allowed, and refuse everything else. Do not collect forbidden values one by one: you will forget one.

```
sed -i 's/^  return null;/  if (!Number.isInteger(order.pieces) || order.pieces < 1 || order.pieces > 10) return "between 1 and 10 pieces";\n  return null;/' ~/orders/server/rules.js
rules-test
```

### 10. Let `total` calculate the price from `PRICES`, with 20 percent off for the right voucher. It must not look at `order.total`

The server has the list of prices, so it needs no price from outside. The visitor only says what he wants and how many.

```
sed -i "s/^  return order.total;/  const sum = PRICES[order.item] * order.pieces;\n  const off = Object.hasOwn(VOUCHERS, order.voucher) ? VOUCHERS[order.voucher] : 0;\n  return sum * (1 - off \/ 100);/" ~/orders/server/rules.js
rules-test
```

### 11. Repair `mayClear`. The server knows who is signed in: `who`

`order` comes from the visitor, `who` comes from the server's own session. Only one of the two may decide.

```
sed -i "s/^  return order.role === 'lead';/  return who?.role === 'lead';/" ~/orders/server/rules.js
rules-test
```

### 12. The proof: attack once more. An order of 50 pieces must give **422**, and deleting all orders **403**

A repair counts only when the old attack fails. Send both requests again, exactly as before. The page is not touched, and it does not matter any more what somebody does in it.

```
curl -s https://orders.harbourline.lab/api/orders -H 'Content-Type: application/json' -d '{"item":"rope","pieces":50,"total":725}'
curl -s https://orders.harbourline.lab/api/orders/clear -H 'Content-Type: application/json' -d '{"role":"lead"}'
```
