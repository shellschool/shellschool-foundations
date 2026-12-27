# The account is not alone

The bill has grown overnight. Find out who is in your cloud, throw them out, and repair the mistakes that let them in.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/07-virtualisation/15-cloud-mistakes) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What is going on?

### 1. Start with the Advisor of the console. It knows the usual mistakes. How many findings are CRITICAL?

The Advisor compares your settings with a list of known mistakes. It is a good first look. It cannot tell you that somebody is in the account, but it shows you which doors were open.

- Console Home counts the findings. The service Advisor shows them all.
- In the terminal: `skerry advisor list-findings --severity CRITICAL`

**Answer:** `3`

### 2. Now the money. Harbourline works in `north-1` only. In which region have the new costs appeared?

The bill is often the first sign, because nobody looks at the regions that are not used. Thieves know that.

- Billing, Bills, and choose By region.
- Console Home also shows how many servers run in each region.

**Answer:** `south-1`

### 3. Three large servers run there. The audit log knows the user who started them. Which one?

Every start of a server is an event. The audit log was even switched off for a time, but the event history of the console still has the last 90 days.

- The event is called RunInstances. Search for it in the Audit log.
- `skerry audit lookup-events --lookup-attributes AttributeKey=EventName,AttributeValue=RunInstances`

**Answer:** `deploy`

## Throw them out

### 4. `deploy` is not a person. It is the key from the script of Martin. Make this key useless, now

First contain, then think. Martin has deleted the page, but the thief has a copy. While the key works, everything that you repair can be broken again. `Inactive` stops it at once, and you can still see its history.

```
skerry identity update-access-key --user-name deploy --access-key-id SKAKD3PL0Y7N2QX84JTM --status Inactive
```

### 5. Thieves like to have a second key. What is the name of the user that they have made?

You have closed one door. Now think like a thief: a key can be switched off at any time, so you would make a second one, with a harmless name.

- Which events of `deploy` in the night have changed something in Identity?
- Search the audit log for CreateUser, and open the event.

**Answer:** `svc-monitor`

### 6. Close this second door, too. No key and no rights may be left for `svc-monitor`

This user has a key of its own, and all rights. It must go completely. The cloud deletes a user only when keys, policies and groups are gone.

```
skerry identity delete-access-key --user-name svc-monitor --access-key-id SKAKZ9M0N1T0RP4X6KHD
skerry identity detach-user-policy --user-name svc-monitor --policy-name AdministratorAccess
skerry identity delete-user --user-name svc-monitor
```

### 7. Now stop the costs: terminate all servers in the wrong region

Three servers with graphics cards, at more than three euros an hour each. In a real case, you would first make a snapshot of one disk, for the investigation. Look twice at the region, before you terminate anything.

```
skerry compute terminate-instances --region south-1 --instance-ids node-1 node-2 node-3
```

### 8. At 22:50, they switched something off, so that nobody sees them. Switch it on again

Without the trail, the log is not written into the bucket any more. An intruder who wants to stay switches it off. A good alarm would have told you at 22:50.

```
skerry audit start-logging --name harbourline-trail
```

### 9. Mary has to know whether data is gone. Which file did they download from `harbourline-backup`?

Now you can breathe, and look at the damage. For Mary, this is the most important answer: were there data about people in it? If yes, there are laws about whom you have to tell, and how fast.

- Downloads are the event GetObject. In the console, you have to tick Read-only events, too.
- `skerry audit lookup-events --lookup-attributes AttributeKey=EventName,AttributeValue=GetObject`

**Answer:** `customers-2026.csv`

## Close what was open

### 10. They did not even need the key for that: the whole world can read this bucket. Close it, with all four settings

Somebody has written a policy for a test, and forgotten it. The statement is even called Test. With all four settings of Block public access, such a policy has no effect, whatever it says.

```
skerry storage put-public-access-block --bucket harbourline-backup --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
skerry storage delete-bucket-policy --bucket harbourline-backup
```

### 11. The database `shop-db` is open to the whole internet, and so is SSH of `shop-web`. Allow the database only for servers of `web-sg`, and SSH only for the office, 203.0.113.20

A database needs exactly one kind of visitor: the web servers. A security group can be the source of a rule, so you do not even need addresses. Always add the right rule first, and then remove the wrong one.

```
skerry network authorize-security-group-ingress --group-name db-sg --protocol tcp --port 5432 --source-group web-sg
skerry network revoke-security-group-ingress --group-name db-sg --protocol tcp --port 5432 --cidr 0.0.0.0/0
skerry network authorize-security-group-ingress --group-name web-sg --protocol tcp --port 22 --cidr 203.0.113.20/32
skerry network revoke-security-group-ingress --group-name web-sg --protocol tcp --port 22 --cidr 0.0.0.0/0
```

### 12. The policy `deploy-all` allows everything. Change its document: only `storage:PutObject`, and only into `harbourline-backup`

The script only writes backups. With a small policy, the whole night would have been harmless. This is the real repair. The rest was cleaning up.

```
echo '{"Version": "2024-05-01", "Statement": [{"Sid": "WriteBackups", "Effect": "Allow", "Action": "storage:PutObject", "Resource": "srn:skerry:storage:::harbourline-backup/*"}]}' > ~/deploy.json
skerry identity update-policy --policy-name deploy-all --policy-document file:///home/learner/deploy.json
```

### 13. Clear the rest of the list: no finding may be CRITICAL or HIGH any more

Go back to the Advisor, and work through the list. Each finding tells you what to do. MEDIUM and LOW can wait until tomorrow.

```
skerry identity enable-mfa-device --user-name root
skerry identity enable-mfa-device --user-name martin
skerry identity update-access-key --user-name old-scanner --access-key-id SKAK0LDSC4NN3RB7WQ2E --status Inactive
skerry advisor list-findings --query "Findings[].[Severity,Title]" --output table
```

### 14. Next time, Mary wants to know it on the same day. Create a budget of 100 euros a month

The thieves came in the evening, and Mary saw it by luck in the morning. With a budget, a message would have come in the night. The normal month costs less than 60 euros, so 100 is a good limit. This month, it will ring at once.

```
skerry billing create-budget --budget-name monthly --limit 100 --alarm-at 80 --email ops@harbourline.lab
```
