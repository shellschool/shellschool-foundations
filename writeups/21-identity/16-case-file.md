# The second Lily

A letter arrives with the salaries of everybody. The sign-in says that Lily has read them, but Lily was at lunch. Put the log together, throw the stranger out completely, find the second victim, change the rules that let him in, and write the report.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/21-identity/16-case-file) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What happened?

### 1. On 17 November at 11:02, somebody began to try passwords from the addresses `192.0.2.…`. How many different accounts did he try?

Begin where it began. Three addresses, two rounds, four seconds between the tries. No single account looks strange.

- `grep 'ip=192.0.2' /var/log/harbour-id/auth.log`
- Print only the names, and each name once: `grep -o 'user=[a-z]*' | sort -u | wc -l`

**Answer:** `12`

### 2. In the second round, two passwords were right. For Lily, a question went to her phone. For whom was the second proof a wall?

A wrong password gives `login-failed`. When the password is right, the next question comes, and this leaves a different line.

- Look only at the second round, from 11:11.
- `grep second-failed /var/log/harbour-id/auth.log`

**Answer:** `tyler`

### 3. At lunch the questions begin again, from another address. At which time does the phone of Lily answer `yes`?

Lily pressed No many times. Read the answers one after the other, and look at the clock.

- `grep 'push-answer user=lily' /var/log/harbour-id/auth.log`
- The last one is `answer=yes`.

**Answer:** `12:44`

### 4. This morning at 06:30 he came back, and Lily's phone was silent. Which second proof did he use?

Lily was asleep, and no question reached her phone. So he had brought his own second proof. When did he make it?

- `grep 'user=lily' /var/log/harbour-id/auth.log | grep -v push`
- Look at `method=` in the line of 06:30, and at the line `method-added` of the day before.

**Answer:** `otp`

### 5. An application was connected to her account, too. It keeps its access when she is away. What is its `client`?

Code apps can be found. An application with the right `offline_access` is quieter. It does not even need a sign-in.

- Look for the event `consent`.
- `grep 'event=consent' /var/log/harbour-id/auth.log`

**Answer:** `port-sync`

### 6. Now the other side: `evidence/locker.log`. Which path gave him the salaries of everybody?

Now you know his two addresses, the one from noon and the one from this morning. See what they did in Locker, and in which order.

- `cat evidence/locker.log`, and look at both addresses that do not begin with `10.`.
- You know this address from the last lab. It gives a list, not a single payslip.

**Answer:** `/api/staff`

## Out with him

### 7. Throw him out of Lily's account completely: all sessions, the password, the code app and the application

Four things hang on this account that are not hers, or that he knows. Take them one by one, and look with `show` between.

```
sudo hidctl end lily
sudo hidctl new-password lily
sudo hidctl drop-method lily totp
sudo hidctl drop-app lily port-sync
```

### 8. The password of the other person was found as well. Cancel it. The second proof was good, so let it stay

This door held. But half of the key is in foreign hands, and the same password was used by two people.

```
sudo hidctl new-password tyler
```

### 9. The same application is connected to one more account, by a trick two days earlier. Find it, and take the access back. Paige's application is fine

On 15 November, somebody at a normal desk of the company said yes to the same application. He had probably followed a link in a mail.

```
sudo hidctl apps
sudo hidctl drop-app jason port-sync
```

## New rules

### 10. Now the rules. Allow at most 20 wrong sign-ins from one address, at least 15 characters for new passwords, and refuse passwords from known leaks

He could try as often as he liked, and weak passwords were welcome as long as they had a sign in them.

```
sudo sed -i -e 's/^LIMIT_PER_ADDRESS = None/LIMIT_PER_ADDRESS = 20/' -e 's/^PASSWORD_MIN_LENGTH = 8/PASSWORD_MIN_LENGTH = 15/' -e 's/^PASSWORD_BLOCKLIST = False/PASSWORD_BLOCKLIST = True/' /srv/harbour-id/settings.py
sudo systemctl restart harbour-id
```

### 11. And the phone: it must ask for the number on the screen, and get at most 3 questions in an hour

A question that can be answered in the sleep is not a proof. With the number, Lily would have needed to see his screen.

```
sudo sed -i -e 's/^PUSH_NUMBER = False/PUSH_NUMBER = True/' -e 's/^PUSH_LIMIT = None/PUSH_LIMIT = 3/' /srv/harbour-id/settings.py
sudo systemctl restart harbour-id
```

### 12. Prove it. Send 25 wrong sign-ins with `curl` to `https://id.harbourline.lab/api/login`, until the answer is 429

Play the attacker of 11:02 against your own rule. The line is ready in the lesson.

```
for i in $(seq 25); do curl -s -o /dev/null -w '%{http_code} ' -H 'Content-Type: application/json' -d '{"user": "mary", "password": "wrong"}' https://id.harbourline.lab/api/login; done
```

### 13. Write the incident report, and submit it without a mistake

Everything that you need is in your notes. Each wrong field tells you where to look again.

- The access of Lily's role was correct.
- The person behind it was not.
