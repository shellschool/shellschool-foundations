# Buckets, users and policies

Store files in a bucket, share one of them for ten minutes, bring a deleted one back, and write the rules that say who may read what.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/07-virtualisation/14-storage-and-access) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Files in a bucket

### 1. Make a bucket `harbourline-manifests`

A bucket is made in one line. Its name must be free in the whole world, so companies put their own name in front.

```
skerry storage mb sky://harbourline-manifests
```

### 2. Copy the whole folder `~/manifests` into it

One command for the whole folder. If you repeat it every week, `sync` is better: it copies only what has changed.

```
skerry storage cp ~/manifests sky://harbourline-manifests/ --recursive
skerry storage ls sky://harbourline-manifests
```

### 3. Every object has an address on the web. Open the one of `aurora.csv` with `curl`, like a stranger without an account

The name of a bucket is easy to guess, and people try thousands of names every hour. So look at your own files with the eyes of a stranger. `curl` does not know your key.

```
curl https://harbourline-manifests.storage.skerry.example/aurora.csv
```

### 4. The customs office needs `aurora.csv` for ten minutes. Make a link for it, and test the link

You do not need to open the bucket for one visitor. A signed link opens one object for some time, and then ends by itself. The time is part of the signature, so nobody can make it longer.

```
LINK=$(skerry storage presign sky://harbourline-manifests/aurora.csv --expires-in 600)
curl "$LINK"
```

### 5. Turn on versioning for `harbourline-manifests`, so that nobody can lose a file by mistake

Sooner or later, somebody overwrites the wrong file. With versioning, that is a small problem. It costs a little more storage, because old versions stay.

```
skerry storage put-bucket-versioning --bucket harbourline-manifests --versioning-configuration Status=Enabled
```

### 6. `harbourline-docs` had versioning already. Bring the deleted contract `contracts/2026-north.txt` back

The contract is not gone. Somebody has only put a delete marker on top of it. Take the marker away, and the last version is visible again.

```
ID=$(skerry storage list-object-versions --bucket harbourline-docs --query "DeleteMarkers[0].VersionId" --output text)
skerry storage delete-object --bucket harbourline-docs --key contracts/2026-north.txt --version-id $ID
```

## Open to the world, but only a little

### 7. The bucket `harbourline-www` holds a small website. Make everything in `public/` readable for the whole world, but not the drafts

A website has to be public. So this time you open the two locks on purpose, and as little as possible: only reading, and only `public/`. The prices of 2027 stay secret.

```
skerry storage put-public-access-block --bucket harbourline-www --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=false,RestrictPublicBuckets=false
skerry storage put-bucket-policy --bucket harbourline-www --policy '{"Version": "2024-05-01", "Statement": [{"Effect": "Allow", "Principal": "*", "Action": "storage:GetObject", "Resource": "srn:skerry:storage:::harbourline-www/public/*"}]}'
curl https://harbourline-www.storage.skerry.example/public/index.html
```

## People and their rights

### 8. Lily starts today. Make a user `lily`, and a group `crew` with her in it

A new user has no rights at all. You will not give them to Lily, but to the group. When the next colleague starts, you only put them into the group.

```
skerry identity create-user --user-name lily
skerry identity create-group --group-name crew
skerry identity add-user-to-group --user-name lily --group-name crew
```

### 9. Write a policy `ReadDocs`: list the bucket `harbourline-docs` and read its objects, nothing else. Attach it to the group `crew`

Your first own policy. The bucket and the objects in it are two resources, so it needs two statements: ListBucket on the bucket, and GetObject on everything in it.

```
echo '{"Version": "2024-05-01", "Statement": [{"Effect": "Allow", "Action": "storage:ListBucket", "Resource": "srn:skerry:storage:::harbourline-docs"}, {"Effect": "Allow", "Action": "storage:GetObject", "Resource": "srn:skerry:storage:::harbourline-docs/*"}]}' > ~/readdocs.json
skerry identity create-policy --policy-name ReadDocs --policy-document file:///home/learner/readdocs.json
skerry identity attach-group-policy --group-name crew --policy-name ReadDocs
```

### 10. Test it without Lily. Ask the cloud whether `lily` may do `storage:DeleteObject` on `harbourline-docs`. What is the `EvalDecision`?

You do not have to wait until Lily complains, or until she deletes something. The cloud can calculate its decision without doing anything.

- The operation is `simulate-principal-policy`. It needs a user, an action and a resource.
- `skerry identity simulate-principal-policy --user-name lily --action-names storage:DeleteObject --resource-srns 'srn:skerry:storage:::harbourline-docs/*'`

**Answer:** `implicitdeny`

### 11. Martin is an administrator, and still he cannot read `2026-11.csv` in `harbourline-payroll`. A rule in the bucket policy forbids it. What is its `Sid`?

Administrators have a policy that allows everything. But the bucket has a policy of its own, and a Deny always wins. So the salaries stay in the people office.

- Console: the bucket, Permissions. Terminal: `get-bucket-policy`.
- `skerry storage get-bucket-policy --bucket harbourline-payroll --query Policy --output text`

**Answer:** `onlypeopleoffice`

### 12. The server `tide-web` should write into `harbourline-manifests`. Do not put a key on it. Make a role `tide-writer` that may only do `storage:PutObject` there, and give it to the server

The easy way would be an access key in a file on the server. Then it would be in the backup, in the next image, and one day in Git. A role gives the server temporary keys, and nobody has to keep a secret.

```
echo '{"Version": "2024-05-01", "Statement": [{"Effect": "Allow", "Action": "storage:PutObject", "Resource": "srn:skerry:storage:::harbourline-manifests/*"}]}' > ~/writer.json
skerry identity create-policy --policy-name WriteManifests --policy-document file:///home/learner/writer.json
skerry identity create-role --role-name tide-writer
skerry identity attach-role-policy --role-name tide-writer --policy-name WriteManifests
skerry compute associate-instance-role --instance-id tide-web --role-name tide-writer
```
