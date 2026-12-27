# Zones and rules

## What you'll learn
- To divide a network into zones
- What a DMZ is, and why companies have one
- To write rules that allow only what is needed
- To find rules that never work
- What the last rule of every firewall should be

## Zones
A **zone** is a part of the network in which all computers have the same tasks and the same level of trust. The firewall stands between the zones. It has a network card in each of them, and every packet from one zone to another must pass through it.

| Zone | Who is there | Trust |
|---|---|---|
| **outside** | the internet, everybody | none |
| **dmz** | servers that strangers may reach: web, mail | little |
| **inside** | the office | medium |
| **servers** | databases, files, the sign-in server | high, and well protected |
| guests, cameras, machines ... | depends on the company | little |

Inside one zone, the packets do not pass the firewall. It cannot protect one computer of the office from its neighbour. The more zones, the shorter the way of an attacker. This is called **segmentation**.

Rules for zones are easier to read than rules for addresses: "from outside to dmz" stays right, even when the provider or the addresses change.

## The DMZ
A web server must be reachable for strangers. So sooner or later somebody will find a hole in it. The question is: what can he reach from there?

If the server stands in the office network, the answer is: everything. That is why it stands in a zone of its own. The name **DMZ**, demilitarised zone, comes from a strip of land between two countries that belongs to neither.

| From | To | Allowed? |
|---|---|---|
| outside | dmz | yes, but only the ports of the services |
| inside | dmz | yes, what is needed |
| dmz | inside | **no** |
| dmz | servers | only single connections, such as web server to database |
| outside | inside, servers | **no**, never |
| inside | outside | yes, but not everything |

The third line is the most important one. If a server in the DMZ suddenly knocks at computers of the office, it has probably been taken over.

## Writing a rule
Every firewall, whatever it is called, asks the same questions:

| Field | Question |
|---|---|
| Name, description | what is it for? Who wanted it, and when? |
| Source zone and address | from where? |
| Destination zone and address | to where? |
| Service | which protocol and port? `tcp/443` |
| Action | **allow**, **deny** (silent), **reject** (with an answer) |
| Log | write a line about it? |

An empty field means **any**. Each `any` is a small hole, so ask every time whether it is needed.

Work with **objects**. An object is a name for an address, a network or a port: `web01` for `203.0.113.20`. The rules become readable, and if the address changes, you change it in one place.

The good principle has a name: **least privilege**. Everybody gets what he needs for his work, and nothing more. "The web server may reach port 5432 of the database server" is a good rule. "The DMZ may reach the servers" is not.

On most firewalls of this kind, you first work on a copy, the **candidate configuration**. Nothing changes until you press **Commit**. Then all changes count at the same moment, and the firewall checks them first and warns you.

## First match, and shadows
The rules are read from top to bottom. The first one that fits decides, and the rest is not even looked at. So:

- Exceptions stand above the general rule.
- A rule that covers everything of a later one makes that one useless. It is **shadowed**. It never gets a packet, and its hit counter stays at 0.

```
2  partner     from partner-net   allow
3  block-bad   from bad-laptop    deny       <- the laptop is in partner-net. Never reached
```

A shadowed deny is dangerous: somebody thinks that the laptop is blocked. A shadowed allow is only confusing. Good firewalls warn at the commit. For others there are tools, or your eyes: read from the bottom, and ask for each rule which one above could take its packets.

The worst rule of all is **any, any, any, allow**. It comes "for a test", "for today", "because it did not work otherwise". And then it stays, because everything works. Everything, for everybody.

If something does not work, open exactly this one thing. The log tells you which.

## Deny or reject
**Deny** throws the packet away without a word. The other side waits, until its patience ends. That is right for the internet.

**Reject** sends an answer: "refused". Inside the company, it is friendlier, because the program reports the error at once, and the help desk gets a clear message.

## The last rule
Between two zones, a good firewall forbids everything that no rule allows. This is the **default deny**. But on many products, the default works silently. Therefore the last rule is often written by hand:

```
deny-all    any -> any    any service    deny    log: yes
```

It is called the **clean-up rule**. It changes nothing for the packets, but everything for you: now the log shows what people and programs have tried. Look at it, above all at lines whose source is one of **your own** computers.

Check the list of rules at fixed times, for example twice a year:

1. Which rules have had no hits for months?
2. Which ones have `any` in a field where it is not needed?
3. Does anybody still know the person in the description?
4. Is the order still right?

## Walkthrough
1. Seawall, `Network`: the line of `eth2`
2. `Add zone`, name `servers`. Choose it in the line of `eth3`. `Commit`
3. `Policies`, `Add`: name, source zone, destination zones, service `web`. `Commit`
4. `Commit` again, and read
5. Click the rule `temporary`, `Delete`, `Commit`
6. `Add`: `web-in`, from outside, to dmz, destination `web01`, service `web`. `Commit`
7. `Objects`, `Addresses`, `Add`. Then the rule `mail-in` with `tcp/25`. `Commit`
8. `web-to-db`: from dmz, source `web01`, to servers, destination `db01`, service `postgres`
9. `admin`: from inside, source `pc1`, to dmz and servers, service `ssh`
10. Click `block-bad`, `Move to top`, `Commit`
11. `no-inside`: from inside, action Reject, at the end
12. `deny-all`: everything any, action Deny, log on, at the very end
13. `Monitor`: click the word `deny-all` in the table, and look at the sources

## Further reading
- [NIST SP 800-41: Guidelines on Firewalls and Firewall Policy](https://csrc.nist.gov/pubs/sp/800/41/r1/final)
- [CISA: Layering Network Security Through Segmentation](https://www.cisa.gov/resources-tools/resources/layering-network-security-through-segmentation)
- [CIS Critical Security Controls: 4, 12 and 13](https://www.cisecurity.org/controls)
