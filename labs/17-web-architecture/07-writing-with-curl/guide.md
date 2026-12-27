# The key
## mine > A key for a program
Bookings are not public. This API wants to know who is asking. A program shows a key, in a header. Begin with the key that can do the least.
? The keys stand in `~/api-keys.txt`. The header is `Authorization`, and the word `Bearer` stands in front of the key.
? `curl -s -H 'Authorization: Bearer mk_timber_7f3a19' https://moorings.harbourline.lab/api/v1/bookings`
? The field `total` says **2**.
~ cmd /curl .*Authorization: mk_/: The word `Bearer` is missing in front of the key.
~ prog curl
## safe > A key for a program
Your last command contained a secret. It stands in the history now, and while curl was running, every user of this server could read it with `ps`. Do it the careful way from now on.
? The file contains the complete header line: `Authorization: Bearer mk_timber_7f3a19`
? `nano ~/key`, then `chmod 600 ~/key`, then `curl -s -H @key https://moorings.harbourline.lab/api/v1/bookings`
? In the home folder, `@key` finds the file. From another folder you need the path.
! echo 'Authorization: Bearer mk_timber_7f3a19' > ~/key
! chmod 600 ~/key
! curl -s -H @key https://moorings.harbourline.lab/api/v1/bookings
~ if exists(/home/learner/key) && !mode(/home/learner/key, 600): Other users can still read the file: `chmod 600 ~/key`.
~ if has(/home/learner/key, /^mk_/): The file needs the complete line, with `Authorization: Bearer` in front.
~ prog curl
## scope > What the error wants from you
Which harm could be done with this key, if somebody stole it? Test it, before you believe the note.
? `curl -i -X POST -H @key https://moorings.harbourline.lab/api/v1/bookings`
? The status stands in the first line.
? It is **403**. The API knows this key, but it may only read.
~ ans 401: 401 means that the key was missing or unknown. Did you send it?
~ ans 200: That was a GET. For a new booking you need `-X POST`.
# A new booking
## form > Sending JSON
Now you need the other key. Change it in your file `~/key`. Then send the booking, and make a mistake on purpose that everybody makes once.
? `sed -i 's/7f3a19/rw_c04e82/' ~/key` changes the key in the file.
? `curl -i -H @key -d '{"sailing_id": 3, "cargo": "oak boards", "weight_kg": 800}' https://moorings.harbourline.lab/api/v1/bookings`
? The status is **415**, Unsupported Media Type. curl said that this is a web form.
~ ans 403: This is still the key that may only read. Put the other one into the file.
~ ans 201: Then you did it right at once. Which status comes without the content type?
## create > Sending JSON
One more header, and the API understands you. Newer versions of curl have a short way for this. Show the headers of the answer as well, you need them in a moment.
? Use `--json` instead of `-d`.
? `curl -i -H @key --json '{"sailing_id": 3, "cargo": "oak boards", "weight_kg": 800}' https://moorings.harbourline.lab/api/v1/bookings`
! sed -i 's/mk_timber_7f3a19/mk_timber_rw_c04e82/' ~/key
! curl -i -H @key --json '{"sailing_id": 3, "cargo": "oak boards", "weight_kg": 800}' https://moorings.harbourline.lab/api/v1/bookings
~ if rawLike(/=>\nHTTP\/\S+ 409/): 409 means that this sailing cannot take it. Use sailing 3.
~ if rawLike(/=>\nHTTP\/\S+ 422/): Read the field `errors` in the answer. It names the value that is wrong.
~ prog curl
## where > Four ways to change something
The server chose the number of the booking. Your program has to know it, to change or delete the booking later. It is in the body, but also in a header that has existed since the first days of the web.
? Look at the headers of the answer with 201.
? One of them contains an address: `/api/v1/bookings/7`.
? It is the header **Location**.
~ ans content-type: This one says what kind of data it is. Which header contains the number of the booking?
## text > What the error wants from you
For JSON, 800 and "800" are two different things. Some programs send every value as a text. A strict server refuses that, and tells you which field is wrong.
? The same request, but the 800 stands in double quotes.
? `curl -i -H @key --json '{"sailing_id": 3, "cargo": "oak boards", "weight_kg": "800"}' https://moorings.harbourline.lab/api/v1/bookings`
? The status is **422**. The JSON is correct, but a value makes no sense.
~ ans 400: 400 comes when it is no JSON at all. Is there a bracket or a quote missing?
~ ans 201: Then the weight was a number again, and you have two bookings now. You can delete one later.
# Change it
## patch > Four ways to change something
One field is wrong, all others are right. `PATCH` changes only what you send. The address is the one from the header `Location`.
? `-X PATCH`, and a JSON with only one field.
? `curl -X PATCH -H @key --json '{"weight_kg": 900}' https://moorings.harbourline.lab/api/v1/bookings/7`
! curl -X PATCH -H @key --json '{"weight_kg": 900}' https://moorings.harbourline.lab/api/v1/bookings/7
~ if rawLike(/^PATCH \/api\/v1\/bookings [\s\S]*=>/): The number of the booking is missing at the end of the address.
~ prog curl
## put > Four ways to change something
Another program of Nora knows only three fields. It wants to change the weight of booking 2, and uses `PUT`. Look at the booking before and after.
? First look: `curl -s -H @key https://moorings.harbourline.lab/api/v1/bookings/2`
? `curl -X PUT -H @key --json '{"sailing_id": 2, "cargo": "timber", "weight_kg": 2000}' https://moorings.harbourline.lab/api/v1/bookings/2`
? The note is **null** now. `PUT` replaces everything, and you did not send a note.
~ ans dry hold, please: That was before. What does the answer to your PUT say?
## note > Four ways to change something
Nobody got an error. The note is gone, and the timber would have become wet. Bring it back, this time without touching the other fields.
? Which method changes only what you send?
? `curl -X PATCH -H @key --json '{"note": "dry hold, please"}' https://moorings.harbourline.lab/api/v1/bookings/2`
! curl -X PUT -H @key --json '{"sailing_id": 2, "cargo": "timber", "weight_kg": 2000}' https://moorings.harbourline.lab/api/v1/bookings/2
! curl -X PATCH -H @key --json '{"note": "dry hold, please"}' https://moorings.harbourline.lab/api/v1/bookings/2
~ if sql(SELECT note IS NOT NULL AND note <> 'dry hold, please' FROM bookings WHERE id = 2): Almost. Write it exactly like before: `dry hold, please`.
~ prog curl
# Twice, and gone
## twice > Doing it twice
A `POST` twice means two bookings, and two bills. With a key for this one order, the server recognises the second try. The text of the key does not matter, as long as it is new for each new order.
? Add `-H 'Idempotency-Key: order-0815'` to your `POST`. Send exactly the same command twice.
? `curl -i -H @key -H 'Idempotency-Key: order-0815' --json '{"sailing_id": 6, "cargo": "pine boards", "weight_kg": 1200}' https://moorings.harbourline.lab/api/v1/bookings`, two times
? The second answer has the header `idempotent-replayed: true` and the same number.
! curl -i -H @key -H 'Idempotency-Key: order-0815' --json '{"sailing_id": 6, "cargo": "pine boards", "weight_kg": 1200}' https://moorings.harbourline.lab/api/v1/bookings
! curl -i -H @key -H 'Idempotency-Key: order-0815' --json '{"sailing_id": 6, "cargo": "pine boards", "weight_kg": 1200}' https://moorings.harbourline.lab/api/v1/bookings
~ if rawLike(/idempotency-key[\s\S]*=>\nHTTP\/\S+ 422/i): The key was used for another order already, or a value is wrong. Read `detail`, and send exactly the same twice.
~ if rawLike(/\nidempotency-key: [\s\S]*=>\nHTTP\/\S+ 201/i): The first one is in. Now send exactly the same command again.
~ prog curl
## gone > Four ways to change something
The test is over, so the oak boards must go. Look at the list first, perhaps you made more than one of them.
? `curl -s -H @key https://moorings.harbourline.lab/api/v1/bookings | jq -c '.data[]'`
? `curl -i -X DELETE -H @key https://moorings.harbourline.lab/api/v1/bookings/7`
? 204 means: done, and there is nothing to tell. Delete every booking with oak on sailing 3.
! curl -i -X DELETE -H @key https://moorings.harbourline.lab/api/v1/bookings/7
~ if rawLike(/^DELETE [\s\S]*=>\nHTTP\/\S+ 409/): This cargo has sailed already. It is the wrong number.
~ if rawLike(/^DELETE [\s\S]*=>\nHTTP\/\S+ 204/): One is deleted. Is there another booking with oak on sailing 3? Look at the list.
~ prog curl
# Limits
## other > Whose booking is it?
The numbers of the bookings are easy to guess. So the most important test of all: can you read the booking of another customer? You have permission for this test, and Moorings should say no.
? `curl -i -H @key https://moorings.harbourline.lab/api/v1/bookings/3`
? It exists, you could see it in the database. But the API does not tell you.
? The status is **404**.
~ ans 403: That would also be a no. Look at the first line of the answer.
~ ans 200: Did you use the key of Baltic Timber, and the number 3?
## limit > What the error wants from you
The price list can be asked only five times in 20 seconds. A polite program reads the header and waits. An impolite one gets blocked one day.
? `for i in 1 2 3 4 5 6; do curl -sI https://moorings.harbourline.lab/api/v1/rates; done`
? The last answer has the status 429, Too Many Requests. One header contains a number of seconds.
? The header is **Retry-After**.
~ ans ratelimit-remaining: This one says how many requests are left. Which one says how long to wait?
~ ans 429: That is the status. Look at the headers of this answer.
