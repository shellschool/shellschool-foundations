# Who may do what in the cloud

## What you'll learn
- How to cut rights to the size of the work, with the help of the audit log
- Which small rights lead to all rights
- What a role is, who may take it over, and why its keys end
- How to write down a rule that holds even for administrators

In the cloud there are no walls. Everything is reached over the internet, and one question decides everything: which **identity** asks, and what may it do? This part of a cloud is called **IAM**. In the module Virtualisation, containers and cloud you wrote your first policy. Now you put a whole account in order. **Skerry Cloud** is invented. It works like the large providers, and the ideas and most words are the same there.

## Two sources of rights
| Where the policy hangs | Example | Question |
|---|---|---|
| On a user, a group or a role | `AdministratorAccess` for `it` | What may this identity do? |
| On the thing itself | The policy of a bucket | Who may do something with me? |

The decision, once more: an explicit `Deny` wins. Then one `Allow` is enough. Nothing at all means no. This is true for one account. Large clouds add more layers, such as limits for a whole organisation and a permissions boundary for a user. Then an `Allow` counts only if every layer allows it. A `Deny` in any layer still wins.

Hang policies on **groups** and not on people. `AdministratorAccess` for a single person is almost always a relic of a hurry.

```
skerry identity list-users --query 'Users[].UserName' --output text
skerry identity list-attached-user-policies --user-name lily
skerry identity list-groups-for-user --user-name martin
skerry identity list-attached-group-policies --group-name it
```

## The right size
**Least privilege** means: only what the work needs. But what does it need? People do not know it themselves. The audit log does:

```
skerry audit lookup-events --lookup-attributes AttributeKey=Username,AttributeValue=lily \
  --query 'Events[].EventName' --output text | tr '\t' '\n' | sort | uniq -c
```

Then you write a policy with exactly these actions, for exactly these things. Two traps: some work comes only once a year, and some actions have another name than the right. To list the objects in a bucket (`ListObjects`), you need `storage:ListBucket` on the bucket itself. Reading and writing (`storage:GetObject`, `storage:PutObject`) are for the objects, with `/*` at the end.

```
{
  "Version": "2024-05-01",
  "Statement": [
    { "Effect": "Allow", "Action": "storage:ListBucket", "Resource": "srn:skerry:storage:::harbourline-docs" },
    { "Effect": "Allow", "Action": ["storage:GetObject", "storage:PutObject"], "Resource": "srn:skerry:storage:::harbourline-docs/*" }
  ]
}
```

```
skerry identity create-policy --policy-name DocsEditor --policy-document file://docs.json
skerry identity attach-group-policy --group-name office --policy-name DocsEditor
skerry identity add-user-to-group --group-name office --user-name lily
skerry identity detach-user-policy --user-name lily --policy-name AdministratorAccess
```

First give the new right, then take the old one. Then the person never stands before a closed door.

**Dust.** Keys and users that nobody uses are doors that nobody watches. `skerry identity get-credential-report` shows all of them in one table. Switch a key off first (`--status Inactive`). If somebody shouts, switch it on again. If nobody shouts for a month, delete it.

## The ladder
Some rights look small and are not. Whoever has them can give himself the rest. This is **privilege escalation**.

| Right | What you can do with it |
|---|---|
| `identity:AttachUserPolicy` | Give yourself `AdministratorAccess` |
| `identity:CreateAccessKey` for others | Make a key for an administrator, and be him |
| `identity:UpdatePolicy` | Write a star into a policy that you have |
| `identity:UpdateAssumeRolePolicy` | Let yourself into a strong role |
| Starting servers with any role | Read the keys of the role on the server |

So look at the *verbs* in the identity service: Attach, Create, Update, Put. A service desk needs `List` and `Get`.

## Roles
A **role** is an identity without a password and without lasting keys. Somebody takes it over for a time. The answer holds an access key, a secret and an end. After that, the keys are worth nothing. You met this already: servers do it. People can do it, too, for the dangerous part of their work. You work with small rights all day, and take the strong role only when you need it.

A role has two sides:

- **Permissions**: what may the role do?
- **Trust policy**: who may take it over?

```
{
  "Version": "2024-05-01",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": { "Skerry": "srn:skerry:identity::482019375566:user/learner" },
      "Action": "identity:AssumeRole",
      "Condition": { "Bool": { "skerry:MultiFactorAuthPresent": "true" } }
    }
  ]
}
```

The `Condition` demands a second proof. `482019375566` is the number of this account. A star as the principal means: everybody, in every account of the world.

```
skerry identity get-role --role-name storage-admin
skerry identity update-assume-role-policy --role-name storage-admin --policy-document file://trust.json
skerry identity assume-role --role-name storage-admin --role-session-name learner --token-code 123456 > t.json
export SKERRY_ACCESS_KEY_ID=$(jq -r .Credentials.AccessKeyId t.json)
export SKERRY_SECRET_ACCESS_KEY=$(jq -r .Credentials.SecretAccessKey t.json)
skerry identity get-caller-identity
```

The code comes from your phone. From now on this terminal works as the role, until `unset SKERRY_ACCESS_KEY_ID SKERRY_SECRET_ACCESS_KEY`. The name of the session stands in the audit log: `storage-admin/martin.olson`. So a role that ten people use is no shared account.

## A rule for everybody
Some things must hold for administrators, too. Then you use a `Deny` with a condition, at the thing itself:

```
{
  "Version": "2024-05-01",
  "Statement": [
    {
      "Sid": "NoDeleteWithoutMFA",
      "Effect": "Deny",
      "Principal": "*",
      "Action": "storage:DeleteObject",
      "Resource": "srn:skerry:storage:::harbourline-docs/*",
      "Condition": { "BoolIfExists": { "skerry:MultiFactorAuthPresent": "false" } }
    }
  ]
}
```

Read it as: refuse the deletion, if there was no second proof. The `IfExists` is important. For a request with an ordinary key, this value may be missing. With `Bool` alone, the condition would not fit, and the `Deny` would be gone. You know this trap from the last lab.

```
skerry storage put-bucket-policy --bucket harbourline-docs --policy file://guard.json
```

## Walkthrough
1. The four commands of "Two sources of rights", for each user: learner, martin, paige, lily.
2. The command with `lookup-events`.
3. `docs.json`, and the four commands of "The right size".
4. `skerry identity get-credential-report`
5. `skerry identity update-access-key --user-name report-bot --access-key-id SKAKR3P0RTB0T7Q2X9LM --status Inactive`
6. `skerry identity get-policy --policy-name Helpdesk`
7. Take the action out of `helpdesk.json`, then `skerry identity update-policy --policy-name Helpdesk --policy-document file://helpdesk.json`
8. `guard.json`, and `put-bucket-policy`.
9. `trust.json`, and `update-assume-role-policy`.
10. `assume-role` with the code of the phone.
11. The two `export` lines, then `skerry storage rm sky://harbourline-docs/old/plan-2019.txt`
12. `labclock +2h`, `skerry storage ls`, then `unset`.
13. `skerry audit lookup-events --max-items 200 --query 'Events[].[Username,EventName,Resource]' --output text | grep 2026-south`

## Further reading
- [Security best practices in IAM, AWS](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html)
- [Using IAM securely, Google Cloud](https://cloud.google.com/iam/docs/using-iam-securely)
- [MITRE ATT&CK T1098.003, additional cloud roles](https://attack.mitre.org/techniques/T1098/003/)
