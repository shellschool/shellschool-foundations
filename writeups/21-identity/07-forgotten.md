# The side door

The front door has good locks now, so the stranger takes the side door, "Forgotten your password?". Find out how he became Tyler, calculate a link that you never received, and rebuild the way back into an account so that only its owner can use it.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/21-identity/07-forgotten) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## How he became Tyler

### 1. How did the stranger get a new password for Tyler on 17 November? Look at `by=` in the line `password-reset`

Nobody guessed the 25 characters of Tyler. Nobody needed them. The log shows three failures and then a new password, all within five minutes. The word behind `by=` tells you which door it was.

- Look for all lines about tyler from the evening.
- `grep 'user=tyler' /var/log/harbour-id/auth.log | tail`

**Answer:** `question`

### 2. He needed four tries for the name of the first ship. Then he had it. Where does he know it from? Find the name

The page asks for the name of the first ship. The stranger needed some tries, and perhaps he read a little in between. The company itself had printed the answer.

- There is a file in your home folder that was made for customers.
- `cat newsletter.txt`

**Answer:** `aurora`

### 3. Throw him out and cancel the password of Tyler. Then switch off the way with the question for everybody

First the intruder, then the hole. If you close the hole and forget the session, he stays inside. If you throw him out and leave the hole, he is back in a minute.

```
sudo hidctl end tyler
sudo hidctl new-password tyler
sudo sed -i 's/^RESET_BY_QUESTION.*/RESET_BY_QUESTION = False/' /srv/harbour-id/settings.py
sudo systemctl restart harbour-id
```

## A link by email

### 4. Now there is a link by email. Try it as Mary: `Forgotten your password?`, then her mailbox, then a new password

Play the normal way once, as an honest person who has forgotten the password. It looks fine. The page is friendly, the mail arrives, and the new password works.

- Type a new password with 15 characters or more, for example `grey otter paints the shed`, and `Save`.

### 5. Look at the link again. The `token` is a number with ten digits. What does it count?

Only ten digits, no letters. That is suspicious. Ask for a second link and compare: the number has grown by a few. You have met this number three labs ago.

- Compare the token with the output of `date +%s`.

**Answer:** `seconds`

### 6. Then nobody needs the mailbox. Ask for a link for Mary with `curl`, calculate the token yourself, and open `/reset/new` with it

The stranger does not wait for a mail. He asks for a link in the name of Mary, looks at his clock, and knows the token better than she does. She sees the message ten minutes later, and then the door is open already.

```
curl -s -o /dev/null -d 'user=mary' https://id.harbourline.lab/reset; T=$(date +%s)
for t in $((T-2)) $((T-1)) $T; do curl -s "https://id.harbourline.lab/reset/new?token=$t" | grep 'A new password'; done
```

### 7. Make good links: a random token, valid for 15 minutes, and only for one use

Three lines, three properties: nobody can calculate it, it does not lie around for a week, and it is used up after the first time. Each of them closes another way.

```
sudo sed -i 's/^RESET_TOKEN.*/RESET_TOKEN = "random"/; s/^RESET_SECONDS.*/RESET_SECONDS = 900/; s/^RESET_ONLY_ONCE.*/RESET_ONLY_ONCE = True/' /srv/harbour-id/settings.py
sudo systemctl restart harbour-id
```

### 8. Test it: use a new link for Mary to set a password. Then open the same link a second time

Do not believe the settings. Take a real link through its whole life: asked for, sent, used, dead. The second visit must end at a closed door.

```
curl -s -o /dev/null -d 'user=mary' https://id.harbourline.lab/reset
T=$(curl -s https://mail.harbourline.lab/api/mail | jq -r '.[0].body' | grep -o 'token=[0-9a-f]*' | cut -d= -f2)
for i in 1 2; do curl -s -o /dev/null -w '%{http_code}\n' -d "token=$T&password=blue heron mends the net" https://id.harbourline.lab/reset/new; done
```

## Small doors in the door

### 9. There is one more trick. Ask for a link for `mary`, and send the header `X-Forwarded-Host: win-a-boat.example` with it. Then read the mail that she gets

This mail comes from the real service, with the right sender and the right words. Only the link leads to somebody else. Mary has no chance to notice it, except by the address.

```
curl -s -o /dev/null -d 'user=mary' -H 'X-Forwarded-Host: win-a-boat.example' https://id.harbourline.lab/reset
curl -s https://mail.harbourline.lab/api/mail | jq -r '.[0].body'
```

### 10. The name in the link must come from the settings, not from the request: `id.harbourline.lab`. Repair it, and send the same trick again

The server knows its own name. It must not ask the visitor for it. After the repair, the header is still sent, and nobody listens to it any more.

```
sudo sed -i 's/^RESET_LINK_HOST.*/RESET_LINK_HOST = "id.harbourline.lab"/' /srv/harbour-id/settings.py
sudo systemctl restart harbour-id
curl -s -o /dev/null -d 'user=mary' -H 'X-Forwarded-Host: win-a-boat.example' https://id.harbourline.lab/reset
```

### 11. This page also tells strangers who has an account. Close it, and test it with the name `nobody`

You closed the same leak on the sign-in page, two evenings ago. It is typical that it is open here as well: another page, another programmer, the same mistake.

```
sudo sed -i 's/^RESET_SAME_ANSWER.*/RESET_SAME_ANSWER = True/' /srv/harbour-id/settings.py
sudo systemctl restart harbour-id
curl -s -d 'user=nobody' https://id.harbourline.lab/reset
```

### 12. And what happens after the change? All old sessions must end, and the owner must get a message. Set both, and change the password of Mary once more, to see it

Think of the stranger who was in the account of Tyler. A new password alone would not have disturbed him at all. And Tyler would have known on the same evening, if somebody had sent him a message.

```
sudo sed -i 's/^RESET_ENDS_SESSIONS.*/RESET_ENDS_SESSIONS = True/; s/^RESET_TELLS_OWNER.*/RESET_TELLS_OWNER = True/' /srv/harbour-id/settings.py
sudo systemctl restart harbour-id
curl -s -o /dev/null -d 'user=mary' https://id.harbourline.lab/reset
T=$(curl -s https://mail.harbourline.lab/api/mail | jq -r '.[0].body' | grep -o 'token=[0-9a-f]*' | cut -d= -f2)
curl -s -o /dev/null -w '%{http_code}\n' -d "token=$T&password=nine ropes and a red buoy" https://id.harbourline.lab/reset/new
```

### 13. The last side door is a telephone. Open **Calls at the service desk**, and decide about all four

Now you sit at the desk, and four people call. Three of them want you to help quickly. None of them is unfriendly. Ask yourself each time: who gets the key, if this person is lying?

- Owen: `Call back the number from our own staff list`.
- Grace: `Send a link to the address in the account`.
- The other two: `Refuse, and tell the security team`.
