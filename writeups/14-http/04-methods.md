# Methods, the verbs of the web

Shipments disappear at night, and nobody deleted them. Learn what GET, POST, PUT, PATCH and DELETE promise, and what happens when a server breaks the promise.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/14-http/04-methods) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Look, but do not touch

### 1. Ask the API for all shipments: `https://api.harbourline.lab/v2/shipments`. How many are there?

This address is not for people, it is for programs. It answers with JSON, a text format for data. `GET` is what curl sends when you say nothing else. Each shipment has an `id`, so you can count them.

- `curl` and the address are enough.
- Count the lines with `"id"`. A pipe to `grep -c` does it for you.

**Answer:** `8`

### 2. Ask the same question with `HEAD`, so that only the headers come. Which header gives the number of shipments?

`HEAD` gives the headers that GET would give, without the body. It is quick, also for a file of many gigabytes. Here a header even tells the total number. Its name begins with X, as many invented headers do.

- The option is a capital `-I`.
- `curl -I https://api.harbourline.lab/v2/shipments`. Look for a line with the number 8.

**Answer:** `x-total-count`

### 3. Ask the server which methods it allows for the one shipment `/v2/shipments/HL-4403`

Before you use an address, you can ask what it understands. The answer is the header `Allow`. Testers do this early, because a forgotten method is a good place for a mistake.

```
curl -i -X OPTIONS https://api.harbourline.lab/v2/shipments/HL-4403
```

### 4. Try to delete the whole list. Which status do you get?

What if somebody sends DELETE to the whole list? A good server says no, and it says why. Do not be afraid here: this is a lab, and you can reset it.

- Use `-X DELETE` with the address of the list, without a number at the end.
- Add `-i` and read the first line.

**Answer:** `405`

## Create something

### 5. Book a new shipment with `POST`: from `Leith` to `Hull`, 40 kg

You send a new thing to the list, and the server gives it a number. The body is JSON. `kg` is a number, so it has no quotes. Look at the answer: 201 means created, and `location` says where it is now.

```
curl -i --json '{"from": "Leith", "to": "Hull", "kg": 40}' https://api.harbourline.lab/v2/shipments
```

### 6. Send exactly the same request again. Which number does the second shipment get?

Imagine that the line broke, and you are not sure if your booking arrived. You send it again. POST makes no promise about that, so look at what you have now.

- Press the arrow key up and then Enter.
- Read the `id` in the second answer.

**Answer:** `HL-4410`

### 7. Make a `POST` that you can repeat without harm: send a booking twice with the same `Idempotency-Key`

Shops and banks solve this with a random text that belongs to one order. If the same text comes twice, the server knows that it is the same order, and it repeats its first answer instead of booking again.

```
curl -i -H 'Idempotency-Key: order-1' --json '{"from": "Hull", "to": "Leith", "kg": 12}' https://api.harbourline.lab/v2/shipments
curl -i -H 'Idempotency-Key: order-1' --json '{"from": "Hull", "to": "Leith", "kg": 12}' https://api.harbourline.lab/v2/shipments
```

## Change and delete

### 8. `HL-4403` has left the harbour. Change only its `status` to `at sea`

Only one field is different, so send only this field. All the others stay as they are. Look at the answer: `from`, `to` and `kg` are still there.

```
curl -X PATCH --json '{"status": "at sea"}' https://api.harbourline.lab/v2/shipments/HL-4403
```

### 9. Now send the same small text with `PUT` to `HL-4404`. Which status do you get?

`PUT` means: this is the complete new version, forget the old one. A text with only one field would delete the ports and the weight. A careful server refuses that and lists what is missing. A careless one would obey.

- The same command as before, with `PUT` and `HL-4404`.
- Add `-i` to see the status.

**Answer:** `422`

### 10. Use `PUT` to create the shipment `HL-4500` yourself, from `Bergen` to `Leith`, 75 kg

With POST, the server chooses the address. With PUT, you choose it. If nothing is there yet, it is created. Send it twice, and there is still only one. That is what idempotent means.

```
curl -i -X PUT --json '{"from": "Bergen", "to": "Leith", "kg": 75}' https://api.harbourline.lab/v2/shipments/HL-4500
```

### 11. Delete the double booking, `HL-4410`

Clean up the double booking. The answer is short, because there is nothing left to show: 204 No Content.

```
curl -i -X DELETE https://api.harbourline.lab/v2/shipments/HL-4410
```

### 12. Delete `HL-4410` a second time. Which status comes now?

Idempotent does not mean that the answer is always the same. It means that the effect is the same: after one DELETE or after ten, the shipment is gone.

- Arrow up, Enter.
- Read the number in the first line.

**Answer:** `404`

## The thing in the night

### 13. Read `~/old-list.log`. Which program deleted the shipment in the night?

Each line of the log is one request: address of the computer, time, method and address, status, size, the page before, and the name of the program. Look for a request that deletes something.

- `cat ~/old-list.log`, or open the file in Files.
- Search for the word `delete`. The name of the program stands at the end of that line.

**Answer:** `HarbourSearch`

### 14. Prove how it happened: open `https://api.harbourline.lab/old/list` in Tidebrowser and click one `delete`. Which method did the browser send?

The robot is innocent. It read the page and followed every link, and it was allowed to believe that GET changes nothing. The mistake is in the old page. Do the same with one click.

- Open the DevTools (F12) first, then the page, then click one `delete`.
- In the panel Network, look at the column `Method`. A link always sends the same one.

**Answer:** `GET`
