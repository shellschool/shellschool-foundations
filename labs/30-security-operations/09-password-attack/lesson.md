# The loud one and the quiet one

Somebody tries passwords at your door every day. Most of it is noise from machines that try the whole internet. You cannot look at everything. So you need to know which attack is only loud, and which one is dangerous.

## What you'll learn
- The difference between brute force and password spraying
- What the codes of a failed sign-in say
- To ask for the first success after many failures
- How a stolen password moves on inside
- Why a limit per account is not enough

## Three ways to guess
| | Brute force | Password spraying | Stuffing |
|---|---|---|---|
| Names | One or a few | Many | Many |
| Passwords | Very many for each name | One or two for all | One for each name, from stolen lists |
| Speed | Fast | Slow, with pauses | Often from many addresses |
| Looks like | A hammer on one door | One key, tried on every door | Somebody with a bunch of real keys |
| Stopped by | Limit per account, locking | Limit per **address**, a second factor | A second factor, new passwords |

**Password spraying** works because in every company somebody has `Autumn2026!`. With 24 names, one try is enough surprisingly often. And because each account sees only one mistake every half hour, no account is locked and no simple alert appears.

### Which table shows what?
```
index=vpn action=failure | stats count by user                     finds brute force
index=vpn action=failure | stats count dc(user) as users by src    finds spraying
```

Look at a picture of the same evening from both sides. By user: everybody has three mistakes, like on a Monday. By address: one address knows 24 names. **Turn the table around** when you find nothing.

If the attacker uses many addresses, look at a third side: how many different users failed in the last hour, all together? On a normal evening it is two. Suddenly it is thirty.

## Reading a failed sign-in
Windows writes event **4625** for a failure and **4624** for a success. In the failure there are two codes, `Status` and `SubStatus`:

| Code | Means |
|---|---|
| `0xC000006D` | Name or password was wrong |
| `0xC000006A` | The name exists, the password is wrong |
| `0xC0000064` | There is no such name |
| `0xC0000234` | The account is locked |
| `0xC0000072` | The account is switched off |
| `0xC0000071` | The password has expired |

Many `0xC0000064` in a row: somebody is guessing names. Event **4740** says that an account was locked, and by which computer. More about Windows events is in module 4, lab 9.

On Linux, `sshd` writes `Failed password for root` when the name exists, and `Failed password for invalid user admin` when it does not.

## The first success
Failures are noise. The question that counts is always the same:

> Did the same address, or the same user, get in **afterwards**?

```
src=203.0.113.140 action=success
```

640 failures and no success is a loud evening and a closed door. 71 failures and **one** success is an incident.

If you find a success, ask: with a second factor? From where does this person normally come? What did the account do next?

### Second factor: "not set up"
A company may say "everybody has a second factor", and be wrong. There is always somebody in between: a new telephone, the first day, a service account, an old exception. Attackers find these gaps because they try everybody. So search for them yourself, before they do. In a VPN or cloud log, look for successful sign-ins **without** a second factor.

## Moving on
A stolen password is only the first step. What comes next is similar every time:

1. Sign in once, from a new address, often hours later, or sold to somebody else
2. Look around: which servers, which groups?
3. Try to become administrator, with guessed passwords or with other tricks
4. Reach the server with the money or the data

In the log you follow him by the address that he has **now**. At Harbourline, a laptop of the company keeps its office address also through the VPN. A device that the VPN does not know gets one from 10.20.9.x, and the log shows it in the field `assigned`. Many companies give every VPN user such an address. From there on, search for this address:

```
index=vpn user=judy                       assigned=10.20.9.144
src=10.20.9.144                           everything that he does inside
```

And give yourself a limit in time: 10.20.9.144 may belong to somebody else tomorrow.

## What to do
- **Account**: lock it, end its sessions, new password, set up the second factor.
- **All others** that were tried with the same password: did it fit anywhere else? Not only at the VPN, also at the mail.
- **Limits**: per account **and** per address. Careful with locking: with it, an attacker can lock out the whole company on purpose.
- **Common passwords** forbidden: NIST recommends comparing new passwords with a list of known bad ones, instead of forcing a change every month.
- **ssh from the internet**: only with keys, or not reachable at all.
- **A rule**: "10 or more different users from one address within an hour". You will write it in lab 12.

## Walkthrough
1. Open A-2201, "Look at the events". Count the failures.
2. `src=203.0.113.77 action=success`, last 7 days, without any index.
3. `index=vpn action=failure | stats count dc(user) as users by src | sort -users`.
4. `index=vpn src=203.0.113.140 | stats count by user`.
5. Look at the times of one user.
6. Add `action=success`.
7. The field `mfa` in this event. In the alert A-2202, click on `judy`.
8. `index=vpn user=judy`, after 23:00.
9. `src=10.20.9.144`, look at the fields `user` and `host`.
10. Open the last event 4625 of this account.
11. "Respond...", "Lock an account".
12. For each alert: verdict and one sentence. A-2202 and A-2203 are one story.
13. The table from step 3, with `| where users>=10`. Then "Save as...", "Saved search".

## Further reading
- [ATT&CK T1110.003, Password Spraying](https://attack.mitre.org/techniques/T1110/003/)
- [NIST SP 800-63B, Authentication and Authenticator Management](https://pages.nist.gov/800-63-4/sp800-63b.html)
- [4625(F): An account failed to log on, Microsoft](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4625): all codes
- [Password guidance: simplifying your approach, NCSC UK](https://www.ncsc.gov.uk/collection/passwords/updating-your-approach)
