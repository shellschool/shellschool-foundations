# Files in a bucket
## make > Buckets and objects
A bucket is made in one line. Its name must be free in the whole world, so companies put their own name in front.
? In the console: Storage, Create bucket.
? In the terminal: `skerry storage mb`, like "make bucket". A bucket is written as `sky://NAME`.
? `skerry storage mb sky://harbourline-manifests`
! skerry storage mb sky://harbourline-manifests
~ cmd /mb harbourline/: Put `sky://` in front of the name.
## up > Buckets and objects
One command for the whole folder. If you repeat it every week, `sync` is better: it copies only what has changed.
? `skerry storage cp` works like `cp`: from, to.
? For a whole folder, add `--recursive`.
? `skerry storage cp ~/manifests sky://harbourline-manifests/ --recursive`
! skerry storage cp ~/manifests sky://harbourline-manifests/ --recursive
! skerry storage ls sky://harbourline-manifests
~ if object(harbourline-manifests, manifests/aurora.csv): The files are there, but in a folder `manifests/`. Copy them again, to `sky://harbourline-manifests/`.
~ if object(harbourline-manifests, aurora.csv) && !object(harbourline-manifests, skua.csv): One file has arrived. Take the folder, with `--recursive`.
~ cmd /storage cp (?!.*recursive).*manifests\/? sky/: A folder needs `--recursive`.
## anon > Who can read it
The name of a bucket is easy to guess, and people try thousands of names every hour. So look at your own files with the eyes of a stranger. `curl` does not know your key.
? The address is `https://BUCKET.storage.skerry.example/KEY`.
? The bucket is `harbourline-manifests`, the key is `aurora.csv`.
? `curl https://harbourline-manifests.storage.skerry.example/aurora.csv` answers AccessDenied. Good!
! curl https://harbourline-manifests.storage.skerry.example/aurora.csv
~ if cl-get ~ /^404/: 404 means that this bucket or object does not exist. Check the spelling.
## sign > Who can read it
You do not need to open the bucket for one visitor. A signed link opens one object for some time, and then ends by itself. The time is part of the signature, so nobody can make it longer.
? The operation is `presign`. The time is given in seconds.
? Ten minutes are 600 seconds: `--expires-in 600`. Test the link with `curl`, and put it in **quotes**, because of the `&` in it.
? `skerry storage presign sky://harbourline-manifests/aurora.csv --expires-in 600`, then `curl "https://..."`
! LINK=$(skerry storage presign sky://harbourline-manifests/aurora.csv --expires-in 600)
! curl "$LINK"
~ if presigned ~ / 3600$/: This link works for an hour. Ten minutes were the wish: `--expires-in 600`.
~ if presigned ~ /aurora/ && cl-signed != aurora.csv: The link is there. Now test it with `curl`. Put it in quotes, otherwise the shell cuts it at the `&`.
## ver > Versions
Sooner or later, somebody overwrites the wrong file. With versioning, that is a small problem. It costs a little more storage, because old versions stay.
? In the console: open the bucket, Properties, Versioning.
? In the terminal: `put-bucket-versioning`, with `Status=Enabled`.
? `skerry storage put-bucket-versioning --bucket harbourline-manifests --versioning-configuration Status=Enabled`
! skerry storage put-bucket-versioning --bucket harbourline-manifests --versioning-configuration Status=Enabled
~ if bucketis(harbourline-docs, versioning, Suspended): You have changed the wrong bucket. `harbourline-docs` should keep its versions.
## rescue > Versions
The contract is not gone. Somebody has only put a delete marker on top of it. Take the marker away, and the last version is visible again.
? Console: open `harbourline-docs`, tick Show versions, and look for the delete marker.
? Terminal: `list-object-versions` shows the marker with its VersionId. `delete-object` with this id removes the marker.
? The answer below reads the id into a variable.
! ID=$(skerry storage list-object-versions --bucket harbourline-docs --query "DeleteMarkers[0].VersionId" --output text)
! skerry storage delete-object --bucket harbourline-docs --key contracts/2026-north.txt --version-id $ID
~ cmd /delete-object (?!.*version-id)/: Without `--version-id`, you only put another marker on top.
~ cmd /list-object-versions/: Look at the end of the answer, DeleteMarkers. Its VersionId is what you need.
# Open to the world, but only a little
## www > Block public access
A website has to be public. So this time you open the two locks on purpose, and as little as possible: only reading, and only `public/`. The prices of 2027 stay secret.
? First, in the console: the bucket, Permissions, Block public access, Edit. Switch off the two settings about policies.
? Then the bucket policy: Allow, Principal "*", storage:GetObject, and the resource `srn:skerry:storage:::harbourline-www/public/*`.
? The answer below does both in the terminal.
! skerry storage put-public-access-block --bucket harbourline-www --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=false,RestrictPublicBuckets=false
! skerry storage put-bucket-policy --bucket harbourline-www --policy '{"Version": "2024-05-01", "Statement": [{"Effect": "Allow", "Principal": "*", "Action": "storage:GetObject", "Resource": "srn:skerry:storage:::harbourline-www/public/*"}]}'
! curl https://harbourline-www.storage.skerry.example/public/index.html
~ if anonymous(harbourline-www, drafts/prices-2027.html): The whole world can read the prices of 2027! The resource must end with `/public/*`, not only `/*`.
~ if denied put-bucket-policy == AccessDenied && !anonymous(harbourline-www, public/index.html): The first lock is still closed. Set BlockPublicPolicy and RestrictPublicBuckets to false.
~ if denied put-bucket-policy ~ /Malformed/: The cloud does not understand the policy. Read the message, and compare with the example in the lesson. A bucket policy needs a `Principal`.
# People and their rights
## user > Users, groups and roles
A new user has no rights at all. You will not give them to Lily, but to the group. When the next colleague starts, you only put them into the group.
? Console: Identity, Groups, and Identity, Users. The form for a new user lets you choose a group.
? Terminal: `create-user`, `create-group`, `add-user-to-group`.
? The three commands are in the answer below.
! skerry identity create-user --user-name lily
! skerry identity create-group --group-name crew
! skerry identity add-user-to-group --user-name lily --group-name crew
~ if cuser(lily) && cgroup(crew) && !ingroup(lily, crew): Both are there. Now put her in: `add-user-to-group`.
~ if ingroup(lily, office): The group `office` may read all buckets, also the wrong ones. She needs a group of her own, `crew`.
## policy > Policies
Your first own policy. The bucket and the objects in it are two resources, so it needs two statements: ListBucket on the bucket, and GetObject on everything in it.
? Take the example from the lesson. In the console: Identity, Policies, Create policy, and then the group `crew`, Attach policy.
? In the terminal, write it into a file, and use `create-policy --policy-document file://readdocs.json`. Then `attach-group-policy`.
? The answer below does all of it.
! echo '{"Version": "2024-05-01", "Statement": [{"Effect": "Allow", "Action": "storage:ListBucket", "Resource": "srn:skerry:storage:::harbourline-docs"}, {"Effect": "Allow", "Action": "storage:GetObject", "Resource": "srn:skerry:storage:::harbourline-docs/*"}]}' > ~/readdocs.json
! skerry identity create-policy --policy-name ReadDocs --policy-document file:///home/learner/readdocs.json
! skerry identity attach-group-policy --group-name crew --policy-name ReadDocs
~ if haspolicy(crew, StorageReadOnlyAccess): StorageReadOnlyAccess opens **all** buckets, also the payroll. Detach it, and write a policy for one bucket.
~ if can(lily, storage:DeleteObject, srn:skerry:storage:::harbourline-docs/x): Lily could delete the documents. Name the actions one by one: storage:ListBucket and storage:GetObject.
~ if can(lily, storage:GetObject, srn:skerry:storage:::harbourline-manifests/aurora.csv): She can read other buckets, too. The resource must name `harbourline-docs`.
~ if can(lily, storage:GetObject, srn:skerry:storage:::harbourline-docs/handbook/first-day.txt) && !can(lily, storage:ListBucket, srn:skerry:storage:::harbourline-docs): She can read, but not see the list. ListBucket needs the bucket itself as the resource, without `/*`.
~ if can(lily, storage:ListBucket, srn:skerry:storage:::harbourline-docs) && !can(lily, storage:GetObject, srn:skerry:storage:::harbourline-docs/handbook/first-day.txt): She sees the list, but cannot open anything. GetObject needs the resource `srn:skerry:storage:::harbourline-docs/*`.
~ if denied create-policy ~ /Malformed/: The cloud does not understand the policy. The message names the place. Often it is a comma too many or too few.
~ if ingroup(lily, crew) && !haspolicy(crew, ReadDocs): If the policy exists already, attach it to the group: `attach-group-policy`.
## sim > Policies
You do not have to wait until Lily complains, or until she deletes something. The cloud can calculate its decision without doing anything.
? The operation is `simulate-principal-policy`. It needs a user, an action and a resource.
? `skerry identity simulate-principal-policy --user-name lily --action-names storage:DeleteObject --resource-srns 'srn:skerry:storage:::harbourline-docs/*'`
? The decision is **implicitDeny**: no rule allows it, and no rule forbids it either.
~ ans explicitdeny: That would mean that a statement with Deny exists. Look at the answer again.
~ ans allowed: Then Lily has too many rights. Look at the last task again.
~ ans no: Nearly. The cloud has a special word for this kind of no. It is in the field EvalDecision.
## martin > Policies
Administrators have a policy that allows everything. But the bucket has a policy of its own, and a Deny always wins. So the salaries stay in the people office.
? Console: the bucket, Permissions. Terminal: `get-bucket-policy`.
? `skerry storage get-bucket-policy --bucket harbourline-payroll --query Policy --output text`
? The statement is called **OnlyPeopleOffice**. It denies GetObject to everybody whose name is not paige.
~ ans deny: That is its effect. The name of the statement is the Sid.
~ ans paige: She is the exception. The Sid is the name of the statement.
## role > Users, groups and roles
The easy way would be an access key in a file on the server. Then it would be in the backup, in the next image, and one day in Git. A role gives the server temporary keys, and nobody has to keep a secret.
? Four steps: a policy with one statement, a role, attach the policy to the role, give the role to the server.
? The policy: Allow, storage:PutObject, `srn:skerry:storage:::harbourline-manifests/*`. Then `create-role`, `attach-role-policy`, `associate-instance-role`.
? The answer below does all of it.
! echo '{"Version": "2024-05-01", "Statement": [{"Effect": "Allow", "Action": "storage:PutObject", "Resource": "srn:skerry:storage:::harbourline-manifests/*"}]}' > ~/writer.json
! skerry identity create-policy --policy-name WriteManifests --policy-document file:///home/learner/writer.json
! skerry identity create-role --role-name tide-writer
! skerry identity attach-role-policy --role-name tide-writer --policy-name WriteManifests
! skerry compute associate-instance-role --instance-id tide-web --role-name tide-writer
~ if haspolicy(tide-writer, StorageFullAccess) || haspolicy(tide-writer, AdministratorAccess): This role can do far too much. If somebody breaks into the web server, they get all buckets. Write a policy with only PutObject.
~ if crole(tide-writer) && rolecan(tide-writer, storage:PutObject, srn:skerry:storage:::harbourline-manifests/tides.csv) && !serveris(tide-web, role, tide-writer): The role is ready. Now give it to the server: `associate-instance-role`.
~ if serveris(tide-web, role, tide-writer) && !rolecan(tide-writer, storage:PutObject, srn:skerry:storage:::harbourline-manifests/tides.csv): The server has the role, but the role cannot write yet. Attach a policy with storage:PutObject on `harbourline-manifests/*`.
