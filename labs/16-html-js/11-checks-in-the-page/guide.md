# Who refuses?
## try > Find the checks
The first question of every test of a form: who says no? If no request goes out, the server has never heard of your 50 ropes. The page decided alone.
? Open DevTools, Network. Then type 50 into Pieces and press Order.
? Is there a new line in the list? The message in the page came from somewhere else.
? No request was sent. The answer is **no**.
~ ans yes: The lines in the list are from loading the page. Clear the list with the button at its left, and try again.
## line > Find the checks
A message on the page is a perfect search word. Behind it you find the rule, with its exact limits.
? Search in all files for `Between 1 and 10`, or open `js/order.js` in Sources.
? The condition stands one line above the message.
? It is line **15**.
~ ans 16: That is the message. The comparison stands one line above.
~ ans 14: Here the function begins. The comparison is on the next line.
## fifty > Four ways around them
The server only sees requests. Whether they come from the button or from you, it cannot tell. The field names stand in `order.js`.
? In the console: `await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ item: 'rope', pieces: 50, total: 725 }) })`
? With curl: `-d` and the JSON, and the header `Content-Type: application/json`.
! curl -s https://orders.harbourline.lab/api/orders -H 'Content-Type: application/json' -d '{"item":"rope","pieces":50,"total":725}'
~ if rawLike(/^POST \/api\/orders [\s\S]*HTTP\/\S+ 422/): The server knows only `rope`, `coat` and `lamp` as `item`.
~ if rawLike(/^POST \/api\/orders [\s\S]*HTTP\/\S+ 400/): The body is not valid JSON. Names and texts need double quotes.
~ prog curl
## voucher > Secrets in the page
Written backwards is not hidden. You can turn the text around in your head, or let the page do it: run the line in the console.
? In `order.js` look at the function `goodVoucher`.
? `'02SDNEIRF'.split('').reverse().join('')`
? The voucher is **FRIENDS20**.
~ ans 02SDNEIRF: That is how it stands in the file. Read it from the back.
# Without permission
## pound > What may a server believe?
The page multiplies and sends the result. If the server takes this number as it is, the customer decides on the price.
? The field is called `total`. The answer says under `pay` what you have to pay.
? `curl -s https://orders.harbourline.lab/api/orders -H 'Content-Type: application/json' -d '{"item":"coat","pieces":1,"total":1}'`
! curl -s https://orders.harbourline.lab/api/orders -H 'Content-Type: application/json' -d '{"item":"coat","pieces":1,"total":1}'
~ if rawLike(/^POST \/api\/orders [\s\S]*"coat"[\s\S]*HTTP\/\S+ 201/): The order arrived, but not for 1 pound. The field `total` must be `1`.
~ if rawLike(/^POST \/api\/orders [\s\S]*"rope"[\s\S]*"pay": "1.00"/): One pound for ropes, well done. Now the same with a `coat`.
~ prog curl
## lead > Four ways around them
For the crew this part is only hidden. It is in the HTML of everybody. You know two or three ways to show it.
? `document.querySelector('#lead')` is the box. It has the attribute `hidden`.
? `document.querySelector('#lead').hidden = false`, or take the attribute away in Elements.
~ if con.error ~ /null/: Nothing fits that selector. The id is `lead`.
## clear > What may a server believe?
The button is visible now. If the server says no, look at what the page sends with it. You can change that, too.
? The listener sends `user.role`. `user` is a variable of the page: type `user` into the console.
? `user.role = 'lead'`, then press **Delete all orders**.
? Or directly: `curl -s https://orders.harbourline.lab/api/orders/clear -H 'Content-Type: application/json' -d '{"role":"lead"}'`
! curl -s https://orders.harbourline.lab/api/orders/clear -H 'Content-Type: application/json' -d '{"role":"lead"}'
~ if sentLike(/POST \S*\/api\/orders\/clear 403/): The server said no, because the request says that you are crew. Look into the body of this request in Network.
~ prog curl
## believe > What may a server believe?
The visitor writes into the request who he is, and the server believes it. That is as if the doorman asked "are you the boss?" and took every yes.
? Look at the body of the last request, in Network, Payload.
? There is only one field in it.
? The server believed the **role**.
~ ans user: That is the variable in the page. In the request there is one of its values. Which name does it have?
# Rules where they belong
## pieces > Write the rule on the server
Now you are the author. Say what is allowed, and refuse everything else. Do not collect forbidden values one by one: you will forget one.
? Open `~/orders/server/rules.js` in the editor. The new line belongs into `check`, before `return null;`.
? `Number.isInteger(order.pieces)` is only true for whole numbers.
? `if (!Number.isInteger(order.pieces) || order.pieces < 1 || order.pieces > 10) return 'between 1 and 10 pieces';` Save, then run `rules-test` in the terminal.
! sed -i 's/^  return null;/  if (!Number.isInteger(order.pieces) || order.pieces < 1 || order.pieces > 10) return "between 1 and 10 pieces";\n  return null;/' ~/orders/server/rules.js
! rules-test
~ if has(/home/learner/orders/server/rules.js, /pieces/): There is a rule for the pieces. `rules-test` shows which values still slip through.
~ cmd /^rules-test/: Look at the lines with FAIL below `check()`. Each one names a value that your rule must refuse.
## total > Write the rule on the server
The server has the list of prices, so it needs no price from outside. The visitor only says what he wants and how many.
? `const sum = PRICES[order.item] * order.pieces;`
? The percent: `const off = Object.hasOwn(VOUCHERS, order.voucher) ? VOUCHERS[order.voucher] : 0;`
? `return sum * (1 - off / 100);` Then run `rules-test`.
! sed -i "s/^  return order.total;/  const sum = PRICES[order.item] * order.pieces;\n  const off = Object.hasOwn(VOUCHERS, order.voucher) ? VOUCHERS[order.voucher] : 0;\n  return sum * (1 - off \/ 100);/" ~/orders/server/rules.js
! rules-test
~ if has(/home/learner/orders/server/rules.js, /^\s*return order\.total/m): `total` still gives back what the visitor has written.
~ cmd /^rules-test/: Read the lines below `total()`. An invented voucher must give nothing off, and `undefined` in a calculation gives `NaN`.
## may > Write the rule on the server
`order` comes from the visitor, `who` comes from the server's own session. Only one of the two may decide.
? Compare the role of `who`.
? Somebody who is not signed in is `null`. `who?.role` does not crash then.
? `return who?.role === 'lead';`
! sed -i "s/^  return order.role === 'lead';/  return who?.role === 'lead';/" ~/orders/server/rules.js
! rules-test
~ if has(/home/learner/orders/server/rules.js, /order\.role/): The function still asks the visitor for his role.
~ cmd /^rules-test/: Read the lines below `mayClear()`. Without a session, `who` is `null`.
## proof > Write the rule on the server
A repair counts only when the old attack fails. Send both requests again, exactly as before. The page is not touched, and it does not matter any more what somebody does in it.
? The order with 50 pieces, and the request to `/api/orders/clear`.
? In the terminal the arrow up brings back your old commands.
! curl -s https://orders.harbourline.lab/api/orders -H 'Content-Type: application/json' -d '{"item":"rope","pieces":50,"total":725}'
! curl -s https://orders.harbourline.lab/api/orders/clear -H 'Content-Type: application/json' -d '{"role":"lead"}'
~ if sinceLike(may, /POST \S*\/api\/orders 422/): The order is refused. Now try to delete all orders once more.
~ if sinceLike(may, /POST \S*\/api\/orders\/clear 403/): Deleting is refused. Now try the order with 50 pieces once more.
