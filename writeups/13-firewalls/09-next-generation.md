# A next-generation firewall

Port 443 is open, so everything goes through port 443. Teach the firewall to look at applications and people instead of numbers, open the encrypted traffic where it is needed, and leave it closed where it is private.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/13-firewalls/09-next-generation) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What really happens

### 1. Open the `Dashboard`. Which **application** moves the most data?

"We allow only web pages." Before you change anything, find out what goes through these ports. The dashboard adds up the last 90 minutes.

- Press `Dashboard` at the top.
- Look at the card `Applications by data`. The longest bar is the first one.

**Answer:** `tidebox`

### 2. Click this application. The log opens with a filter. **Who** sends tens of megabytes there, again and again?

A company of this size does not send this much to a cloud storage by accident. Find the person behind it. Click the bar, and the traffic log opens with a filter.

- Click `tidebox` on the dashboard. The filter says `( app eq tidebox )`.
- Compare the columns `User` and `Bytes`. Two people use it, and one of them moves about 50 MB each time.

**Answer:** `owen`

### 3. "Port 443 is only for web pages." Really? Filter the traffic log with `( port.dst eq 443 ) and ( app eq ssh )`. Who is this?

The first data of a session shows what is really talking. An SSH server sends its version at once, whatever port it uses. So the firewall knows, even on port 443.

- `Monitor`, `Traffic`. Write the filter into the field at the top and press Enter.
- `( port.dst eq 443 ) and ( app eq ssh )`. Look at the column `User`.

**Answer:** `jason`

### 4. Now `( app eq unknown-tcp )`. Something without a user talks to the internet every few seconds. From which **address**?

Every colleague has a name in the log. Machines have none. This one talks a language that the firewall does not know, and it does so again and again.

- Filter: `( app eq unknown-tcp )`.
- The column `User` is empty. Look at `Source`.

**Answer:** `10.20.4.66`

## From ports to applications

### 5. Change the rule `office-web`: applications `web-browsing` and `ssl`, service `application-default`. Commit

Now the rule changes from "port 443" to "web pages". Everything else that hides behind the port is out.

- Application `web-browsing`, `ssl`, service `application-default`, `OK`, then `Commit`, `Commit`

### 6. The telephone rings: Paige cannot work. Filter for the user `paige` and everything that is not allowed. Which application does she need?

A good change always finds something that nobody has told you. Do not open everything again. Look what is missing.

- Wait a few seconds. Then write the filter `( user.src eq paige ) and ( action neq allow )`.
- Look at the column `Application`.

**Answer:** `shipsync`

### 7. Add the rule `booking`: from `inside` to `outside`, only for the **group** `dispatch`, application `shipsync`, service `application-default`

Only dispatch works with the booking system. You write the group, not the computers. Whoever joins the group tomorrow can work at once.

- Name `booking`, the fields as above, action Allow, `OK`, `Commit`

## Behind the encryption

### 8. Lily fetches pictures from Tidebox, but sends nothing. Add the rule `agency`: user `lily`, application `tidebox-download`

Tidebox stays closed for the company. Lily gets an exception, and only in one direction: the firewall knows `tidebox-download` and `tidebox-upload` as two different applications.

- Name `agency`, the fields as above, `Commit`

### 9. It does not work. Filter for `lily`, and open one of her denied sessions with a click. What of this session was **not visible** for the firewall?

The rule is right, and Lily still calls. Find out what the firewall knew when it decided.

- Filter: `( user.src eq lily ) and ( action neq allow )`. Take one that is newer than your rule.
- Click the line. Read what stands behind `Encrypted`.

**Answer:** `content`

### 10. The firewall must open the encryption. Add a rule in `Policies`, `Decryption`: source zone `inside`, action `Decrypt`. Commit, and Lily gets her pictures

The firewall steps into the middle of the connection. The computers of the company already trust its certificate authority. That is the condition for all of this.

- Do not forget `Commit`

### 11. Read again what Mary has written in `~/wishes.txt`. Do **not** decrypt the categories `finance` and `health`. Everything else stays open for the inspection

What is technically possible is not always right. At this moment, the firewall could read the bank account of Mary. Write the exception, and put it in the right place.

- The rule with `Do not decrypt` must be number 1.
- Then `Commit`

### 12. Open `Objects`, `Profiles`. Let `standard` block files with **malware** and pages of the category **Phishing**. Then set this profile in the rules `office-web` and `agency`

Now the firewall can read, so let it check what it reads. A profile alone does nothing. It works only in the rules that name it.

- Two boxes, two rules, one `Commit`

### 13. It does not take long. Look into `Monitor`, `Threat`: what is the **name** of the malware that was stopped?

Somebody has been fetching the same bad file for the last hour and a half. Until a minute ago, nobody could see it.

- `Monitor`, then `Threat` in the second line. Wait some seconds if the list is empty.
- Look at the column `Name`, in a line with the kind `virus`.

**Answer:** `paperclip.a`

### 14. Martin has a new desk, and his SSH rule was made for the old address. Change `admin-ssh`: the **group** `admins` from every desk, and nobody else

A rule for an address protects a desk. A rule for a group protects a job. If somebody else sits down at Martin's old desk, he must not reach the servers.

- Source address any, source user `admins`, `Commit`
