# What could go wrong?

## What you'll learn
- What an asset is, and why it needs an owner
- How to find things that nobody wrote down
- The difference between threat, vulnerability, impact and risk
- How to rate a risk with two numbers

## Assets and owners
An **asset** is everything that has value for the company. Most people think of computers. The list is longer:

| Type | Examples at Harbourline |
|---|---|
| Data | Customer database, personnel files, price list |
| Software | Customer portal, crane control |
| Hardware | Servers, laptops, the screen in the hall |
| People | The two drivers with a licence for the big crane |
| Places | The server room, the yard |

An **inventory** is the list of all assets. It is boring and it comes first in almost every guide to security: the first two of the CIS Controls are "Inventory and Control of Enterprise Assets" and "Inventory and Control of Software Assets". You cannot protect what you do not know.

Each asset needs an **owner**. The owner is the person who

- decides who may use it and how much protection it needs,
- answers for it if something goes wrong.

That is not the person who uses it most, and not the person who repairs it. The one who takes care of the technology is often called the **custodian**.

## What nobody wrote down
Devices and programs that the company does not know about are called **shadow IT**. They nearly always begin with a good intention: something was too slow or forbidden, and somebody helped himself.

How do you find them? Compare two lists that were made in different ways. The inventory was written by people. But the network writes a list, too: every device that wants an address asks the DHCP server, and the server notes each **lease**:

```
lease 10.20.4.52 {
  starts 3 2026/11/18 06:12:00;
  binding state active;
  hardware ethernet 00:1b:21:3a:4f:52;
  client-hostname "WS-PAIGE";
}
```

Useful commands:

```
grep '^lease' /var/lib/dhcp/dhcpd.leases       all addresses
grep client-hostname /var/lib/dhcp/dhcpd.leases     all names
cat ~/inventory.csv                             what we know
```

And walk through the building with open eyes. That finds more than any program.

## How much is it worth?
The worth of an asset is not its price. It is the damage if you lose it. Rate each of the three goals separately, because the answers differ. The scale of Harbourline:

| Rating | Meaning |
|---|---|
| Low | Annoying. A bad day, not more |
| Medium | Expensive. Thousands of pounds, or many angry customers |
| High | Threatens people or the whole company |

Do not guess. Ask the owner two questions: "What happens if a stranger reads it, if it is wrong, if it is away for a day?" And: "Has it happened before?"

## Four words that people mix up

| Word | Question | Example |
|---|---|---|
| **Threat** | What or who could do harm? | A thief, a storm, a careless colleague |
| **Vulnerability** | Which weakness lets it happen? | A box without a password |
| **Impact** | What does it cost us? | Half of the customers leave |
| **Risk** | How likely is it, and how bad would it be? | The whole story together |

A sentence keeps them in order:

> Because of **a storage box without a password**, **a data thief** could reach **the copy of the customer database**. Then **the contracts are for sale**.

NIST sorts threats by their source: **adversarial** (somebody wants to harm you), **accidental** (somebody makes a mistake), **structural** (technology fails) and **environmental** (nature, or the supply of power and water).

## Take one part away
A risk needs a threat, a vulnerability and an asset at the same time. Take one of them away, and nothing happens. That shows you where you can work:

- The **threat**: thieves and storms exist, whether you like it or not. You rarely change that.
- The **vulnerability**: this is where most of security work happens. Repair it, close it, cover it.
- The **asset**: sometimes the best idea. Delete data that you do not need, and nobody can steal it.

## Two numbers for each risk
Give each risk two numbers from 1 to 5, and multiply them.

| | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| **Likelihood** | Once in 20 years | Once in 5 years | Once in 2 years | Every year | Every month |
| **Impact** | A bad day | Some thousand pounds | A bad month | Threatens the company | People die, or the company ends |

| Score | Colour | What we do |
|---|---|---|
| 1 to 4 | low | Live with it |
| 5 to 9 | medium | Plan something |
| 10 to 16 | high | Act soon |
| 17 to 25 | critical | Act now |

Two warnings:

- The numbers are only as good as the facts behind them. Write down **why** you chose them: past incidents, the experience of neighbours, numbers of insurers.
- Multiplication hides something. A small daily annoyance and a rare catastrophe can have the same score. Look at every risk with an impact of 5 separately.

Every company has its own scale. What matters is that all people in the company use the same one. In a later lab you decide what to **do** about each risk.

## Walkthrough
1. In the **Asset Inventory**, open `Crane control`. Tyler decides about it and answers for it: he is the owner.
2. `grep '^lease' /var/lib/dhcp/dhcpd.leases` and `cat ~/inventory.csv`: 10.20.4.77 is missing.
3. `cat ~/notes/walk-around.txt`: a box under the desk of Owen, since 2024.
4. `Add asset`: a name, type Hardware, owner Owen Price, address 10.20.4.77. Then `Save`.
5. Customer database: C High, I Medium, A Low.
6. Crane control: C Low, I High, A High.
7. Public price list: C Low, I Medium, A Low.
8. **Risk Register**, tab `Describe a risk`: the copy of the customer database, a data thief, a storage box without a password, the contracts are for sale.
9. The crane control, a power cut, a missing emergency battery, a container hangs in the air. And: the backups, a fire, only one room, everything is gone.
10. Open R1 in the tab `Register` and take the parts away. Leave only the vulnerability taken away.
11. R1: 4 and 4. R2: 4 and 2. R3: 1 and 5.
12. The tab `Matrix` shows it: R1 has 16 points and comes first.

## Further reading
- [NIST SP 800-30 Rev. 1: Guide for Conducting Risk Assessments](https://csrc.nist.gov/pubs/sp/800/30/r1/final)
- [CIS Controls](https://www.cisecurity.org/controls)
- [NCSC: Risk management guidance](https://www.ncsc.gov.uk/collection/risk-management-collection)
