# Tired of saying yes

Jason has a second proof, and still a stranger is in his account. His phone asked fourteen times in one night. Follow the log, feel the attack on a test phone, and see which second proofs hold and which ones only look strong.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/21-identity/05-tired-of-yes) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The night of Jason

### 1. How often did the phone of Jason ask him in the night of 18 November?

Each question means that somebody has typed the right password of Jason. So the first one was already the alarm. The log has one line for each time that the phone rang.

- Look for `push-sent`, for jason, on 18 November.
- `grep 'push-sent user=jason' /var/log/harbour-id/auth.log | grep -c '2026-11-18'`. `-c` counts the lines.

**Answer:** `14`

### 2. At what time did he give up and say yes?

Ten times no, three times no answer. Then he was too tired. He did not think that this was a stranger. He thought that his phone was broken.

- The answers are in the lines with `push-answer`.
- `grep 'user=jason answer=yes' /var/log/harbour-id/auth.log`

**Answer:** `01:58`

### 3. Five minutes later, the stranger did something so that he can come back without Jason. Which **method** did he add?

The stranger knows that the password will be changed tomorrow. So he built a second door for himself. If you forget this step, he is back in a week.

- Look at the last lines about jason.
- `grep 'method-added' /var/log/harbour-id/auth.log`

**Answer:** `totp`

### 4. Clean the account of Jason: end the session, remove the app of the stranger, and cancel the password, because the stranger knows it

Three steps, and all of them are needed. A new password does not end the session. Ending the session does not remove the app. And the password must go, because everything began with it.

```
sudo hidctl end jason
sudo hidctl drop-method jason totp
sudo hidctl new-password jason
```

## Try it on the desk

### 5. Now see it from both sides. Sign in as mary, and choose `Send a question to my phone`. On the **Phone**, tab `Sign-ins`, say **No**

You play both sides now. In the browser you are the stranger with the password. On the phone you are Mary. Look at what the phone tells you, and how easy it would be to tap the wrong button.

- Press `No`.
- The page then says that the phone said no.

### 6. Repair it: the phone must ask for the number on the screen, and nobody gets more than 3 questions in an hour

With the number, the phone asks for something that only the person before the sign-in page can know. For Jason in his bed, there would have been nothing to tap. And with the limit, he would have slept.

```
sudo sed -i 's/^PUSH_NUMBER.*/PUSH_NUMBER = True/; s/^PUSH_LIMIT.*/PUSH_LIMIT = 3/' /srv/harbour-id/settings.py
sudo systemctl restart harbour-id
```

### 7. Sign in as mary again with a question to the phone. This time, choose the number that the page shows

Now you are Mary, and you really want to sign in. It costs you one second more than before. This second is the whole protection.

- The page goes on by itself after a moment, or press `I have answered`.

### 8. Be the stranger once more, and ask again and again, until Harbour ID refuses to send another question

Four questions within an hour, that is one too many. The stranger gets no further, and the log has a clear word for it. A good security team gets an alarm at this moment.

```
curl -s -c jar.txt -d 'user=mary&password=Lantern-Quay-7' https://id.harbourline.lab/api/login
for i in 1 2 3 4; do curl -s -o /dev/null -w '%{redirect_url}\n' -b jar.txt -d '' https://id.harbourline.lab/second/push; done
```

## The number is not yours

### 9. The next case: read `lily.txt`. Then find the sign-in with a code by SMS in the log. From which address did it come?

Compare the two stories. At ten past two, the network of Lily is gone. At half past two, "Lily" signs in with a code by SMS. The code was right, and it went to the right number. But the number was in another phone.

- The proofs of a sign-in are in `method=`.
- `grep 'pwd+sms' /var/log/harbour-id/auth.log`

**Answer:** `192.0.2.61`

### 10. Throw this stranger out, too. Then take `sms` away from the methods of Harbour ID, for everybody

Lily can do nothing about it, and neither can you: the phone company decides who gets a number. So the only good answer is not to trust the number at all. She will get an app or a passkey.

```
sudo hidctl end lily
sudo sed -i 's/^MFA_METHODS.*/MFA_METHODS = ["totp", "push"]/' /srv/harbour-id/settings.py
sudo systemctl restart harbour-id
```

## The page in the middle

### 11. The hardest one. Mary gets a mail and opens `https://id-harbourline.example/login`. Be Mary in a hurry: sign in there, and answer the question on the phone with yes and the right number

Mary did everything right that you taught her. She compared the number, and it was the same. Look at the address bar while you do it. This is the only place where the lie is visible.

- Then press `I have answered` on the page.
- If there are too many questions: `labclock +1h`, and begin again.

### 12. Look at the other side: `https://id-harbourline.example/panel`. Then end only the session of the stranger, and leave the real one of Mary open

The panel shows the attack from the other side, line by line. In real life you never see it. But you can see the result: Mary has two sessions, and one of them comes from an address that does not belong to you.

- `sudo hidctl end mary 203.0.113.66`.
- If Mary has no session of her own any more, sign in on the real page.

### 13. Open **Five second proofs**, and choose for each of them the easiest attack

Every method is better than a password alone. But they are not equal. Ask for each of them: what does an attacker really need?

- Question: `Ask until the person gives up`.
- SMS: `Take over the phone number`.
- App: `Pass it on through a false page`.
- Robot: `Read the file in which it is stored`.
- Security key: `None of these`.
