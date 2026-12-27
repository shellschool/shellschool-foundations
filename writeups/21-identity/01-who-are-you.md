# Who are you, and may you do that?

A price list is gone, and the log knows the account, but not the person. Take a sign-in apart into its steps, meet two different refusals, and find out why a shared account protects nobody.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/21-identity/01-who-are-you) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## At the door

### 1. Everybody can say a name. Sign in as `mary` with the password `I-am-Mary`, and see what the claim alone is worth

You say that you are Mary. This is identification, and it costs nothing. The server asks for a proof, and this one is wrong. Look at the answer: it does not even tell you whether the name exists.

- In the terminal it works, too: `curl -d 'user=mary&password=I-am-Mary' https://id.harbourline.lab/api/login`

### 2. Now prove it: sign in as `mary` with her real password, `Lantern-Quay-7`

Now comes the authentication. The password is a secret that only Mary and the server share. She gave it to you for this test, in writing. Without this permission, the same click would be a crime.

- `https://id.harbourline.lab/login`, `mary`, `Lantern-Quay-7`, `Sign in`

### 3. Names change: people marry, and addresses are given to somebody new. Which **fixed number** does Harbour ID keep for Mary?

The account page shows what the service knows about Mary. The name and the address are for people. The rights hang on the number, because it never changes and nobody else will ever get it.

- You are signed in. Open the page `Account`.
- The second line of the table is the fixed number.

**Answer:** `7f3a91c2`

## Two kinds of no

### 4. Mary is signed in. Open `https://id.harbourline.lab/admin` as her, and read the refusal

The proof was good, and still the door stays closed. The page says so itself: we know who you are. This is the authorisation. It is a separate question, and the server must ask it for every single page.

- The page says 403 Forbidden, and which role would be needed.

### 5. Now somebody who has not proved anything. Ask for `https://id.harbourline.lab/me` with `curl`, without a cookie. Which status code comes back?

The program curl has no cookie of Mary. For the server it is a stranger. So the answer is another one than before: first tell me who you are.

- `curl` with the address. The code is not in the text, so ask for it with `-w`.
- `curl -s -o /dev/null -w '%{http_code}\n' https://id.harbourline.lab/me`. Or use `curl -i` and read the first line.

**Answer:** `401`

### 6. Sign in with `curl` at `/api/login`, keep the cookie, and ask for `/me` again. What is the `role` of Mary?

The same request, but now with a proof. The sign-in gave you a cookie, and the cookie stands for "this is Mary, she has shown her password". The answer also tells you her role. A role is a name for a set of rights.

- First the sign-in with `-c jar.txt`, then the question with `-b jar.txt`.
- `curl -s -c jar.txt -d 'user=mary&password=Lantern-Quay-7' https://id.harbourline.lab/api/login`, then `curl -s -b jar.txt https://id.harbourline.lab/me`

**Answer:** `staff`

## The book of the doorman

### 7. The log keeps account of everything: `/var/log/harbour-id/auth.log`. Who was refused at `/admin` **yesterday**, on 17 November?

Every step left a line. Your own visit to `/admin` is in there, too, with the date of today. Somebody else was curious yesterday. That alone is no crime, but a security team wants to know it.

- Look for the word `forbidden` in the log.
- `grep forbidden /var/log/harbour-id/auth.log`. Compare the dates.

**Answer:** `jason`

### 8. Now the price list. From which address did the account `office` delete it?

Now the question of Mary. The log knows the event, the time, the account and the address. The address belongs to a computer. Whether that helps depends on who sits there.

- The event has `price-list` in its name.
- `grep price-list /var/log/harbour-id/auth.log`

**Answer:** `10.20.4.9`

### 9. From how many different addresses did `office` sign in on that day?

So who sat at 10.20.4.9? See how many computers use this account. If it were one, the case would be solved.

- Take the lines with `event=login user=office`, and look only at the addresses.
- `grep 'event=login user=office' /var/log/harbour-id/auth.log | grep -o 'ip=.*' | sort -u`

**Answer:** `4`

### 10. One account in this log does not belong to a person at all. Which one?

Programs have accounts, too. They work at night, they never forget their password, and nobody notices when somebody else uses it. That makes them interesting for attackers.

- Look at the line at 02:00 in the night.
- Its `agent` is not a browser: `grep -v Tidebrowser /var/log/harbour-id/auth.log`

**Answer:** `svc-backup`

## The same on Linux

### 11. Linux works in the same way. The name `paige` is only for people. Which number does the system use for her?

On this server, accounts stand in a file. The kernel compares only numbers. Two names with the same number would be the same person for it.

- The command `id` shows the numbers of an account.
- `id paige`

**Answer:** `1002`

### 12. The web server runs as `www-data`. Nobody must ever sign in with this account. Which program stands in the place of its shell?

A web server needs an account, because its files need an owner. But no person should ever work with it. So the system puts a program into the place of the shell that says no and ends.

- `getent passwd` shows the entry of an account.
- `getent passwd www-data`. The shell is the last part of the line.

**Answer:** `/usr/sbin/nologin`

## Know, have, are

### 13. Open **Six proofs**, and say for each of them what kind of proof it is

Six things that people call a proof. One of them proves nothing. For the others ask yourself: what must a thief do to use it instead of you?

- Password and PIN: `Something you know`.
- Security key and app: `Something you have`.
- Finger: `Something you are`.
- Staff number: `Not a proof`.
