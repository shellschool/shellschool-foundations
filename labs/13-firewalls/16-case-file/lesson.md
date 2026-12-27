# Case file: one line too much

## What you'll learn
- To compare what was approved with what was done
- To follow somebody through the logs of a firewall
- To stop an attack in the right order
- To look for the doors that an attacker has opened for himself
- To write a report that others can use

This lab has little new. It puts together what you know from the whole module.

## Why changes are dangerous
Few firewalls are broken by a clever trick. Most of them are opened from inside: on a Friday, in a hurry, for one good reason. The rule works, the supplier is happy, and nobody calls.

- A rule that is **too narrow** is noticed at once. Somebody cannot work.
- A rule that is **too wide** is noticed by nobody, until it is too late.

So companies have rules for changing rules, called **change management**: a written request, an approval, a second person who compares the request with the rule, a copy of the state before, and an end date.

Compare two states with `diff`:

```
diff /var/backups/fw/2026-11-12.v4 /var/backups/fw/2026-11-13.v4
```

## Following the trail
Each log knows a part of the story:

| Question | Where |
|---|---|
| Which rule, who and when? | the comment of the rule, copies, `sudo` in `auth.log` |
| Who came in? | log of the firewall, `IN=eth1` and the address in `SRC=` |
| What did he do then? | the same log, with the address of the **server** as `SRC=` |
| Did he sign in somewhere? | `auth.log`: `Accepted password for ... from ...` |

The second row is the beginning, the third one is the important one. After a break-in, the server that was a victim becomes the attacker. Look at what it does that it has never done before.

Count with the tools that you know:

```
sudo grep 'IN=eth1 .*DPT=22 ' LOG | grep -o 'SRC=[0-9.]*' | sort | uniq -c | sort -n
```

## Throwing him out
The order is important:

1. **Close the door.** Correct the rule.
2. **End what is open.** A firewall with memory lets known connections go on. `sudo conntrack -L -s ADDRESS` shows them, `sudo conntrack -D -s ADDRESS` deletes them.
3. **Isolate the victim.** The server that was taken over must not reach anything any more. You can still get to it, to look at it.
4. **Look for back doors**: new accounts, keys, VPN peers, scheduled tasks, rules.
5. **Make it permanent.** What exists only in memory is gone after a restart, and here the file would even bring the hole back.

Do not switch the server off too early. What is in its memory may be needed as evidence. And do not trust it again: it is set up from a clean source.

## The report
Short, exact, and without guesses:

- What happened, when, and how do we know?
- What was affected?
- What have we done, and what is still open?
- What do we change, so that it does not happen again?

Not in it: whose fault it was. If people are punished for a mistake, the next one will be hidden.

If data of persons was taken, the law in many countries demands a message to the authority within a short time. In the European Union, it is 72 hours.

## Walkthrough
1. `sudo iptables -S FORWARD`: the comment says `CR-118`.
2. `~/CR-118.txt`: port `8443`.
3. `grep` for `IN=eth1` and `DPT=22`: `192.0.2.201`.
4. `grep` for `OUT=eth1` and `SRC=203.0.113.20`: `198.51.100.77`.
5. `/var/log/auth.log.1`: `Accepted password for jason from 203.0.113.20`.
6. `sudo wg show`: `10.66.0.77` is not in the list.
7. `sudo iptables -R FORWARD 1 -i eth1 -s 203.0.113.130 -d 203.0.113.20 -p tcp --dport 8443 -j ACCEPT`.
8. `sudo conntrack -D -s 192.0.2.201`.
9. A rule that drops everything new from `203.0.113.20`, below the one for known connections: `sudo iptables -I FORWARD 3 -s 203.0.113.20 -j DROP`.
10. `sudo wg set wg0 peer KEY remove`, then `sudo wg-quick save wg0`.
11. `sudo netfilter-persistent save`.
12. The report: Friday, 13 November, 17:42; `192.0.2.201`; `app01`; `198.51.100.77`.

## Further reading
- [NIST SP 800-61: Incident Response Recommendations and Considerations](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [NIST SP 800-128: Guide for Security-Focused Configuration Management](https://csrc.nist.gov/pubs/sp/800/128/upd1/final)
- [MITRE ATT&CK T1562.004: Disable or Modify System Firewall](https://attack.mitre.org/techniques/T1562/004/)
