# The right size
## all > Two sources of rights
The insurance wants a number, so give it one. Some people have the policy directly, others through a group. If you look only at the users, you miss half of them.
? List the users first. Then look at the policies of each user, and at the groups.
? `skerry identity list-attached-user-policies --user-name lily`, `skerry identity list-groups-for-user --user-name martin`, `skerry identity list-attached-group-policies --group-name it`
? learner and lily have it directly, martin and paige through the group `it`. That makes **4**.
~ ans 2: These are the ones who have it directly. Look at the groups, too.
~ ans 3: One is missing. Do not forget yourself, `learner`.
~ prog skerry
## used > The right size
Lily has the right to delete the whole account. The log shows what she does with it. This is not about mistrust. It is about what a thief could do, if he had her key.
? The audit log can be searched by user name.
? `skerry audit lookup-events --lookup-attributes AttributeKey=Username,AttributeValue=lily --query 'Events[].EventName' --output text | tr '\t' '\n' | sort | uniq -c`
? `GetObject`, `ListObjects` and `PutObject`: **3**.
~ cmd /lookup-events(?!.*lily)/: This shows everybody. Add `--lookup-attributes AttributeKey=Username,AttributeValue=lily`.
## fit > The right size
Three operations, one bucket. You write exactly that into a policy. It goes to the group, because tomorrow somebody else will work in the office. And then the big one goes away.
? Write `docs.json` with the text from the lesson. Then four commands: create the policy, attach it to the group, add Lily, detach the old policy.
? `skerry identity create-policy --policy-name DocsEditor --policy-document file://docs.json`
? Then `attach-group-policy`, `add-user-to-group` and `detach-user-policy`, as in the lesson.
! printf '%s\n' '{ "Version": "2024-05-01", "Statement": [' '{ "Effect": "Allow", "Action": "storage:ListBucket", "Resource": "srn:skerry:storage:::harbourline-docs" },' '{ "Effect": "Allow", "Action": ["storage:GetObject", "storage:PutObject"], "Resource": "srn:skerry:storage:::harbourline-docs/*" } ] }' > docs.json
! skerry identity create-policy --policy-name DocsEditor --policy-document file://docs.json
! skerry identity attach-group-policy --group-name office --policy-name DocsEditor
! skerry identity add-user-to-group --group-name office --user-name lily
! skerry identity detach-user-policy --user-name lily --policy-name AdministratorAccess
~ if ingroup(lily, office) && can(lily, identity:CreateUser): Lily is in the group, but she still has `AdministratorAccess`: `detach-user-policy`.
~ if cannot(lily, identity:CreateUser) && cannot(lily, storage:ListBucket, srn:skerry:storage:::harbourline-docs): She cannot list the bucket. `storage:ListBucket` needs the bucket itself as the resource, without `/*`.
~ if cannot(lily, identity:CreateUser) && cannot(lily, storage:GetObject, srn:skerry:storage:::harbourline-docs/plans/week-46.txt): She cannot read the objects. They need the resource with `/*`, and the policy must hang on the group.
~ if can(lily, storage:GetObject, srn:skerry:storage:::harbourline-logs/audit/2026-11-17.json.gz) && cannot(lily, identity:CreateUser): She can also read other buckets. The resource must be only `harbourline-docs`.
## dust > The right size
A report that somebody needed once. The program is gone, the person is gone, and the key still opens the buckets. It lies in some old file. Nobody would notice if somebody else used it.
? There is one table with all users and keys.
? `skerry identity get-credential-report`. Look at the column with the last use.
? The last use of **report-bot** was in October 2025.
~ ans tide-bot: This one works every day. Compare the years.
~ ans lily: Her key is 80 days old, but she used it yesterday.
## asleep > The right size
Not delete, at first. If some forgotten program needs the key after all, you wake it up again within a minute. After a month of silence, you delete it.
? You need the id of the key: `skerry identity list-access-keys --user-name report-bot`.
? `update-access-key` with `--status Inactive`.
? `skerry identity update-access-key --user-name report-bot --access-key-id SKAKR3P0RTB0T7Q2X9LM --status Inactive`
! skerry identity update-access-key --user-name report-bot --access-key-id SKAKR3P0RTB0T7Q2X9LM --status Inactive
# The ladder
## ladder > The ladder
Two of the three actions only look at things. The third one changes something. Imagine that you are Tyler, and that you are bored. What would you type?
? `skerry identity get-policy --policy-name Helpdesk` shows the document.
? Look at the verbs: List, Get, and one more.
? With **identity:AttachUserPolicy** he can give himself `AdministratorAccess`.
~ ans identity:listusers: This only shows names. Look for the verb that changes something.
~ ans identity:getuser: This only shows one user. Look for the verb that changes something.
## saw > The ladder
The service desk looks up users. It does not have to hand out rights. If it must do so one day, somebody else approves it. You cut one step out of the ladder, and the rest of the work goes on.
? Edit `helpdesk.json`: the list of the actions gets shorter by one. Mind the comma.
? `skerry identity update-policy --policy-name Helpdesk --policy-document file://helpdesk.json`
? `sed -i 's/, "identity:AttachUserPolicy"//' helpdesk.json` changes the file.
! sed -i 's/, "identity:AttachUserPolicy"//' helpdesk.json
! skerry identity update-policy --policy-name Helpdesk --policy-document file://helpdesk.json
~ if cannot(tyler, identity:ListUsers): Now Tyler cannot see the users any more. Only `identity:AttachUserPolicy` must go.
~ if has(/home/learner/helpdesk.json, /"identity:GetUser"\]/): The file is right. Now send it to the cloud with `update-policy`.
~ if has(/home/learner/helpdesk.json, /,\s*\]/): There is a comma before the `]`. JSON does not allow this.
# One hour
## guard > A rule for everybody
A stolen key of Martin has all his rights, but not his phone. With this rule at the bucket, the key alone deletes nothing any more. And nobody can forget the rule, because it stands at the thing itself.
? The text for `guard.json` stands in the lesson, under "A rule for everybody".
? `skerry storage put-bucket-policy --bucket harbourline-docs --policy file://guard.json`
? The condition is `"BoolIfExists": { "skerry:MultiFactorAuthPresent": "false" }`.
! printf '%s\n' '{ "Version": "2024-05-01", "Statement": [ { "Sid": "NoDeleteWithoutMFA", "Effect": "Deny", "Principal": "*",' '"Action": "storage:DeleteObject", "Resource": "srn:skerry:storage:::harbourline-docs/*",' '"Condition": { "BoolIfExists": { "skerry:MultiFactorAuthPresent": "false" } } } ] }' > guard.json
! skerry storage put-bucket-policy --bucket harbourline-docs --policy file://guard.json
~ if has(guard.json, /"Bool"/) && maymfa(martin, storage:DeleteObject, srn:skerry:storage:::harbourline-docs/plans/week-46.txt, false): With `Bool` alone, the rule does not fit a request with an ordinary key, because the value is missing there. Write `BoolIfExists`.
~ if maynotmfa(martin, storage:GetObject, srn:skerry:storage:::harbourline-docs/plans/week-46.txt, false): Now reading is forbidden as well. The `Deny` must be only for `storage:DeleteObject`.
~ if maynotmfa(martin, storage:DeleteObject, srn:skerry:storage:::harbourline-docs/plans/week-46.txt, true): Now nobody can delete, not even with a second proof. The condition is missing.
## trust > Roles
This role can empty every bucket. And its door says: come in, whoever you are, from whatever company. The star was in an example on some website, and somebody copied it.
? `skerry identity get-role --role-name storage-admin` shows the trust policy of today.
? Write `trust.json` as in the lesson. The number of the account is 482019375566: `skerry identity get-caller-identity`.
? `skerry identity update-assume-role-policy --role-name storage-admin --policy-document file://trust.json`
! printf '%s\n' '{ "Version": "2024-05-01", "Statement": [ { "Effect": "Allow",' '"Principal": { "Skerry": "srn:skerry:identity::482019375566:user/learner" }, "Action": "identity:AssumeRole",' '"Condition": { "Bool": { "skerry:MultiFactorAuthPresent": "true" } } } ] }' > trust.json
! skerry identity update-assume-role-policy --role-name storage-admin --policy-document file://trust.json
~ if canassume(storage-admin, tyler, true): Tyler can still take it over. The principal must be only the user `learner`.
~ if canassume(storage-admin, learner, false): You can take it over without a second proof. The `Condition` is missing.
~ if cannotassume(storage-admin, learner, true): Now you cannot take it over yourself. Check the name in `Principal`, and the number of the account.
## take > Roles
You are an administrator already, so why this effort? Because in real life you would not be one. You would have small rights all day, and take the strong ones for one hour, with your phone in your hand.
? The code is on the **Phone**, tab `Codes`, `Skerry Cloud`.
? `skerry identity assume-role --role-name storage-admin --role-session-name learner --token-code 123456 > t.json`, with your code.
? `cat t.json` shows the keys and their end.
~ if tried(/assume-role(?!.*--token-code)/): The trust policy demands a second proof: `--token-code` with the six digits.
~ prog skerry
## work > Roles
Two variables change who you are in this terminal. Check it first with `get-caller-identity`, before you delete anything. The rule at the bucket lets you through, because the role was taken over with a second proof.
? The two `export` lines from the lesson read the keys out of `t.json`.
? `skerry identity get-caller-identity` must say `assumed-role/storage-admin`.
? `skerry storage rm sky://harbourline-docs/old/plan-2019.txt`
~ if cloudLike(/^learner storage:DeleteObject/): This was you, `learner`, and the bucket refused it. Set the two variables first.
~ if assumed(storage-admin): You have the keys in `t.json`. Now the two `export` lines.
## over > Roles
The keys are still in your file, and perhaps in the history of the terminal, and in a backup. It does not matter any more. They have ended by themselves, and nobody had to think of it.
? `labclock +2h`, then any command, for example `skerry storage ls`.
? The cloud says: ExpiredToken.
? `unset SKERRY_ACCESS_KEY_ID SKERRY_SECRET_ACCESS_KEY` makes you `learner` again.
! labclock +2h
! skerry storage ls
! unset SKERRY_ACCESS_KEY_ID SKERRY_SECRET_ACCESS_KEY
~ if tried(/unset SKERRY/): You have thrown the keys away already. Set them once more from `t.json`, and see what the cloud says to them.
## whom > Roles
Several people use this role, but it is no shared account like `office` in the first lab. The name of the session stands behind the name of the role. So write your own name there, and never `test`.
? Look for `DeleteObject` with the name of the file.
? `skerry audit lookup-events --max-items 200 --query 'Events[].[Username,EventName,Resource]' --output text | grep 2026-south`
? It was **martin.olson**.
~ ans paige.riley: She has uploaded the new contract. Look for `DeleteObject`.
~ ans storage-admin: This is the role. The name of the person stands behind the `/`.
