# Monolith and microservices

The bills have moved out of Moorings into a service of their own. Now one slow neighbour stops the whole account page. Teach Moorings to wait less and to do without, then split off a second service and count the price.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/17-web-architecture/13-monolith-and-microservices) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The slow neighbour

### 1. Sign in as `nora` with `curl`, and ask for `/account`. Let curl measure the time

First see what the customers see. The page does come in the end, but nobody waits that long. In this lab the time passes quickly for you, so let `curl` measure it.

```
curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://moorings.harbourline.lab/login
curl -s -o /dev/null -w '%{time_total}\n' -b jar.txt https://moorings.harbourline.lab/account
```

### 2. Open this trace in Wake. Which service took more than 20 seconds?

More than 24 seconds. The page is made by three programs and a database now. Guessing would take you half a day. The trace takes ten seconds.

- In Wake, open `GET /account`.
- Follow the long bars down. The bar of the one who waits is as long as the bar of the one who is slow. Take the lowest long bar.

**Answer:** `bills`

### 3. This service has a log of its own. For which **system** was it waiting?

You know the place, but not the reason. The small service has its own unit and its own log. Whoever splits a program also splits the logs.

- `journalctl -u bills`
- There is a warning with `waiting for`.

**Answer:** `accounting system`

## Do not wait for ever

### 4. Moorings waits up to 30 seconds for others. Set `SERVICE_TIMEOUT` to `2`, restart `moorings`, and ask for `/account` again. Which status comes now?

Moorings is patient, and that is its mistake. While it waits, this process can serve nobody else. Normally the bills come within milliseconds. So two seconds are more than enough.

- The setting is `SERVICE_TIMEOUT`, in seconds.
- `sudo sed -i 's/^SERVICE_TIMEOUT=.*/SERVICE_TIMEOUT=2/' /etc/moorings/moorings.env`, then restart, then ask for `/account` with `-i`.

**Answer:** `504`

### 5. Fast, but still broken: the customer wanted to see his bookings! Switch on `SERVICE_FALLBACK`, so that the page appears without the bills

An error after two seconds is honest, but the customer still sees nothing. His bookings are there, his papers are there. Only one part is missing. So show the page without it, and say so.

```
sudo sed -i 's/^SERVICE_TIMEOUT=.*/SERVICE_TIMEOUT=2/' /etc/moorings/moorings.env
sudo sed -i 's/^SERVICE_FALLBACK=.*/SERVICE_FALLBACK=on/' /etc/moorings/moorings.env
sudo systemctl restart moorings
curl -s -b jar.txt https://moorings.harbourline.lab/account
```

### 6. Now help the ill service itself: restart `bills`, and get a complete account page

Now the portal is safe from its neighbour. That gives you time to look after the neighbour itself. Its connection to the accounting system hangs. A restart opens a new one.

```
sudo systemctl restart bills
curl -s -b jar.txt https://moorings.harbourline.lab/account
```

### 7. Two programs, two logs, one request. Show the journal of `moorings` **and** `bills` together

One request leaves lines in two logs now. The journal can mix them, sorted by time. And because Moorings hands its request number on, both lines carry the same one.

```
journalctl -u moorings -u bills -n 10 --no-pager
```

## Look behind the door

### 8. Ask the service `bills` directly for customer 1: `http://127.0.0.1:8102/bills?customer=1`. You are not signed in. How many bills of Northwind Tea do you get?

Moorings checks who is signed in. Who checks at the service behind it? You are on the server now, like an attacker would be who got in somewhere. Ask it.

- `curl -s 'http://127.0.0.1:8102/bills?customer=1'`
- No sign-in, no key, no question. The answer contains the bills of a customer.

**Answer:** `2`

### 9. One good thing: the service has its own role in the database. Its password is in `/etc/bills/bills.env`. Try to read `bookings` with it

Not everything is bad. Martin gave the service a role of its own in the database. Test how far somebody would get with it.

```
psql 'postgresql://bills:Paper-Weight-12@127.0.0.1:5432/harbour' -c 'SELECT * FROM bookings'
```

## The next service

### 10. Now Martin's next step. Start the service `sailings`, also for the next restart of the computer

The second service is installed. It needs a port, a role, a unit and a log, like the first one. Each new service brings all of these with it. Start it, now and for ever.

```
sudo systemctl enable --now sailings
```

### 11. Let Moorings use it: `SAILINGS_URL=http://127.0.0.1:8101`. Restart, and load the start page

Moorings still knows the sailings by itself. As soon as it has the address of the service, it asks there. The visitor sees the same page as before.

```
sudo sed -i 's#^SAILINGS_URL=.*#SAILINGS_URL=http://127.0.0.1:8101#' /etc/moorings/moorings.env
sudo systemctl restart moorings
curl -I https://moorings.harbourline.lab/
```

### 12. Open the newest trace of the start page. How many **services** take part in it now?

The page looks the same. Now look at the way of the request, and compare it with the one from lab 1.

- Open the newest `GET /` or `HEAD /` in Wake. The line above the timeline says `Services`.
- nginx, moorings, sailings, postgresql.

**Answer:** `4`

### 13. Stop `sailings`, and load the start page. This part has no fallback. Which status do visitors get?

Now see the price. In the monolith, this part could not be missing. Stop the new service, and stand in the place of a visitor.

- `sudo systemctl stop sailings`, then `curl -I https://moorings.harbourline.lab/`
- A list of sailings without sailings makes no sense, so there is no fallback here.

**Answer:** `502`

### 14. Leave a portal that works: start page and account page both answer with 200

Tidy up. You decide: start the service again, or let Moorings do the sailings by itself. Both are good answers. For a team of two people, the second one is probably the better.

```
sudo systemctl start sailings
curl -I https://moorings.harbourline.lab/
curl -I -b jar.txt https://moorings.harbourline.lab/account
```
