# Who may do what in the cloud

In the cloud account of Harbourline, everybody got the largest rights, because it was quicker. Look at what people really use, cut the rights to that size, find a small right that makes its owner an administrator, and work with a role that lives for one hour.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/21-identity/13-cloud-iam) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The right size

### 1. How many accounts have the policy `AdministratorAccess`, directly or through a group?

The insurance wants a number, so give it one. Some people have the policy directly, others through a group. If you look only at the users, you miss half of them.

- List the users first. Then look at the policies of each user, and at the groups.
- `skerry identity list-attached-user-policies --user-name lily`, `skerry identity list-groups-for-user --user-name martin`, `skerry identity list-attached-group-policies --group-name it`

**Answer:** `4`

### 2. Lily is one of them. What does she really do? Look into the audit log. How many different operations has she used?

Lily has the right to delete the whole account. The log shows what she does with it. This is not about mistrust. It is about what a thief could do, if he had her key.

- The audit log can be searched by user name.
- `skerry audit lookup-events --lookup-attributes AttributeKey=Username,AttributeValue=lily --query 'Events[].EventName' --output text | tr '\t' '\n' | sort | uniq -c`

**Answer:** `3`

### 3. Write a policy `DocsEditor` for exactly these three, only for the bucket `harbourline-docs`. Give it to the group `office`, put Lily into the group, and take `AdministratorAccess` away from her

Three operations, one bucket. You write exactly that into a policy. It goes to the group, because tomorrow somebody else will work in the office. And then the big one goes away.

```
printf '%s\n' '{ "Version": "2024-05-01", "Statement": [' '{ "Effect": "Allow", "Action": "storage:ListBucket", "Resource": "srn:skerry:storage:::harbourline-docs" },' '{ "Effect": "Allow", "Action": ["storage:GetObject", "storage:PutObject"], "Resource": "srn:skerry:storage:::harbourline-docs/*" } ] }' > docs.json
skerry identity create-policy --policy-name DocsEditor --policy-document file://docs.json
skerry identity attach-group-policy --group-name office --policy-name DocsEditor
skerry identity add-user-to-group --group-name office --user-name lily
skerry identity detach-user-policy --user-name lily --policy-name AdministratorAccess
```

### 4. One access key has not been used for more than a year. To which account does it belong?

A report that somebody needed once. The program is gone, the person is gone, and the key still opens the buckets. It lies in some old file. Nobody would notice if somebody else used it.

- There is one table with all users and keys.
- `skerry identity get-credential-report`. Look at the column with the last use.

**Answer:** `report-bot`

### 5. Put this key to sleep. If nobody misses it, you can delete it later

Not delete, at first. If some forgotten program needs the key after all, you wake it up again within a minute. After a month of silence, you delete it.

```
skerry identity update-access-key --user-name report-bot --access-key-id SKAKR3P0RTB0T7Q2X9LM --status Inactive
```

## The ladder

### 6. Tyler works at the service desk and has the policy `Helpdesk`. It looks harmless. With which of its actions could he make **himself** an administrator?

Two of the three actions only look at things. The third one changes something. Imagine that you are Tyler, and that you are bored. What would you type?

- `skerry identity get-policy --policy-name Helpdesk` shows the document.
- Look at the verbs: List, Get, and one more.

**Answer:** `identity:attachuserpolicy`

### 7. Take this action out of the policy. Tyler must still be able to see the users

The service desk looks up users. It does not have to hand out rights. If it must do so one day, somebody else approves it. You cut one step out of the ladder, and the rest of the work goes on.

```
sed -i 's/, "identity:AttachUserPolicy"//' helpdesk.json
skerry identity update-policy --policy-name Helpdesk --policy-document file://helpdesk.json
```

## One hour

### 8. Nobody may delete objects in `harbourline-docs` without a second proof, not even an administrator. Write a bucket policy with a `Deny`

A stolen key of Martin has all his rights, but not his phone. With this rule at the bucket, the key alone deletes nothing any more. And nobody can forget the rule, because it stands at the thing itself.

```
printf '%s\n' '{ "Version": "2024-05-01", "Statement": [ { "Sid": "NoDeleteWithoutMFA", "Effect": "Deny", "Principal": "*",' '"Action": "storage:DeleteObject", "Resource": "srn:skerry:storage:::harbourline-docs/*",' '"Condition": { "BoolIfExists": { "skerry:MultiFactorAuthPresent": "false" } } } ] }' > guard.json
skerry storage put-bucket-policy --bucket harbourline-docs --policy file://guard.json
```

### 9. The role `storage-admin` trusts the whole world: its `Principal` is a star. Allow it only for the user `learner`, and only with a second proof

This role can empty every bucket. And its door says: come in, whoever you are, from whatever company. The star was in an example on some website, and somebody copied it.

```
printf '%s\n' '{ "Version": "2024-05-01", "Statement": [ { "Effect": "Allow",' '"Principal": { "Skerry": "srn:skerry:identity::482019375566:user/learner" }, "Action": "identity:AssumeRole",' '"Condition": { "Bool": { "skerry:MultiFactorAuthPresent": "true" } } } ] }' > trust.json
skerry identity update-assume-role-policy --role-name storage-admin --policy-document file://trust.json
```

### 10. Take over the role, with a code from your **Phone**. The answer holds keys that end after one hour

You are an administrator already, so why this effort? Because in real life you would not be one. You would have small rights all day, and take the strong ones for one hour, with your phone in your hand.

- `cat t.json` shows the keys and their end.

### 11. Use these keys, and delete `old/plan-2019.txt` in `harbourline-docs` with them

Two variables change who you are in this terminal. Check it first with `get-caller-identity`, before you delete anything. The rule at the bucket lets you through, because the role was taken over with a second proof.

- `skerry storage rm sky://harbourline-docs/old/plan-2019.txt`

### 12. Two hours later: `labclock +2h`. Try the keys again. Then throw them away with `unset`

The keys are still in your file, and perhaps in the history of the terminal, and in a backup. It does not matter any more. They have ended by themselves, and nobody had to think of it.

```
labclock +2h
skerry storage ls
unset SKERRY_ACCESS_KEY_ID SKERRY_SECRET_ACCESS_KEY
```

### 13. On 16 November somebody deleted `contracts/2026-south.txt`, with the same role. The log also knows the name of the session. Who was it?

Several people use this role, but it is no shared account like `office` in the first lab. The name of the session stands behind the name of the role. So write your own name there, and never `test`.

- Look for `DeleteObject` with the name of the file.
- `skerry audit lookup-events --max-items 200 --query 'Events[].[Username,EventName,Resource]' --output text | grep 2026-south`

**Answer:** `martin.olson`
