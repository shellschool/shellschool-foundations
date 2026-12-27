# HTTPS, and who you are talking to

Five servers of Harbourline show a warning, and everybody clicks it away. Find out what each warning really says, repair what you can, and see how a browser remembers to be careful.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/14-http/12-https) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A good certificate

### 1. Open `https://shop.harbourline.lab/` in Tidebrowser and click the **lock** beside the address

Begin with a site where everything is right, so that you know what it looks like. The lock opens a small window with all that the browser knows about this connection.

- Click it once.
- A window appears with the word `Certificate`.

### 2. Who issued this certificate?

Everybody can write a name on a card. So somebody whom your computer trusts has to sign it. Here it is an authority that signs for thousands of sites.

- Look at the line `Issued by`.
- The name in brackets is the company. The name before it is the authority.

**Answer:** `Lighthouse R7`

### 3. The certificate is valid for two names. Which one is the second?

One certificate can be good for several names. The browser compares the name in the address bar with this list. If it is not there, you get a warning.

- Look at the line `Names`.
- The shop is the first. What stands after the comma?

**Answer:** `www.harbourline.lab`

### 4. Which version of TLS do the browser and the shop use?

The lock also tells you how the connection is protected. The two sides choose the newest version that both of them know.

- Look at the line `Protocol` in the window of the lock.
- It is the newest version, from 2018.

**Answer:** `1.3`

## Four broken cards

### 5. Now `https://archive.harbourline.lab/`. When did its certificate expire?

Certificates are valid only for a short time, so that an old one cannot be misused for ever. The page itself is probably fine. But nobody has looked after this server since that day, and that alone is a reason to worry.

- Open the page in Tidebrowser and read the sentence, or press `Details`.
- In the terminal: `echo | openssl s_client -connect archive.harbourline.lab:443 2>/dev/null | openssl x509 -noout -dates`

**Answer:** `31 July 2026`

### 6. `scales` has another problem: nobody vouches for it. Which exit code does curl give for such a bad certificate?

Here the server wrote its own card and signed it, too. The line is encrypted, but with whom? An attacker in the middle could show you exactly such a card. For a script, curl puts this into a number.

- `curl https://scales.harbourline.lab/`, and then look at `$?`.
- `curl https://scales.harbourline.lab/; echo $?`

**Answer:** `60`

### 7. `museum` shows a certificate for somebody else. For which name?

This is a real card, signed by a real authority, but it belongs to another person. Perhaps somebody copied the settings of another server. Perhaps you are not where you think you are.

- Open `https://museum.harbourline.lab/` and read the sentence.
- The browser names both: the name in the certificate, and the one that you wanted.

**Answer:** `www.museum.example`

### 8. `vault` shows no button to go on. Open it, and see why the browser refuses completely

For the first three warnings there is a button behind `Details`. Here there is none. The server speaks only versions of TLS that have been broken or retired. The browser does not even begin a conversation.

- Read the sentence.
- There is nothing to click, and that is the point.

## Our own authority

### 9. `timesheets` is signed by an authority that this computer does not know. What is it called?

This certificate is not careless at all. It was signed by the authority of our own company. Your computer simply has never heard of it, so it cannot check the signature.

- Open `https://timesheets.harbourline.lab/`, and press `Details`.
- The line `Issued by` has the name. The file in your folder Downloads has the same one.

**Answer:** `Harbourline Internal CA`

### 10. Make this computer trust that authority, with the file in `~/Downloads`. Then open `https://timesheets.harbourline.lab/` without any warning

Clicking the warning away would teach people to ignore warnings. The right way is to tell the computer once whom it may trust. You got the file from a colleague in the company, so you can ask if it is the right one.

```
sudo cp ~/Downloads/harbourline-ca.crt /usr/local/share/ca-certificates/
sudo update-ca-certificates
curl https://timesheets.harbourline.lab/
```

## A good memory

### 11. The shop tells every browser: always use https with me. In which header?

The redirect from http to https has a weak moment: the first request is not protected. With this header the server asks the browser to do the step alone next time, for a whole year.

- `curl -I https://shop.harbourline.lab/`
- The value is `max-age=31536000`. That is a year in seconds.

**Answer:** `strict-transport-security`

### 12. Open the DevTools, and type `http://shop.harbourline.lab/` with **http**. The first line was answered by the browser itself, without the network. With which status?

You have visited the shop before, so your browser remembers the rule. Now type the address with http on purpose. The DevTools show two lines, and the first one never left your computer.

- F12 first, then the address with `http://` in front.
- Click the first line. `From` says: the browser itself.

**Answer:** `307`
