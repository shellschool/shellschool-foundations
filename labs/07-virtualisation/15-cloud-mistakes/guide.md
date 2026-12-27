# What is going on?
## count > The usual mistakes
The Advisor compares your settings with a list of known mistakes. It is a good first look. It cannot tell you that somebody is in the account, but it shows you which doors were open.
? Console Home counts the findings. The service Advisor shows them all.
? In the terminal: `skerry advisor list-findings --severity CRITICAL`
? There are **3**: root without a second factor, a public bucket, and an open database.
~ ans 4: Count only the ones with CRITICAL. HIGH is the next level.
## region > A key has been stolen
The bill is often the first sign, because nobody looks at the regions that are not used. Thieves know that.
? Billing, Bills, and choose By region.
? Console Home also shows how many servers run in each region.
? The costs come from **south-1**, in Porto.
~ ans north-1: That is where the shop runs. Look for the region that should be empty.
~ ans west-1: Nothing runs there. Look at the third region.
## who > A key has been stolen
Every start of a server is an event. The audit log was even switched off for a time, but the event history of the console still has the last 90 days.
? The event is called RunInstances. Search for it in the Audit log.
? `skerry audit lookup-events --lookup-attributes AttributeKey=EventName,AttributeValue=RunInstances`
? It was **deploy**, from 198.51.100.201. The office has another address.
~ ans svc-monitor: This user has only looked at the servers later. Who started them?
~ ans martin: It was his script. But the log names another user.
# Throw them out
## key > The right order
First contain, then think. Martin has deleted the page, but the thief has a copy. While the key works, everything that you repair can be broken again. `Inactive` stops it at once, and you can still see its history.
? Console: Identity, Users, deploy, Security credentials, Deactivate.
? Terminal: `update-access-key` with `--status Inactive`. The id is in `~/from-martin.txt`.
? `skerry identity update-access-key --user-name deploy --access-key-id SKAKD3PL0Y7N2QX84JTM --status Inactive`
! skerry identity update-access-key --user-name deploy --access-key-id SKAKD3PL0Y7N2QX84JTM --status Inactive
~ if cannot(deploy, compute:RunInstances) && !keyoff(SKAKD3PL0Y7N2QX84JTM): You have taken rights away from deploy. Good, but the key still works. Switch it off as well.
## door > The right order
You have closed one door. Now think like a thief: a key can be switched off at any time, so you would make a second one, with a harmless name.
? Which events of `deploy` in the night have changed something in Identity?
? Search the audit log for CreateUser, and open the event.
? The new user is called **svc-monitor**. It got AdministratorAccess ten seconds later.
~ ans old-scanner: That one is old, and was there before. Look into the night of 17 November.
~ ans deploy: That was the first door. What did deploy make?
## out > The right order
This user has a key of its own, and all rights. It must go completely. The cloud deletes a user only when keys, policies and groups are gone.
? Three steps: delete the key, detach the policy, delete the user.
? Console: Identity, Users, svc-monitor. Terminal: `delete-access-key`, `detach-user-policy`, `delete-user`.
? The three commands are in the answer below.
! skerry identity delete-access-key --user-name svc-monitor --access-key-id SKAKZ9M0N1T0RP4X6KHD
! skerry identity detach-user-policy --user-name svc-monitor --policy-name AdministratorAccess
! skerry identity delete-user --user-name svc-monitor
~ if keyoff(SKAKZ9M0N1T0RP4X6KHD) && !cannot(svc-monitor, identity:CreateUser): The key is off. The user still has AdministratorAccess. Detach it, and delete the user.
~ if cannot(svc-monitor, identity:CreateUser) && !nokeys(svc-monitor): The rights are gone, but the key still works. Delete it.
## miners > The right order
Three servers with graphics cards, at more than three euros an hour each. In a real case, you would first make a snapshot of one disk, for the investigation. Look twice at the region, before you terminate anything.
? Console: change the region to south-1, Compute, Instances, tick all three, Terminate.
? Terminal: `terminate-instances` with `--region south-1`, and the three names.
? `skerry compute terminate-instances --region south-1 --instance-ids node-1 node-2 node-3`
! skerry compute terminate-instances --region south-1 --instance-ids node-1 node-2 node-3
~ cmd /stop-instances/: Stopped servers can be started again, and their disks cost money. These are not yours: terminate them.
~ cmd /terminate-instances (?!.*south-1)/: The command looks into north-1, where the shop is. Add `--region south-1`.
~ if noserver(shop-web) || noserver(shop-db): Oh no, that was the shop! Use Reset at the top right, and start again. This is why protection against termination exists.
## trail > The right order
Without the trail, the log is not written into the bucket any more. An intruder who wants to stay switches it off. A good alarm would have told you at 22:50.
? Console: Audit log, Trail.
? Terminal: `skerry audit describe-trails` shows the name. The operation is `start-logging`.
? `skerry audit start-logging --name harbourline-trail`
! skerry audit start-logging --name harbourline-trail
~ cmd /describe-trails/: `IsLogging` is false. Start it with `start-logging`.
## data > The right order
Now you can breathe, and look at the damage. For Mary, this is the most important answer: were there data about people in it? If yes, there are laws about whom you have to tell, and how fast.
? Downloads are the event GetObject. In the console, you have to tick Read-only events, too.
? `skerry audit lookup-events --lookup-attributes AttributeKey=EventName,AttributeValue=GetObject`
? They took **customers-2026.csv**.
~ ans backup-2026-11-16.tar.gz: This one was written by the backup script itself, PutObject. Look for GetObject.
# Close what was open
## bucket > The usual mistakes
Somebody has written a policy for a test, and forgotten it. The statement is even called Test. With all four settings of Block public access, such a policy has no effect, whatever it says.
? Console: Storage, harbourline-backup, Permissions, Block public access, Edit.
? Terminal: `put-public-access-block`, with all four settings on true.
? The command is in the answer below. You can also delete the policy.
! skerry storage put-public-access-block --bucket harbourline-backup --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
! skerry storage delete-bucket-policy --bucket harbourline-backup
~ if bucketprivate(harbourline-backup) && !bucketblock(harbourline-backup): It is closed now, but the next wrong policy opens it again. Turn on all four settings.
## ports > The usual mistakes
A database needs exactly one kind of visitor: the web servers. A security group can be the source of a rule, so you do not even need addresses. Always add the right rule first, and then remove the wrong one.
? `db-sg`: 5432 from the group `web-sg`. `web-sg`: 22 from 203.0.113.20/32. Then remove the two rules with 0.0.0.0/0 for 5432 and 22.
? In the terminal, a group is the source with `--source-group web-sg`.
? The four commands are in the answer below.
! skerry network authorize-security-group-ingress --group-name db-sg --protocol tcp --port 5432 --source-group web-sg
! skerry network revoke-security-group-ingress --group-name db-sg --protocol tcp --port 5432 --cidr 0.0.0.0/0
! skerry network authorize-security-group-ingress --group-name web-sg --protocol tcp --port 22 --cidr 203.0.113.20/32
! skerry network revoke-security-group-ingress --group-name web-sg --protocol tcp --port 22 --cidr 0.0.0.0/0
~ if sgclosed(db-sg, 5432) && !ruled(db-sg, 5432, web-sg): The database is closed for the world, and for the shop, too. Allow the group `web-sg`.
~ if ruled(db-sg, 5432, web-sg) && !sgclosed(db-sg, 5432): The new rule is right. The old one with 0.0.0.0/0 is still there.
~ if worldclosed(shop-web, 80): Careful, the customers cannot reach the shop any more. Port 80 and 443 stay open for everybody.
~ if ruled(db-sg, 5432, web-sg) && sgclosed(db-sg, 5432) && !worldclosed(shop-web, 22): The database is right. Now SSH in the group `web-sg`.
## small > Keys and rights
The script only writes backups. With a small policy, the whole night would have been harmless. This is the real repair. The rest was cleaning up.
? Console: Identity, Policies, `deploy-all`. You can edit the document there.
? One statement: Allow, `storage:PutObject`, `srn:skerry:storage:::harbourline-backup/*`. In the terminal, use `update-policy`.
? The answer below writes the document into a file, and uses it.
! echo '{"Version": "2024-05-01", "Statement": [{"Sid": "WriteBackups", "Effect": "Allow", "Action": "storage:PutObject", "Resource": "srn:skerry:storage:::harbourline-backup/*"}]}' > ~/deploy.json
! skerry identity update-policy --policy-name deploy-all --policy-document file:///home/learner/deploy.json
~ if can(deploy, storage:GetObject, srn:skerry:storage:::harbourline-backup/customers-2026.csv): deploy can still read the backups. The script only has to write: storage:PutObject, without a star.
~ if cannot(deploy, storage:PutObject, srn:skerry:storage:::harbourline-backup/x.tar.gz): Now the backup would fail. The resource has to be `srn:skerry:storage:::harbourline-backup/*`, with `/*` at the end.
## rest > The usual mistakes
Go back to the Advisor, and work through the list. Each finding tells you what to do. MEDIUM and LOW can wait until tomorrow.
? Three things are left: the second factor for root and for martin, and an old key that nobody has used for 310 days.
? `enable-mfa-device` for both. For the key of `old-scanner`: `update-access-key` with Inactive.
? The three commands are in the answer below.
! skerry identity enable-mfa-device --user-name root
! skerry identity enable-mfa-device --user-name martin
! skerry identity update-access-key --user-name old-scanner --access-key-id SKAK0LDSC4NN3RB7WQ2E --status Inactive
! skerry advisor list-findings --query "Findings[].[Severity,Title]" --output table
~ if mfa(root) && !mfa(martin): Root is safe. Now martin.
~ if mfa(root) && mfa(martin) && !findings(HIGH, 0): Nearly. Look at the Advisor again: which finding is still HIGH?
## budget > Alarms
The thieves came in the evening, and Mary saw it by luck in the morning. With a budget, a message would have come in the night. The normal month costs less than 60 euros, so 100 is a good limit. This month, it will ring at once.
? Console: Billing, Budgets, Create budget.
? Terminal: `skerry billing create-budget`, with a name and `--limit`.
? `skerry billing create-budget --budget-name monthly --limit 100 --alarm-at 80 --email ops@harbourline.lab`
! skerry billing create-budget --budget-name monthly --limit 100 --alarm-at 80 --email ops@harbourline.lab
