# Look, but do not touch
## list > One address, many verbs
This address is not for people, it is for programs. It answers with JSON, a text format for data. `GET` is what curl sends when you say nothing else. Each shipment has an `id`, so you can count them.
? `curl` and the address are enough.
? Count the lines with `"id"`. A pipe to `grep -c` does it for you.
? `curl -s https://api.harbourline.lab/v2/shipments | grep -c '"id"'` gives **8**.
~ ans 9: Did you count the line of the prompt? Let `grep -c '"id"'` count.
~ prog curl
## head > Reading: GET, HEAD, OPTIONS
`HEAD` gives the headers that GET would give, without the body. It is quick, also for a file of many gigabytes. Here a header even tells the total number. Its name begins with X, as many invented headers do.
? The option is a capital `-I`.
? `curl -I https://api.harbourline.lab/v2/shipments`. Look for a line with the number 8.
? It is the header **x-total-count**.
~ ans content-length: That is the size of the body in bytes, not the number of shipments.
~ cmd /curl .*-X HEAD/: With `-X HEAD`, curl waits for a body that never comes. Use `-I`.
## options > Reading: GET, HEAD, OPTIONS
Before you use an address, you can ask what it understands. The answer is the header `Allow`. Testers do this early, because a forgotten method is a good place for a mistake.
? The method is called `OPTIONS`. For a method of your choice, curl has `-X`.
? You also want to see the headers, so add `-i`.
? `curl -i -X OPTIONS https://api.harbourline.lab/v2/shipments/HL-4403`
! curl -i -X OPTIONS https://api.harbourline.lab/v2/shipments/HL-4403
~ cmd /curl .*OPTIONS .*shipments\/?$/: That is the list. The task asks for one shipment, so add `/HL-4403`.
~ prog curl
## notall > Reading: GET, HEAD, OPTIONS
What if somebody sends DELETE to the whole list? A good server says no, and it says why. Do not be afraid here: this is a lab, and you can reset it.
? Use `-X DELETE` with the address of the list, without a number at the end.
? Add `-i` and read the first line.
? The status is **405** Method Not Allowed. The header `allow` names the methods that work.
~ ans 404: The address exists. It is the method that the server does not accept here.
# Create something
## post > Creating: POST
You send a new thing to the list, and the server gives it a number. The body is JSON. `kg` is a number, so it has no quotes. Look at the answer: 201 means created, and `location` says where it is now.
? `--json` sends JSON with POST and sets the right `Content-Type`.
? The JSON stands in single quotes: `'{"from": "Leith", "to": "Hull", "kg": 40}'`
? `curl -i --json '{"from": "Leith", "to": "Hull", "kg": 40}' https://api.harbourline.lab/v2/shipments`
! curl -i --json '{"from": "Leith", "to": "Hull", "kg": 40}' https://api.harbourline.lab/v2/shipments
~ if rawLike(/"kg": ?"40"[\s\S]*=>[\s\S]* 422/): `"40"` is a text. A number has no quotes: `"kg": 40`.
~ if sentLike(/ POST \S+shipments 415/): With `-d`, curl says that it sends a form. Use `--json`, or add `-H 'Content-Type: application/json'`.
~ if sentLike(/ POST \S+shipments 400/): The server cannot read this JSON. Names and texts need double quotes, and the whole thing single quotes.
~ prog curl
## twice > Creating: POST
Imagine that the line broke, and you are not sure if your booking arrived. You send it again. POST makes no promise about that, so look at what you have now.
? Press the arrow key up and then Enter.
? Read the `id` in the second answer.
? It is **HL-4410**. Now there are two equal shipments, and one of them is a mistake.
~ ans HL-4409: That was the first one. Send the request once more.
~ ans HL-4411: Then you sent it three times. The second one had the number before.
## key > Creating: POST
Shops and banks solve this with a random text that belongs to one order. If the same text comes twice, the server knows that it is the same order, and it repeats its first answer instead of booking again.
? It is a header, so you need `-H`.
? Choose any text, for example `-H 'Idempotency-Key: order-1'`, and send the same command two times.
? `curl -i -H 'Idempotency-Key: order-1' --json '{"from": "Hull", "to": "Leith", "kg": 12}' https://api.harbourline.lab/v2/shipments`, and then the same again
! curl -i -H 'Idempotency-Key: order-1' --json '{"from": "Hull", "to": "Leith", "kg": 12}' https://api.harbourline.lab/v2/shipments
! curl -i -H 'Idempotency-Key: order-1' --json '{"from": "Hull", "to": "Leith", "kg": 12}' https://api.harbourline.lab/v2/shipments
~ if rawLike(/idempotency-key: ?\S+[\s\S]*=> *\n[\s\S]* 201/i): The first one arrived. Send exactly the same command again, with the same key.
~ prog curl
# Change and delete
## patch > Changing: PUT and PATCH
Only one field is different, so send only this field. All the others stay as they are. Look at the answer: `from`, `to` and `kg` are still there.
? The method is `PATCH`, and the address ends with the number of the shipment.
? The body is `{"status": "at sea"}`.
? `curl -X PATCH --json '{"status": "at sea"}' https://api.harbourline.lab/v2/shipments/HL-4403`
! curl -X PATCH --json '{"status": "at sea"}' https://api.harbourline.lab/v2/shipments/HL-4403
~ if sentLike(/ POST \S+HL-4403 405/): Without `-X PATCH`, curl sends POST here.
~ if sentLike(/ PATCH \S+HL-4403 422/): The value must be exactly `at sea`, in small letters.
~ prog curl
## put > Changing: PUT and PATCH
`PUT` means: this is the complete new version, forget the old one. A text with only one field would delete the ports and the weight. A careful server refuses that and lists what is missing. A careless one would obey.
? The same command as before, with `PUT` and `HL-4404`.
? Add `-i` to see the status.
? `curl -i -X PUT --json '{"status": "at sea"}' https://api.harbourline.lab/v2/shipments/HL-4404` gives **422** Unprocessable Content.
~ ans 400: The JSON is correct, so it is no 400. The content is incomplete.
~ ans 200: Then the body was complete. Send only the field `status`.
## create > Changing: PUT and PATCH
With POST, the server chooses the address. With PUT, you choose it. If nothing is there yet, it is created. Send it twice, and there is still only one. That is what idempotent means.
? The address ends with `HL-4500`, and the body needs all three fields.
? `{"from": "Bergen", "to": "Leith", "kg": 75}`
? `curl -i -X PUT --json '{"from": "Bergen", "to": "Leith", "kg": 75}' https://api.harbourline.lab/v2/shipments/HL-4500`
! curl -i -X PUT --json '{"from": "Bergen", "to": "Leith", "kg": 75}' https://api.harbourline.lab/v2/shipments/HL-4500
~ if sentLike(/ PUT \S+HL-4500 422/): Read the part `errors` in the answer. A field is missing or wrong.
~ prog curl
## del > Deleting: DELETE
Clean up the double booking. The answer is short, because there is nothing left to show: 204 No Content.
? The method is `DELETE`, the address is the one of `HL-4410`.
? `curl -i -X DELETE https://api.harbourline.lab/v2/shipments/HL-4410`
! curl -i -X DELETE https://api.harbourline.lab/v2/shipments/HL-4410
~ if sentLike(/ DELETE \S+HL-\d+ 409/): This one is at sea, so it cannot be deleted. You need HL-4410.
~ if sentLike(/ DELETE \S+HL-4410 404/): It does not exist. Did you send the booking twice, as in the task before?
~ prog curl
## again > Deleting: DELETE
Idempotent does not mean that the answer is always the same. It means that the effect is the same: after one DELETE or after ten, the shipment is gone.
? Arrow up, Enter.
? Read the number in the first line.
? The status is **404** Not Found. Nothing more has changed.
~ ans 204: That was the first time. Send it once more.
# The thing in the night
## night > Links that do harm
Each line of the log is one request: address of the computer, time, method and address, status, size, the page before, and the name of the program. Look for a request that deletes something.
? `cat ~/old-list.log`, or open the file in Files.
? Search for the word `delete`. The name of the program stands at the end of that line.
? It was **HarbourSearch**, the robot of the internal search. It only followed links, as robots do.
~ ans 10.20.4.77: That is the address of the computer. Which program was it? The name is at the end of the line.
~ ans Tidebrowser: Tidebrowser opened the list, but look at the line with `delete`.
## prove > Links that do harm
The robot is innocent. It read the page and followed every link, and it was allowed to believe that GET changes nothing. The mistake is in the old page. Do the same with one click.
? Open the DevTools (F12) first, then the page, then click one `delete`.
? In the panel Network, look at the column `Method`. A link always sends the same one.
? The browser sent **GET**. A link can do nothing else.
~ ans DELETE: The word delete is only a part of the address. Which method stands in front of it?
~ ans POST: Only a form can send POST. This is a link.
