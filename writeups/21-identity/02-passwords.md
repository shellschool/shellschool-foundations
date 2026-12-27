# Passwords nobody has to remember

Mary has one good idea for a password and uses it everywhere. Move her into a password manager, find the dangerous entries, and replace the old password rules of the company, which forced everybody to choose badly.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/21-identity/02-passwords) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## One box, one key

### 1. Open **Strongroom**, and make a master password. Take five words that have nothing to do with each other

The vault is encrypted with a key that is made from this password. It is the only one that Mary must remember from now on. So it must be new and long, and words are easier than signs.

- If it says too weak: more words, and none that belong together, such as `one two three four five`.

### 2. Open the tab `Check`. The rope shop was broken into last week. Which other entry of Mary falls with it?

The thieves now have the name and the password of Mary from the rope shop. They will try both at many other places, by program, in the same night. The check compares all entries with each other.

- Open the tab `Check` in Strongroom.
- Look at the group `Used more than once`.

**Answer:** `canteen`

### 3. Open the tab `Generator`: 20 random characters, with digits and signs. How many bits of strength does it show?

The generator uses chance and nothing else. So it can say exactly how strong the result is. Each character is one of 66 signs, and that is worth about six bits.

- The tab `Generator`, with `Random characters`.
- Set the length to 20, and leave both boxes ticked.

**Answer:** `121`

### 4. Now choose `Words`. How many words do you need for 60 bits?

Words chosen by chance are strong too, if there are enough of them. An attacker may know the list of words, and it does not help him: he does not know which ones the dice have chosen.

- Choose `Words`, and move the slider.
- Each word of this list is worth 10 bits.

**Answer:** `6`

### 5. Give the entry `Canteen` a password of its own, made by the generator, with 80 bits or more

One password for each door. Mary will never see this one again, and she does not have to. The manager types it for her.

- `Canteen`, `Change`, `Generate`, `Save`.
- In real life, change it on the website first, and then store it.

## Rules from another time

### 6. Now Harbour ID. Sign in there as mary, open `Security`, and try the new password `grey otter paints the shed`. The page refuses it. Read why

Mary did everything right this time: five words, 26 characters. Attackers would need years. The page says no, and it would happily accept `Summer2026!`. That is what bad rules do.

- Press `Change it`.
- The answer: it needs a capital letter, a digit and a sign.

### 7. These rules are from another time. Set the ones of NIST: 15 characters or more, no rule about kinds of characters, no end after 90 days, and a list of leaked passwords

Now repair the rules themselves. Four lines, and hundreds of people choose better passwords from tomorrow on. The numbers come from the standard, so you do not have to argue about them.

```
sudo sed -i 's/^PASSWORD_MIN_LENGTH.*/PASSWORD_MIN_LENGTH = 15/; s/^PASSWORD_MUST_MIX.*/PASSWORD_MUST_MIX = False/; s/^PASSWORD_MAX_AGE_DAYS.*/PASSWORD_MAX_AGE_DAYS = None/; s/^PASSWORD_BLOCKLIST.*/PASSWORD_BLOCKLIST = True/' /srv/harbour-id/settings.py
sudo systemctl restart harbour-id
```

### 8. Test the list: try to change the password to `passwordpassword`

Sixteen characters, long enough for the new rule. But every attacker knows this one, too. For such cases there is the list. It is compared at the moment when somebody chooses a password.

- The answer: this password is in the lists of the attackers.

### 9. And now give Mary a good password in Harbour ID: a passphrase, or one from the generator

Try the passphrase from before, or let Strongroom make a password. Nothing stands in the way now, and nobody has to think about capitals.

- Old: `Lantern-Quay-7`.
- New: `grey otter paints the shed`.
- Then `Change it`.

### 10. Write the same password into the entry `Harbour ID` in Strongroom

A password that is only in Harbour ID is lost by tomorrow. Real managers notice the change and offer to store it. Here you do it by hand.

- If you forgot what you chose: change it once more on the page `Security`, and store that one.

## The honest box

### 11. A mail from a stranger leads to `https://id-harbourline.example/login`. Open it, and press `Fill in Tidebrowser` in Strongroom

Look at this page. The colours, the words and the form are the same as on the real one. Somebody rented the name `id-harbourline.example` yesterday. A person sees what he expects. The manager sees only the address.

- Nothing is filled in.
- Read the message below the button.

### 12. The same on the real page: sign out, open `https://id.harbourline.lab/login`, let Strongroom fill it in, and sign in

And here the address fits, letter by letter. You type nothing, so nobody can read over your shoulder, and you cannot type it into the wrong page.

- If the page says that the password is wrong, the entry in Strongroom is not up to date.

### 13. Tyler wants to use `lighthouse`. Ask `leaks.example` how often it was seen, but send only the first five digits of its SHA-1

Tyler does not have to tell his password to anybody. Not even to a service that wants to help. Five digits of the hash are enough, and the rest you compare yourself.

- `printf lighthouse | sha1sum` gives 40 digits. The first five go into the address.
- `curl -s https://leaks.example/range/0EBE5`, and look for the other 35 digits with `grep -i`.

**Answer:** `105233`

### 14. Clean up the rest: the check of Strongroom must find nothing any more

Two entries are left. The rope shop was broken into, so its password is known to thieves now. And `football` has been in every list for twenty years.

- If `Harbour ID` is in the list, too: take a longer passphrase, on the page and in Strongroom.
