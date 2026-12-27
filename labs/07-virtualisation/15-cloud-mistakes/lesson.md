# The account is not alone

## What you'll learn
- The mistakes that open most cloud accounts, and how to find them
- How to read the trace of a stolen key in the audit log
- What to do first, and what later, when somebody is in your account
- How to notice it on the same day next time

You work as the administrator of Harbourline here, on its own account. Everything that you see of the intruder is a story in a simulation.

## The usual mistakes
Clouds are rarely broken with clever tricks. Somebody has left a door open, or a key in the lock. This is the list to check in every account:

| Mistake | How to find it | How to repair it |
|---|---|---|
| Access key in code, an image, a chat | Audit log, scanners for secrets | Switch off, make new, clean up |
| Old keys that nobody uses | Credential report | Switch off, delete later |
| No second factor (**MFA**) | Credential report | Turn it on, first for root |
| Too many rights, `"Action": "*"` | Read the policies | Name actions and resources |
| Bucket open for the world | Storage, column Access | Block public access |
| Database or SSH open for `0.0.0.0/0` | Security groups, network map | Only the addresses or groups that need it |
| Metadata without a token | Details of a server | Token required |
| Disk without encryption | Volumes | Encrypt |
| Nobody records, nobody reads | Audit log, Trail | Record all regions, keep it in a separate place |
| No budget, forgotten servers | Billing | Budget with an alarm, look at all regions |

Providers have a tool that searches for most of this. At Skerry, it is called **Advisor**. It only knows settings. It cannot know whether a user *should* exist. That is your part.

## A key has been stolen
Machines read every new public page with code, all day, and look for the letters with which keys begin. From the moment when a key appears until the first try, it often takes only minutes. **Deleting the page does not help.** Only one thing helps: make the key useless.

What a thief usually does, in this order:

| Step | Trace in the audit log |
|---|---|
| Who am I? | `GetCallerIdentity` |
| What is here? | `ListUsers`, `ListBuckets`, `DescribeInstances` |
| Take data | `GetObject` |
| Hide | `StopLogging`, `DeleteTrail` |
| Keep a second way in (**persistence**) | `CreateUser`, `CreateAccessKey`, `AttachUserPolicy` |
| Make money | `RunInstances`, many, large, in a strange region |

The last step is called **cryptojacking**: they calculate cryptocurrency, and you pay the bill. Signs in the log are a new source address, a new program (`UserAgent`), an unusual time, an unusual region, and errors such as `InstanceLimitExceeded`.

```
skerry audit lookup-events --lookup-attributes AttributeKey=Username,AttributeValue=deploy
skerry audit lookup-events --lookup-attributes AttributeKey=EventName,AttributeValue=CreateUser
```

## The right order
1. **Contain.** Switch the stolen key off. `Inactive` is enough, and keeps the traces. Do not delete yet
2. **Look for more doors.** New users, new keys, changed policies, new roles, foreign SSH keys
3. **Stop the damage.** Close the doors, terminate foreign servers in **all** regions. In a real case, first take a snapshot of one disk for the investigation
4. **Find out what is gone.** Which data, how much, when? If it is about people, there are laws with short deadlines. In the EU, the authority has to be informed within 72 hours
5. **Repair the cause.** Not only the key, but also why it was in a script, and why it could do so much
6. **Learn.** Alarms, budget, fewer rights. Write down what happened

Providers often help with the bill, if you react quickly and tell them. Ask their support.

## Keys and rights
A key in a file can be copied, so it should hurt as little as possible:

- Use **roles** for servers. Then there is no key to lose
- If you need a key: one program, one key, one small policy
- The backup script only has to **write** new files. It does not have to read, to delete, or to start servers

```
{ "Effect": "Allow", "Action": "storage:PutObject", "Resource": "srn:skerry:storage:::harbourline-backup/*" }
```

With this policy, the thief of our story could have written a file into a bucket. And that would have been all.

## Alarms
- A **budget** sends a message, when the month becomes more expensive than planned. It is an alarm, not a brake: nothing is switched off
- An alarm for `StopLogging`, for a login of root, and for new access keys is worth more than a hundred reports
- Keep the audit log in a bucket of another account. So nobody who gets into this one can delete it

## Walkthrough
1. Advisor: 3 findings are CRITICAL
2. Billing, by region: south-1
3. Audit log, RunInstances: deploy
4. `skerry identity update-access-key --user-name deploy --access-key-id SKAKD3PL0Y7N2QX84JTM --status Inactive`
5. Audit log, CreateUser: svc-monitor
6. Delete its key, detach its policy, delete the user
7. Terminate node-1, node-2 and node-3 in south-1
8. `skerry audit start-logging --name harbourline-trail`
9. Audit log, GetObject: customers-2026.csv
10. All four settings of Block public access
11. `db-sg`: 5432 from `web-sg`. `web-sg`: 22 from 203.0.113.20/32
12. New document for `deploy-all`
13. MFA for root and marble, the key of old-scanner off
14. Budget of 100 euros

## Further reading
- [NIST SP 800-61 Rev. 3, Incident Response](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [MITRE ATT&CK, Cloud Matrix](https://attack.mitre.org/matrices/enterprise/cloud/)
- [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
