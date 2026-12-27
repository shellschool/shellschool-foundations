# Buckets, users and policies

## What you'll learn
- How files are stored in a cloud
- How to share one file, and how to publish a website
- How versions save you from mistakes
- How users, groups, roles and policies work together
- How to write a policy that allows only what is needed

## Buckets and objects
**Object storage** keeps files in **buckets**. A file is called an **object**, and its full name is the **key**, for example `contracts/2026-north.txt`. There are no real folders. The slash is only a letter in the name, but consoles show it like a folder.

You do not open an object and change one line, as on a disk. You write it as a whole, or read it as a whole. In return, it never gets full, it is cheap, and copies are kept in several buildings.

The name of a bucket is **unique in the whole world**, for all customers. So `test` is taken. The name is part of the web address:

```
https://harbourline-docs.storage.skerry.example/contracts/2026-north.txt
```

| Command | Meaning |
|---|---|
| `skerry storage mb sky://NAME` | Make a bucket |
| `skerry storage ls sky://NAME` | What is in it |
| `skerry storage cp FILE sky://NAME/` | Copy, in both directions. `--recursive` for a folder |
| `skerry storage sync FOLDER sky://NAME` | Copy only what is new or different |
| `skerry storage rm sky://NAME/KEY` | Delete |

## Who can read it
A new bucket is **private**. Without an account and a right, everybody gets `403 AccessDenied`. There are three ways to let somebody in:

| Way | For |
|---|---|
| A policy for a user, a group or a role | People and servers of your own account |
| A **signed link** | One person, one object, for a short time |
| A **bucket policy** for everybody | Things that are really public |

A signed link contains a signature made with your key. Whoever has it can read the object until it ends:

```
skerry storage presign sky://harbourline-manifests/aurora.csv --expires-in 600
```

## Block public access
So many companies have opened buckets by mistake that the providers added a second lock. It has four settings, and is **on** for every new bucket:

| Setting | Effect |
|---|---|
| `BlockPublicAcls` | Refuses to make single objects public |
| `IgnorePublicAcls` | Ignores single public objects that are there already |
| `BlockPublicPolicy` | Refuses a policy that opens the bucket |
| `RestrictPublicBuckets` | Ignores such a policy that is there already |

An **ACL** (access control list) is the older way to open a single object. Do not use it for new things.

For a website, you have to switch off the two settings for policies, and then write the policy. Two locks, so nobody does it by accident:

```
skerry storage put-public-access-block --bucket harbourline-www \
  --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=false,RestrictPublicBuckets=false
```

## Versions
With **versioning**, a bucket keeps the old version when an object is written again. Deleting only puts a **delete marker** on top. Remove the marker, and the object is back:

```
skerry storage list-object-versions --bucket harbourline-docs
skerry storage delete-object --bucket harbourline-docs --key contracts/2026-north.txt --version-id marker-...
```

This helps against tired people and against ransomware, as long as the attacker may not delete versions, too.

## Users, groups and roles
| Thing | What it is |
|---|---|
| **User** | A person or a program, with a password or access keys |
| **Group** | Users with the same job. Give rights to groups, not to single people |
| **Role** | Rights without a password. A server, a service or a person takes it for some hours |
| **Policy** | A document that says what is allowed |
| **root** | The owner of the account. Can do everything. Use it only for emergencies, with a second factor |

A new user can do **nothing**. Every right is given by a policy.

For a program on a cloud server, use a **role**, never an access key in a file. The server gets temporary keys by itself, through the metadata service of the last lab.

## Policies
A policy is JSON. Each **statement** answers: allow or deny, which action, on which resource?

```
{
  "Version": "2024-05-01",
  "Statement": [
    {
      "Sid": "ListDocs",
      "Effect": "Allow",
      "Action": "storage:ListBucket",
      "Resource": "srn:skerry:storage:::harbourline-docs"
    },
    {
      "Sid": "ReadDocs",
      "Effect": "Allow",
      "Action": "storage:GetObject",
      "Resource": "srn:skerry:storage:::harbourline-docs/*"
    }
  ]
}
```

| Part | Meaning |
|---|---|
| `Version` | Version of the policy language. Always the same text |
| `Sid` | A name for the statement, if you like |
| `Effect` | `Allow` or `Deny` |
| `Action` | `service:Operation`. A star stands for anything: `storage:Get*` |
| `Resource` | The full name, here an **SRN**. A bucket and the objects in it are two different resources: with and without `/*` |
| `Principal` | Who? Only in policies that hang on a bucket. `"*"` is everybody |
| `Condition` | Only if ..., for example from a certain address |

**How the cloud decides:**

1. Is there a matching `Deny` anywhere? Then **no**. This is an *explicit deny*
2. Is there a matching `Allow`? Then **yes**
3. Otherwise **no**. This is an *implicit deny*

So a bucket policy with `Deny` stops even an administrator. He could change the policy, but that would be in the audit log.

You can test a policy without doing anything:

```
skerry identity simulate-principal-policy --user-name lens \
  --action-names storage:DeleteObject --resource-srns 'srn:skerry:storage:::harbourline-docs/*'
```

**Least privilege** in practice: start with nothing, add what is missing, avoid stars, and look again after some months.

## Walkthrough
1. `skerry storage mb sky://harbourline-manifests`
2. `skerry storage cp ~/manifests sky://harbourline-manifests/ --recursive`
3. `curl https://harbourline-manifests.storage.skerry.example/aurora.csv`: AccessDenied
4. `skerry storage presign sky://harbourline-manifests/aurora.csv --expires-in 600`, and `curl` with the link in quotes
5. `skerry storage put-bucket-versioning --bucket harbourline-manifests --versioning-configuration Status=Enabled`
6. `list-object-versions`, then `delete-object` with the id of the marker
7. Two settings off, then a policy for `harbourline-www/public/*`
8. `create-user`, `create-group`, `add-user-to-group`
9. `create-policy`, `attach-group-policy`
10. `simulate-principal-policy`: implicitDeny
11. `get-bucket-policy`: OnlyPeopleOffice
12. `create-policy`, `create-role`, `attach-role-policy`, `associate-instance-role`

## Further reading
- [Introducing JSON](https://www.json.org/json-en.html)
- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- [Least privilege, NIST glossary](https://csrc.nist.gov/glossary/term/least_privilege)
