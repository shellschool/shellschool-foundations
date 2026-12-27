# Writing to an API with curl

Reading is harmless, writing is not. Use a key, make a booking, change it, lose a note by accident, and find out why a good program never sends the same order twice.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/17-web-architecture/07-writing-with-curl) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The key

### 1. With the key that may only read, ask for `https://moorings.harbourline.lab/api/v1/bookings`. How many bookings has Baltic Timber?

Bookings are not public. This API wants to know who is asking. A program shows a key, in a header. Begin with the key that can do the least.

- The keys stand in `~/api-keys.txt`. The header is `Authorization`, and the word `Bearer` stands in front of the key.
- `curl -s -H 'Authorization: Bearer mk_timber_7f3a19' https://moorings.harbourline.lab/api/v1/bookings`

**Answer:** `2`

### 2. What you type is saved in the history of the shell, and `ps` shows it to other users. Put the header line into a file `~/key`, readable only for you, and let curl read it from there

Your last command contained a secret. It stands in the history now, and while curl was running, every user of this server could read it with `ps`. Do it the careful way from now on.

```
echo 'Authorization: Bearer mk_timber_7f3a19' > ~/key
chmod 600 ~/key
curl -s -H @key https://moorings.harbourline.lab/api/v1/bookings
```

### 3. Try to make a booking with the read key. Which status comes back?

Which harm could be done with this key, if somebody stole it? Test it, before you believe the note.

- `curl -i -X POST -H @key https://moorings.harbourline.lab/api/v1/bookings`
- The status stands in the first line.

**Answer:** `403`

## A new booking

### 4. Now with the other key: send `{"sailing_id": 3, "cargo": "oak boards", "weight_kg": 800}` with `-d`, and forget to say that it is JSON. Which status comes back?

Now you need the other key. Change it in your file `~/key`. Then send the booking, and make a mistake on purpose that everybody makes once.

- `sed -i 's/7f3a19/rw_c04e82/' ~/key` changes the key in the file.
- `curl -i -H @key -d '{"sailing_id": 3, "cargo": "oak boards", "weight_kg": 800}' https://moorings.harbourline.lab/api/v1/bookings`

**Answer:** `415`

### 5. Do it right: make this booking. 800 kg of oak boards on sailing 3

One more header, and the API understands you. Newer versions of curl have a short way for this. Show the headers of the answer as well, you need them in a moment.

```
sed -i 's/mk_timber_7f3a19/mk_timber_rw_c04e82/' ~/key
curl -i -H @key --json '{"sailing_id": 3, "cargo": "oak boards", "weight_kg": 800}' https://moorings.harbourline.lab/api/v1/bookings
```

### 6. The status was 201, Created. Which header of the answer tells the address of the new booking?

The server chose the number of the booking. Your program has to know it, to change or delete the booking later. It is in the body, but also in a header that has existed since the first days of the web.

- Look at the headers of the answer with 201.
- One of them contains an address: `/api/v1/bookings/7`.

**Answer:** `location`

### 7. A classic: send the weight as a text, `"weight_kg": "800"`. Which status comes back?

For JSON, 800 and "800" are two different things. Some programs send every value as a text. A strict server refuses that, and tells you which field is wrong.

- The same request, but the 800 stands in double quotes.
- `curl -i -H @key --json '{"sailing_id": 3, "cargo": "oak boards", "weight_kg": "800"}' https://moorings.harbourline.lab/api/v1/bookings`

**Answer:** `422`

## Change it

### 8. The boards are heavier. Change **only** the weight of your new booking to `900`

One field is wrong, all others are right. `PATCH` changes only what you send. The address is the one from the header `Location`.

```
curl -X PATCH -H @key --json '{"weight_kg": 900}' https://moorings.harbourline.lab/api/v1/bookings/7
```

### 9. Booking 2 has a note. Replace the booking with `PUT` and the values sailing `2`, cargo `timber`, weight `2000`, without a note. What is the value of `note` afterwards?

Another program of Nora knows only three fields. It wants to change the weight of booking 2, and uses `PUT`. Look at the booking before and after.

- First look: `curl -s -H @key https://moorings.harbourline.lab/api/v1/bookings/2`
- `curl -X PUT -H @key --json '{"sailing_id": 2, "cargo": "timber", "weight_kg": 2000}' https://moorings.harbourline.lab/api/v1/bookings/2`

**Answer:** `null`

### 10. The captain needs this note! Give booking 2 its note back: `dry hold, please`

Nobody got an error. The note is gone, and the timber would have become wet. Bring it back, this time without touching the other fields.

```
curl -X PUT -H @key --json '{"sailing_id": 2, "cargo": "timber", "weight_kg": 2000}' https://moorings.harbourline.lab/api/v1/bookings/2
curl -X PATCH -H @key --json '{"note": "dry hold, please"}' https://moorings.harbourline.lab/api/v1/bookings/2
```

## Twice, and gone

### 11. The line breaks, and the robot does not know whether its order arrived. So it sends it again. Do this **without** a double booking: send the same `POST` twice, with the same `Idempotency-Key`

A `POST` twice means two bookings, and two bills. With a key for this one order, the server recognises the second try. The text of the key does not matter, as long as it is new for each new order.

```
curl -i -H @key -H 'Idempotency-Key: order-0815' --json '{"sailing_id": 6, "cargo": "pine boards", "weight_kg": 1200}' https://moorings.harbourline.lab/api/v1/bookings
curl -i -H @key -H 'Idempotency-Key: order-0815' --json '{"sailing_id": 6, "cargo": "pine boards", "weight_kg": 1200}' https://moorings.harbourline.lab/api/v1/bookings
```

### 12. Tidy up: delete the booking with the oak boards on sailing 3

The test is over, so the oak boards must go. Look at the list first, perhaps you made more than one of them.

```
curl -i -X DELETE -H @key https://moorings.harbourline.lab/api/v1/bookings/7
```

## Limits

### 13. Booking 3 belongs to Northwind Tea. Ask for it with your key. Which status comes back?

The numbers of the bookings are easy to guess. So the most important test of all: can you read the booking of another customer? You have permission for this test, and Moorings should say no.

- `curl -i -H @key https://moorings.harbourline.lab/api/v1/bookings/3`
- It exists, you could see it in the database. But the API does not tell you.

**Answer:** `404`

### 14. Ask for `/api/v1/rates` until the API has enough of you. Which header says how many seconds you have to wait?

The price list can be asked only five times in 20 seconds. A polite program reads the header and waits. An impolite one gets blocked one day.

- `for i in 1 2 3 4 5 6; do curl -sI https://moorings.harbourline.lab/api/v1/rates; done`
- The last answer has the status 429, Too Many Requests. One header contains a number of seconds.

**Answer:** `retry-after`
