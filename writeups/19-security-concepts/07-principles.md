# Trust nobody, politely

One stolen password should not open the whole company. Take away what nobody uses, separate what must not be in one hand, and write a policy that checks instead of trusts.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/19-security-concepts/07-principles) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Eleven years of rights

### 1. Open **Access Review** and choose Tyler. If somebody steals his password, how many of the 8 systems can he reach?

Every right of an employee is also a right of the person who steals his account. So look at the list with the eyes of a thief. Tyler has changed his department twice, and nobody ever took anything away.

- In the Access Review, choose Tyler Marsh.
- Press `What if the password of Tyler is stolen?`

**Answer:** `7`

### 2. Read what Tyler does for a living, and take away all the rest

Read what he does: he looks up bookings, and he makes the plan for the cranes. The line `Last used` helps you. Take away all the rest. If you take away too much, he cannot work, and the button for the working day will tell you.

- Bookings `Read`, Crane control `Change`, and everywhere else `No access`.

### 3. Two people have a conflict of duties. Take one right from each of them, so that both conflicts are gone and both can still work

Two people have the note `Conflict of duties`. Neither of them did anything wrong. But each of them holds two rights that together are dangerous. Read the red text, and decide which of the two rights the job really needs.

- Grace: Supplier list `Read`.
- Martin: Log archive `Read`.

### 4. Go through the others. At the end nobody has a right that he does not need. Then press **Try a normal working day**

Now the others. For each right ask: is it used, and what for? A review is finished only when everybody can still work. If you do not check that, people begin to share accounts, and that is worse than before.

- Set these three to `No access`, and press `Try a normal working day`.

### 5. Steal the password of Tyler once more. How many systems can the thief reach now?

The same thief, the same password. What has changed is not the lock, but what is behind the door. This is the reason for all the work: you cannot prevent every theft, but you can decide in advance how much it is worth.

- Choose Tyler, and press the red button again.
- Read the first line below.

**Answer:** `2`

## One command instead of all

### 6. On `files01`, Owen may do everything as root. Give him only what he needs: `/usr/bin/systemctl restart label-printer`

On the server it is the same story. Owen should restart the label printer, and in a hurry he got everything. Edit the file with `visudo`: it checks the rule before it saves it. A mistake in such a file can lock out everybody.

```
echo 'owen ALL=(root) NOPASSWD: /usr/bin/systemctl restart label-printer' | sudo tee /etc/sudoers.d/yard
```

## The place is no proof

### 7. Open the **Policy Desk** and try the policy of today. How many requests were let in that should have been refused?

Eleven years ago, the policy was simple: whoever is in the office is good. Let it decide about ten requests of yesterday. Four of them were honest work. The others were not. Look at how the door was opened for them.

- Open the Policy Desk, and press `Try it with the requests of yesterday`.
- Count the red ones in the list.

**Answer:** `6`

### 8. Change only the first rule: the office network is no proof any more. Try it again, and see whom it stops

Begin with the oldest mistake. An unknown laptop hung on a socket in the meeting room, and that was enough. Change only this rule and nothing else, so that you see what it does alone.

- The unknown laptop is refused now.
- The others still get in, because nobody asks anything else yet.

### 9. Now the other rules, until all ten requests are decided well

Now ask the right questions at the door: who are you, with which device, and does your job need this? Read the red notes. Each of them tells you which question is still missing. The honest four must always get in.

- `Only healthy devices of the company`, second proof `Always` (or `Only from outside`), `Only for people whose job needs it`, `Refuse it`.
- Then try it again.

## When one layer fails

### 10. One layer fails: set the second proof to `Never`, and leave the rest. How many attackers get in now?

You have five layers now. Each of them can fail one day. So break one on purpose, here where it costs nothing: imagine that the second proof does not work any more. Before you press the button, guess how many get in.

- Set `A second proof beside the password` to `Never`, and leave everything else.
- Press the green button and count the red ones.

**Answer:** `1`

### 11. Put it back. All ten must be right again

One out of six, although a whole layer was gone. That is the value of different layers. Now repair it, because the thief with the laptop is still around.

- `Always`, and then `Try it with the requests of yesterday`.

### 12. Open **Five pictures**, and give each of them the name of its principle

To finish, five pictures from outside of the computer world. If you find these ideas in a hotel or at the airport, you have understood them, and nobody can sell you an expensive box with the same name any more.

- Castle: `Defence in depth`.
- Hotel: `Least privilege`.
- Signatures: `Separation of duties`.
- Airport: `Zero trust`.
- Saw: `Secure defaults`.
