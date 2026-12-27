# A browser for testing

Separate your private life from the client with profiles, put a proxy in between, trust its certificate only where you must, and choose extensions with care.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/32-toolkit/07-browser) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A room for the client

### 1. Look at the profile `default` in **Tidebrowser Profiles**. How many cookies does it carry around?

Before you build something new, look at what you carry with you. Every cookie is an open session somewhere, and each of them could get into a test or a screenshot.

- Open **Tidebrowser Profiles**. On the left stands the profile `default`.
- The tab General shows a line with the cookies and the sites they belong to.

**Answer:** `4`

### 2. Create a profile with the name `northpier`, and launch it in the browser

A new profile is an empty browser. It knows nothing about you, and the client gets nothing to see.

- Create, type `northpier`, press Create, then press **Launch profile in the browser**.

### 3. Switch off for `northpier`: saving passwords, and sending technical data to the maker of the browser

Browsers want to be helpful. In a test, that help becomes a leak: a saved password of the client, or an address in a crash report.

- Switch off "Ask to save logins and passwords" and "Send technical data to the maker of the browser".

## The proxy

### 4. Send this profile through **Sluice**, the proxy on this computer. The address stands in the settings of Sluice

The proxy is set in this profile only. Your other profile, the updates and the chat go on without it.

- HTTP proxy `127.0.0.1`, port `8118`, then OK.

### 5. Open `https://stage.northpier.example/` in Tidebrowser. It warns you. Which authority has signed the certificate?

Your browser protects you from somebody who stands between you and the website. This time, that somebody is you. Read the warning as if you did not know it.

- Open Tidebrowser. The link to the test system is on the start page, or type the address.
- The warning says who has signed the certificate.

**Answer:** `Sluice Interception CA`

### 6. That is your own proxy. Import `~/sluice-ca.crt` as an authority, but only into the profile `northpier`

Whoever has the key of a trusted authority can pretend to be any website to you. For a profile that sees only one test system, that is fine. For the profile with your bank it is not.

- Type `~/sluice-ca.crt` into the field and press **Import**.

### 7. Load the page again. This time it opens without a warning, and Sluice sees it

Now everything is connected: the browser trusts the proxy, the proxy talks to the server, and you can read along.

- Press the round arrow, or type `https://stage.northpier.example/` and press Enter.

### 8. In Sluice, look into the history and the answer of the start page. Which program and version does the server name in `X-Powered-By`?

In the history, you see what the browser never shows. Servers like to tell which program they run, and that is useful for you and for everybody who wants to attack them.

- Sluice, tab History. Click the row with the start page of stage.northpier.example.
- The answer begins with headers. Look for `X-Powered-By`.

**Answer:** `Quayside 2.1.4`

### 9. The history shows a second host, which does not belong to Northpier and is not in the scope. Which one?

You typed one address, and the browser asked two hosts. That is normal for websites, and it is a trap for testers: this host has not agreed to anything.

- Compare the names of the hosts in the history.
- One of them delivers a script that counts visitors.

**Answer:** `stats.other-firm.example`

### 10. Programs can use the proxy as well. Send one request with `curl` through Sluice, and let `curl` trust `~/sluice-ca.crt` for it

What `curl` does can also go through the proxy. Then all your requests stand in one history, no matter which program made them.

```
curl -x http://127.0.0.1:8118 --cacert ~/sluice-ca.crt https://stage.northpier.example/robots.txt
```

## Clean up

### 11. Extensions for `northpier`: install the one that shows headers and sees only the page on which you click it. Nothing else

Four extensions, and their permissions tell you what they could do. The name and the number of stars tell you nothing.

- Switch on **Header Lamp**, and nothing else.

### 12. Now the profile `default`: two things there are dangerous. Remove the extension that sells what it sees, and the authority of the proxy

Somebody has imported the authority of the proxy into the everyday profile, "only for a moment". And an extension that was sold to a new owner reads every page there, the bank included.

- Remove **Sluice Interception CA** and **Coupon Finder**.
- Quiet Pages may stay.

### 13. The job is done. Launch `default` again, and remove the profile `northpier` with everything in it

One click, and the cookies, the history, the certificate and the settings of this job are gone. Try that with one browser for everything.

- `default`: Launch profile in the browser.
- `northpier`: Remove.
