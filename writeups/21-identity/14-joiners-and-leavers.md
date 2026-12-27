# The man who left in October

Dylan left the company three weeks ago. Yesterday evening he read the customer list. Compare the staff list with the accounts, close every way that Dylan still has, welcome a new colleague, take back an old role, and lend a big one for an hour only.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/21-identity/14-joiners-and-leavers) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Who is still here?

### 1. Compare the staff list with `sudo hidctl names on`. Two people have left, and still have an account that is on. Who?

Lily keeps the list of people, Harbour ID keeps the list of accounts. Nobody has ever put the two next to each other.

- `cat hr/people.csv` and `sudo hidctl names on`. A last day before today means: gone.
- `comm -12 <(awk -F, 'NR>1 && $5!="" && $5<"2026-11-18" {print $1}' hr/people.csv | sort) <(sudo hidctl names on)`

**Answer:** `dylan and ruth`

### 2. Did one of them use the account after the last day? Look for `dylan` in the log. What did he open on 17 November?

An old account that sleeps is a risk. An old account that was used is an incident. The log knows the difference.

- `grep user=dylan /var/log/harbour-id/auth.log`
- Look at the last line. The event has a name that ends in `opened`.

**Answer:** `customer list`

### 3. Switch off both accounts in Harbour ID. The open session of Dylan must end, too

The first step is the one that hurts him most, because Dylan is signed in at this moment. `off` ends the sessions, too.

```
sudo hidctl off dylan
sudo hidctl off ruth
```

## Every other way

### 4. Dylan also has an account on this Linux server. Lock its password **and** let the account expire

Harbour ID is not the only place that knows him. This server has its own accounts. Lock the password, and set the end of the account to a day in the past.

```
sudo usermod -L -e 1 dylan
```

### 5. A key needs no password. Remove the SSH key of Dylan from this server

The line in this file says: whoever has the other half of the key may come in as Dylan. The other half is on his computer at home.

```
sudo rm /home/dylan/.ssh/authorized_keys
```

### 6. Something of Dylan still works every night at 02:30. Read it. Which file does it send away?

Jobs run without anybody signing in. So they go on when the person is gone.

- `crontab` can show the jobs of another user, with `-u`.
- `sudo crontab -l -u dylan`. The file stands behind `-T`.

**Answer:** `customers.csv`

### 7. Stop this job for ever

Every night at half past two, the customer list left the house. Keep a note of the line for the report, then remove it.

```
sudo crontab -r -u dylan
```

### 8. Find all files under `/srv` that belong to Dylan, and give them to `martin`. The yard still needs them

Dylan did honest work here, too. The berth plan is needed tomorrow. Find what is his, and hand it over.

```
sudo find /srv -user dylan -exec chown martin {} +
```

## Join and move

### 9. Holly Dean starts today. She is in the staff list, but has no account. Give her one in Harbour ID, with the name `holly`

A first day without an account is a day of looking at a wall. The role `staff` is enough. She asks for more when she needs more.

```
sudo hidctl add holly "Holly Dean"
```

### 10. Yesterday at 19:06 somebody used the emergency account `breakglass`, and there was no emergency. Whose computer was it?

The emergency account has no face. But it came from an address, and a person used the same address four minutes earlier.

- `grep breakglass /var/log/harbour-id/auth.log`, and look at `ip=`.
- `grep 'ip=10.20.4.71' /var/log/harbour-id/auth.log | tail`

**Answer:** `jason`

### 11. Jason moved to finance on 1 October. Take the role `admin` back, and cancel the password of `breakglass`, because he knows it

Jason used to work in IT. When he moved, his role went. He gave it back to himself yesterday. Take the role, and also the way in which he got it.

```
sudo hidctl role jason staff
sudo hidctl new-password breakglass
```

### 12. Martin must change a certificate this morning. Do not make him an administrator. **Lend** him the role for at most 60 minutes, and write why

The work needs one hour. The right should live just as long.

```
sudo hidctl lend martin admin 60 "new certificate"
```

### 13. Move the clock two hours on, and check that Martin is `staff` again. Nobody had to remember it

The best rule is the one that nobody has to remember. At the end of the hour the service itself takes the role back, and writes a line about it. You only look.

```
labclock +2h
sudo hidctl show martin
tail -2 /var/log/harbour-id/auth.log
```

## Once more

### 14. One account belongs to no person and to no machine that still exists. Switch it off. Then compare the two lists again: only `breakglass` may be left

A small account is left. Its owner is gone, and so is its printer. After that, run the comparison a second time. The emergency account will still be in it, and that is right: it has an owner and a purpose.

```
sudo hidctl off labelprint
comm -23 <(sudo hidctl names on) <(awk -F, 'NR>1 && ($5=="" || $5>="2026-11-18") {print $1}' hr/people.csv | sort)
```
