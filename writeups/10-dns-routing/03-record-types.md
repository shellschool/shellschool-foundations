# Types of records

A name can hold much more than an address. Read ten types of records of two companies, and find out what a domain tells everybody about its owner.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/10-dns-routing/03-record-types) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Addresses and other names

### 1. Which IPv6 address does `harbourline.lab` have? The type is `aaaa`

A name can have an IPv4 address and an IPv6 address. They are different types, so each needs its own question. Many people check only the first one, and forget that the second leads to the same server, perhaps past the firewall.

- The type stands behind the name.
- `dig harbourline.lab aaaa +short`

**Answer:** `2001:db8:113::20`

### 2. `www.harbourline.lab` is only another name. For which one?

www is only a nickname here. The advantage: if the server moves, only one record has to be changed, and all nicknames follow.

- Ask for the type `cname`, or look at the first line of the answer to a normal question.
- `dig www.harbourline.lab cname +short`

**Answer:** `harbourline.lab`

### 3. `tickets.harbourline.lab` leads out of the company. To which domain?

A nickname may also lead into another company. This one shows that Harbourline does not run its ticket system itself. A stranger now knows which provider it is.

- The same question for `tickets.harbourline.lab`.
- `dig tickets.harbourline.lab cname +short`

**Answer:** `deskly.example`

## Mail and responsibility

### 4. Which server gets the mail for `harbourline.lab` first?

Mail does not go to the address of the domain. The sender asks for the MX record. The number is no rating, it is an order: lowest first.

- `dig harbourline.lab mx +short`
- There are two lines. Which has the smaller number?

**Answer:** `mail.harbourline.lab`

### 5. Ask who runs the name servers of `harbourline.lab`

Harbourline does not run its public name servers itself, either. The type NS shows who does it. For an attacker this is interesting: who controls these servers controls every name of the company.

```
dig harbourline.lab ns
```

### 6. Ask for the `soa` record. Which serial number does the zone have?

Each zone begins with one SOA record. It holds the version of the zone and the times for its copies. In the lab about zones you will write one yourself.

- `dig harbourline.lab soa +short`, or with `+multiline` to see what each number means.
- The serial is the first of the five numbers.

**Answer:** `2026111701`

### 7. The same record holds a mail address, with a dot in place of the @. Which one is it?

If something is wrong with a domain, somebody must be reachable. The mail address stands in the SOA record. A @ has another meaning in a zone file, so a dot stands in its place.

- It is the second word of the SOA record.
- The first dot becomes a @, and the last dot falls away.

**Answer:** `hostmaster@harbourline.lab`

## What strangers learn

### 8. Look at the `txt` records. Which product has Harbourline registered there?

A TXT record can hold any text. Often it proves to a service that the domain is really yours. Such notes are forgotten quickly, and remain readable for the whole world.

- `dig harbourline.lab txt +short`
- One line is about mail. The other one ends with a code.

**Answer:** `docwriter`

### 9. Where is the telephone system? Ask for `_sip._tcp.harbourline.lab`, type `srv`. On which port does it listen?

Telephones find their server with an SRV record. It is the only one of these types that also names a port. The name begins with two parts with an underscore: the service and the protocol.

- `dig _sip._tcp.harbourline.lab srv +short`
- The four values are priority, weight, port, host.

**Answer:** `5060`

### 10. Who may issue certificates for this domain? The type is `caa`

There are many authorities that can issue certificates. With a CAA record, the owner of a domain says: only this one. It makes it harder for others to get a false certificate for your name.

- `dig harbourline.lab caa +short`
- The name stands in quotes, behind the word `issue`.

**Answer:** `tideca.example`

### 11. Ask for the name of `198.51.100.62` with `-x`. For which name does dig really ask? Look at the QUESTION SECTION

dig hides a trick from you. It turns the address round and adds an ending, because the tree of names becomes more exact to the left, and addresses become more exact to the right.

- `dig -x 198.51.100.62`, this time without `+short`.
- Look at the line below QUESTION SECTION, without the `;` in front.

**Answer:** `62.100.51.198.in-addr.arpa`

### 12. Ask for `banana.preview.harbourline.lab`. Nobody has ever made this name. Which address comes back?

Developers need new names every day, so somebody made a record with a star. It fits every name that does not exist otherwise. If you test which names a company has, such a star gives you a yes to everything.

- Ask for the name, as usual.
- `dig banana.preview.harbourline.lab +short`

**Answer:** `203.0.113.40`

### 13. Write the `ns`, `mx`, `txt` and `caa` records of `harbourline.lab` into `~/records.txt`

Now collect what you have found for the insurance. One question for each type is a lot of typing, so let a loop do it. This way nothing is forgotten, and you can repeat it next year and compare.

```
for t in ns mx txt caa; do dig +noall +answer harbourline.lab $t; done > ~/records.txt
```
