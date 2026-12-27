# Checks in the page protect nothing

## What you'll learn
- What checks in the browser are for, and what they are not for
- Four ways around them
- Which values a server may believe
- How to write the rules on the server and test them

## Help and protection
A form says "Between 1 and 10 pieces, please" while you are still typing. That is good: you do not have to wait for the server. But it is **help**, not protection. The check runs in your browser, on your computer, and it does what you want.

Between the page and the server there is only a request. The server gets a text. It cannot see whether this text came from its own page, from the console, from a proxy or from curl.

| | Check in the page | Check on the server |
|---|---|---|
| Purpose | Quick help | Protection |
| Who decides whether it runs | The visitor | The company |
| Needed | Good to have | **Always** |

When the rule exists only in the page, the weakness is called **client-side enforcement of server-side security**, CWE-602.

## Find the checks
1. Do something that is forbidden, with Network open. **No request, but a message?** Then the page has decided alone.
2. Search in all files for the text of the message.
3. Read the function around it. There are the exact limits, and often some more rules that you did not know.
4. Look for names such as `role`, `isAdmin`, `premium`, `hidden`, `disabled`, `voucher`.

## Four ways around them
| Way | How | Good for |
|---|---|---|
| Console | `fetch('/api/orders', { method: 'POST', ... })` | One quick request, with your session |
| Change the page | Take away `hidden`, change a variable, `user.role = 'lead'` | Making hidden parts visible |
| Debugger | A breakpoint behind the check, change the value in Scope | When the page calculates a lot, for example signatures |
| Outside | curl, or an intercepting proxy | Everything else, and repeating |

The request for the console:

```
const r = await fetch('/api/orders', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ item: 'rope', pieces: 50, total: 725 }),
});
await r.json()
```

The same with curl:

```
curl -s https://orders.harbourline.lab/api/orders \
  -H 'Content-Type: application/json' \
  -d '{"item":"rope","pieces":50,"total":725}'
```

What testers try: more than the limit, 0, negative numbers, fractions, a text in place of a number, a missing field, a field more than there should be.

## Secrets in the page
The voucher code is spelled backwards. Others use Base64, or a hash, or cut the text into pieces. It does not matter. The page must be able to check the code, so everything that is needed is in the page. You can read it, or stop the program at the line in which it compares.

## What may a server believe?
| Value | Who wrote it | Believe it? |
|---|---|---|
| Every field in the body, also hidden ones | The visitor | No |
| The address and its parameters | The visitor | No |
| Headers, also `User-Agent`, `Referer`, `X-Forwarded-For` | The visitor, or a proxy | No |
| A price, a total, a discount in the request | The visitor | No, look it up yourself |
| A role in the request | The visitor | **Never** |
| The user behind the session | The server | Yes |
| The price in the own database | The server | Yes |

"Not believe" means: check it, or better, do not even ask for it. The server knows its prices. It does not need the visitor for that.

The browser may send **what** somebody wants. **Who** he is and **whether** he may do it, the server finds out by itself. The first belongs to authentication, the second to authorisation. Missing authorisation, called broken access control, is number one in the OWASP Top 10.

## Write the rule on the server
Say what is **allowed**, and refuse the rest:

```
function check(order) {
  if (!Object.hasOwn(PRICES, order.item)) return 'unknown item';
  if (!Number.isInteger(order.pieces) || order.pieces < 1 || order.pieces > 10) {
    return 'between 1 and 10 pieces';
  }
  return null;
}
```

- `Number.isInteger` is false for texts, for fractions, for `undefined` and `NaN`. One word covers four cases.
- `Object.hasOwn(PRICES, x)` instead of `PRICES[x]`: every object has built-in names such as `toString`, and a visitor could ask for these.
- `who?.role`: somebody who is not signed in is `null`.

Then **test** it, with good and with bad values, also after every later change. In this lab the command `rules-test` does it. It calls your functions with a list of orders, and says what is wrong. In a real project such tests run automatically.

The checks in the page stay. Honest people like them.

## Walkthrough
1. Open Network, type 50, press Order. Compare the list before and after.
2. Search for "Between 1 and 10" in `order.js`.
3. Send the request from "Four ways around them".
4. Read `goodVoucher`. Or run its line in the console.
5. The same request, with `item: 'coat', pieces: 1, total: 1`.
6. `document.querySelector('#lead').hidden = false`
7. In the console `user.role = 'lead'` works, because `const` only protects the name. Then press the button.
8. Read the last listener in `order.js`.
9. `nano ~/orders/server/rules.js`, or the editor. The line with `Number.isInteger` belongs into `check`. Then `rules-test`.
10. `const sum = PRICES[order.item] * order.pieces;`, then the percent from `VOUCHERS`.
11. `return who?.role === 'lead';`
12. Repeat steps 3 and 7.

## Further reading
- [OWASP Input Validation Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html)
- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- [CWE-602: Client-side enforcement of server-side security](https://cwe.mitre.org/data/definitions/602.html)
- [MDN: Client-side form validation](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Form_validation)
