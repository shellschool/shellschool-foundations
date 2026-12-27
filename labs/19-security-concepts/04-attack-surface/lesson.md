# The doors of the company

## What you'll learn
- What an attack surface is, and why a smaller one is better
- How to see which doors of a server are open
- The three answers for every door: close, guard or keep
- Why people, buildings and suppliers belong on the same map

## All ways in
The **attack surface** is the sum of all points where somebody could try to get in, change something or take something out. One single point is an **entry point**. The way that an attacker really takes is called an **attack vector**.

| Kind of door | Examples |
|---|---|
| Network | A website, remote control, a database, Wi-Fi, cameras |
| People | The front desk, the telephone, every mailbox |
| Building | Doors, keys, bins full of paper, a free network socket in the hall |
| Suppliers | Remote maintenance, software that updates itself, the cleaning company |

Attackers do not look for the strongest door. They walk around the house and look for the forgotten one.

## Which ports are open?
On a server, every program that waits for visitors **listens** at a port. This command shows them:

```
ss -tln
State   Recv-Q  Send-Q   Local Address:Port    Peer Address:Port   Process
LISTEN  0       128            0.0.0.0:22           0.0.0.0:*
LISTEN  0       511            0.0.0.0:80           0.0.0.0:*
LISTEN  0       128          127.0.0.1:8712         0.0.0.0:*
```

`-t` means TCP, `-l` means listening, `-n` means numbers instead of names. With `sudo ss -tlnp` you also see which program it is.

Look at the **local address**:

| Address | Who can knock |
|---|---|
| `0.0.0.0` or `[::]` | Everybody who can reach this machine over the network |
| `127.0.0.1` or `[::1]` | Only programs on the machine itself |
| `10.20.4.20` | Everybody who can reach this one address |

## Close, guard or keep
Ask one question for each door: **who needs it?** If you do not know, ask the people, and give them a day to answer. Then there are three possibilities.

1. **Nobody needs it: close it.** Not a rule in front of it, but switched off. What does not run cannot be attacked, and it never needs an update.
2. **Some people need it: guard it.** Only from certain addresses, only with a good sign-in, only at certain times.
3. **Everybody needs it: keep it.** Then this door gets your time: updates, careful programs, somebody who reads its log.

To stop a service for good, you need both parts, because `stop` alone lasts only until the next restart:

```
sudo systemctl disable --now telnet-gateway
```

## A wall with two gates
A **firewall** refuses connections before a program sees them. The best rule comes first: **refuse everything, and then allow what is needed**. This is called default deny. The other way round, you would have to know every bad thing in advance.

On Ubuntu, `ufw` does this. Refusing everything that comes in is its standard setting.

```
sudo ufw allow 80/tcp                                      the portal, for everybody
sudo ufw allow from 10.20.4.0/24 to any port 22 proto tcp  SSH, only from the office
sudo ufw enable                                            switch it on
sudo ufw status verbose                                    look at the result
```

Allow SSH **before** you switch it on. Otherwise you lock yourself out.

## Secure defaults
Devices come from the factory with settings that are easy, and not safe: everything is on, and the password is `admin`. The lists with these passwords are public, and programs try them on every device that they find.

**Secure by default** means that the safe setting is there from the beginning, and you must decide to be less safe. When you buy or build something, ask for it. When you set something up, do this first:

- Change the password from the factory. Every device gets its own one.
- Switch off what you do not use.
- Install the updates, and find out how long there will be some.

## Doors without a cable
**People.** Nobody has to break anything if a friendly voice asks for the password and gets it. Do not ask people to be "more careful". Give them a short rule that helps in the moment: *nobody ever asks for a password. In doubt, hang up, and call back on the number in our own list.* The next lab is about this.

**Building.** Who holds a server in his hands does not need a password. So the room is locked, and the key is not beside the door. A list of who went in costs nothing.

**Guests.** Visitors want the internet, and not your office. Give them a network of their own.

**Suppliers.** If a supplier can reach your systems at any time, then everybody who breaks into the supplier can do it as well. Open his way only when he works, and look over his shoulder.

## The price of a closed door
You could make the surface zero: no network, no visitors, no telephone. Then there is also no company. The aim is the **smallest surface with which everybody can still work**. That is why you ask first, and close afterwards.

And do it again every few months. Doors come back: a test here, a new camera there. The test portal in this lab was meant for four weeks.

## Walkthrough
1. All **10** doors on the map are open.
2. `ss -tln`: five ports at 0.0.0.0 (22, 23, 80, 5432, 8081).
3. `sudo systemctl disable --now telnet-gateway`
4. `curl http://localhost:8081/`: real bookings from 2024, with admin / admin.
5. `sudo systemctl disable --now portal-test`
6. `sudo ufw allow 80/tcp`, then `sudo ufw allow from 10.20.4.0/24 to any port 22 proto tcp`, then `sudo ufw enable`.
7. `systemctl status postgresql` and `sudo ufw status verbose`: it runs, and no rule allows 5432.
8. `grep -c factory ~/notes/devices.csv` gives 5.
9. On the map: each device gets its own password, and the guests get a network of their own.
10. The access of the crane maker is opened only when he calls.
11. The key goes to Lily, and the front desk gets a clear rule.
12. Only port **80** is still open, on purpose.

## Further reading
- [NIST glossary: attack surface](https://csrc.nist.gov/glossary/term/attack_surface)
- [CISA: Secure by Design](https://www.cisa.gov/securebydesign)
- [NCSC: Supply chain security guidance](https://www.ncsc.gov.uk/collection/supply-chain-security)
