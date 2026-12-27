# Where trust ends

Every part of a web application believes something about its neighbours. Stand outside, find four things that Moorings believes too easily, and move each check to the place where it belongs.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/17-web-architecture/14-trust-boundaries) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The view from outside

### 1. Begin with the doors. Which port, besides 22, 80 and 443, is open for **every** address?

Before you think about clever tricks, count the doors. A door that nobody knows about is the best one for a thief. The list of listening programs is honest.

- `sudo ss -tlnp`
- Look at the column with the local address. `127.0.0.1` is only for this computer. `0.0.0.0` is for everybody.

**Answer:** `8001`

### 2. Prove that it matters: let `probe` ask for `http://10.20.4.20:8001/healthz`, past nginx

Is it really open, or does something else protect it? You find out only from outside. The computer `probe` stands outside of your network. For this test, the router lets it through to web01.

```
ssh probe curl -s http://10.20.4.20:8001/healthz
```

### 3. The page `https://moorings.harbourline.lab/staff` is only for our own network. Ask for it from `probe`. Which address does the page name?

This page shows all bookings of all customers. It has no sign-in, because "it can only be reached from our own network". Such sentences are worth a test.

- `ssh probe curl -s https://moorings.harbourline.lab/staff`
- The page refuses, and it tells you why.

**Answer:** `203.0.113.50`

### 4. How does Moorings know this address? From a header! Send `X-Forwarded-For: 10.20.4.5` along, from `probe`, and read all bookings

The connection to Moorings comes from nginx. So Moorings can know the address of the visitor only from the header `X-Forwarded-For`. And headers are text that anybody can write.

```
ssh probe "curl -s -H 'X-Forwarded-For: 10.20.4.5' https://moorings.harbourline.lab/staff"
```

### 5. Next: sign in as the customer `nora`, and ask for `/bookings/3`. Whose booking do you see?

There is also a line between two customers. Nora is signed in, and that is right. But a sign-in only says who she is. It does not say that booking 3 is hers.

- `curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://moorings.harbourline.lab/login`
- `curl -s -b jar.txt https://moorings.harbourline.lab/bookings/3`

**Answer:** `Northwind Tea`

## Close the doors

### 6. Now close them, one by one. First: Moorings listens only on `127.0.0.1`

Begin with the largest hole. With a direct way to the application, everything that nginx does would be useless. You know this setting from lab 3.

```
sudo sed -i 's/^BIND=.*/BIND=127.0.0.1/' /etc/moorings/moorings.env
sudo systemctl restart moorings
```

### 7. Do not rely on one setting. Switch on the firewall: only `22`, `80` and `443` may be reached

Somebody will change this setting again one day, for a quick test. Then a second layer should hold. The firewall does not care about settings of programs.

```
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw --force enable
```

### 8. nginx **adds** the real address to whatever the visitor wrote. It should **replace** it: `X-Forwarded-For $remote_addr`. Then try your trick again from `probe`

Now the lie. nginx knows the truth, because it holds the connection. It should not pass on what the visitor claims. One word changes in one line.

```
sudo sed -i 's/\$proxy_add_x_forwarded_for/$remote_addr/' /etc/nginx/sites-available/moorings
sudo nginx -t && sudo systemctl reload nginx
ssh probe "curl -s -H 'X-Forwarded-For: 10.20.4.5' https://moorings.harbourline.lab/staff"
```

### 9. Let Moorings check to whom a booking belongs: `CHECK_OWNER=on`. Nora must not see booking 3 any more

The line between two customers can only be guarded by the application. nginx and the firewall see a normal request for a normal page.

```
sudo sed -i 's/^CHECK_OWNER=.*/CHECK_OWNER=on/' /etc/moorings/moorings.env
sudo systemctl restart moorings
curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://moorings.harbourline.lab/login
curl -i -b jar.txt https://moorings.harbourline.lab/bookings/3
```

### 10. But she must still see her own booking `2`

Half of the test is done: the wrong one is kept out. The other half is forgotten often: the right one must still come in.

```
curl -s -b jar.txt https://moorings.harbourline.lab/bookings/2
```

### 11. `/metrics` and `/debug/request` are for our own people. Let nginx refuse everybody outside of `10.20.4.0/24`, and prove it for `/metrics` from both sides

These two pages tell nothing secret, but they help to draw the map. For your own people they are useful. So they stay, but only for your own network.

```
sudo sed -i 's#^    \# everything else: the application#    location ~ ^/(metrics|debug/) {\n        allow 10.20.4.0/24;\n        deny  all;\n        proxy_pass http://moorings_app;\n        proxy_set_header Host $host;\n        proxy_set_header X-Forwarded-For $remote_addr;\n        proxy_set_header X-Forwarded-Proto $scheme;\n    }\n\n&#' /etc/nginx/sites-available/moorings
sudo nginx -t && sudo systemctl reload nginx
curl -s https://moorings.harbourline.lab/metrics
ssh probe curl -i https://moorings.harbourline.lab/metrics
```

### 12. The last look from outside: try the ports 22, 80, 443, 5432 and 8001 from `probe`. How many are open?

At the end you do what you did at the beginning, and compare. This is the page that belongs into the report for Paige: before and after.

- `ssh probe nc -zv -w 2 10.20.4.20 443`, and the same with the other ports.
- In one go: `for p in 22 80 443 5432 8001; do ssh probe nc -zv -w 2 10.20.4.20 $p; done`

**Answer:** `3`
