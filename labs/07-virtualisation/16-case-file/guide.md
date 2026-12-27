# A strange container
## strange > Where to look
Begin with what you know: the compose file is the plan. Whatever runs and is not in the plan needs an explanation. The name sounds harmless, and that is on purpose.
? `cat ~/board/compose.yaml` shows the plan, `docker ps` shows the truth.
? The containers of the project all begin with `board-`.
? **sys-cache** is not in the file.
~ ans panel: This one is in the compose file. Keep it in mind, though.
~ ans board-panel-1: This one is in the compose file. Keep it in mind, though.
## mount > Where to look
Ask the container how it was started. You know the dangerous options from lab 11: privileged, the docker socket, and folders of the host.
? `docker inspect sys-cache` shows everything. Look at Mounts.
? `docker inspect -f '{{range .Mounts}}{{.Source}} {{.Destination}}{{end}}' sys-cache`
? The source is **/**, the whole disk of files01. In the container, it is under `/host`.
~ ans /host: That is the place inside the container. Which folder of files01 is behind it?
## loot > Where to look
Programs write logs, also the ones of intruders. This container has printed each of its steps.
? `docker logs` and the name of the container.
? The last lines say what was found and sent. `/host` is the disk of files01.
? It sent **/home/ops/.skerry/credentials**, a key for the cloud that lies in the home folder of ops.
~ ans /etc/hostname: It has only read this one, to know where it is. What was sent?
## save > Evidence first
When a container is removed, its logs and settings are gone. Two minutes for evidence now save long discussions later. Write the time and your name into your notes as well.
? Make the folder with `mkdir ~/evidence`. Then send the output of two commands into files with `>`.
? `docker logs sys-cache` and `docker inspect sys-cache`.
? `mkdir -p ~/evidence`, `docker logs sys-cache > ~/evidence/sys-cache.log 2>&1`, `docker inspect sys-cache > ~/evidence/sys-cache.json`
! mkdir -p ~/evidence
! docker logs sys-cache > ~/evidence/sys-cache.log 2>&1
! docker inspect sys-cache > ~/evidence/sys-cache.json
~ if savedLike(/home/learner/evidence, /sent 1 file/) && !savedLike(/home/learner/evidence, /"Privileged": true/): The logs are safe. Now the description: `docker inspect sys-cache > ~/evidence/sys-cache.json`
~ if savedLike(/home/learner/evidence, /"Privileged": true/) && !savedLike(/home/learner/evidence, /sent 1 file/): The description is safe. Now the logs, with `docker logs`.
~ if nobox(sys-cache) && !savedLike(/home/learner/evidence, /sent 1 file/): The container is gone, and its logs went with it. In a real case, that evidence would be lost. Here, Reset at the top right brings it back. Save first, then remove.
~ if box(sys-cache) && !isdir(/home/learner/evidence): The folder does not exist yet: `mkdir ~/evidence`.
## stop > Evidence first
It was started with `--restart always`. If you only stop it, it comes back when docker or files01 restarts. Remove it.
? A running container is removed with force.
? `docker rm -f` and the name.
? `docker rm -f sys-cache`
! docker rm -f sys-cache
~ cmd /docker (stop|kill)/: Stopped is not gone. It could be started again, and it has the option `--restart always`. Remove it with `docker rm -f`.
# The stolen key
## key > The key and its trace
The file is out of the house, and the key in it works from everywhere. Every minute counts now. You are administrator of the cloud account, so you can switch off any key.
? Which user has this key? `sudo cat /home/ops/.skerry/credentials` shows the id. The password for sudo is `shellschool`. In the console, look at Identity, Users.
? The user is `sync`. The operation is `update-access-key` with `--status Inactive`.
? `skerry identity update-access-key --user-name sync --access-key-id SKAK5YNC0PS7MANIF3ST --status Inactive`
! skerry identity update-access-key --user-name sync --access-key-id SKAK5YNC0PS7MANIF3ST --status Inactive
~ cmd /rm .*credentials/: Deleting the file does not help. The intruder has a copy. The key has to be switched off in the cloud.
## denied > The key and its trace
Follow the key through the night. It was used from the same address as the container has sent the file to. Failed attempts show what the intruder wanted, and could not get.
? Audit log in the console: search for `sync`, or for 198.51.100.201. Tick Read-only events, to see everything.
? `skerry audit lookup-events --lookup-attributes AttributeKey=Username,AttributeValue=sync --query "Events[].[EventTime,EventName,ErrorCode]" --output table`
? **CreateUser** ended with AccessDenied. The policy of `sync` has no rights for Identity.
~ ans putbucketpolicy: This one worked, unfortunately. Look at the column with the errors.
~ ans accessdenied: That is the error. Which operation got it?
## bucket > The key and its trace
DeletePublicAccessBlock, and then PutBucketPolicy: two commands, and the manifests of all ships were open for the world. This is what Paige has seen.
? You know both locks from lab 14. Turn all four settings on again.
? Then delete the policy as well. It has no purpose.
? The two commands are in the answer below.
! skerry storage put-public-access-block --bucket harbourline-manifests --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
! skerry storage delete-bucket-policy --bucket harbourline-manifests
~ if bucketprivate(harbourline-manifests) && !bucketblock(harbourline-manifests): Closed, but not locked. Turn on all four settings of Block public access.
## rule > The key and its trace
AuthorizeSecurityGroupIngress: somebody has added a rule to the firewall of `tide-web`. It is only for one address, so it does not look dangerous in a list. That was the plan for coming back.
? Open the event, or look at the rules of `web-sg`. Two addresses may use SSH. Which one is the office?
? Remove port 22 for 198.51.100.201/32 with `revoke-security-group-ingress`.
? `skerry network revoke-security-group-ingress --group-name web-sg --protocol tcp --port 22 --cidr 198.51.100.201/32`
! skerry network revoke-security-group-ingress --group-name web-sg --protocol tcp --port 22 --cidr 198.51.100.201/32
~ if !ruled(web-sg, 22, 203.0.113.20/32): You have removed the rule of the office, 203.0.113.20. Add it again, and remove the one of the intruder.
## small > The key and its trace
A script that copies manifests could change firewalls. That is why one stolen file became a big problem. Give it only what it needs.
? Console: Identity, Policies, `sync-manifests`, edit the document. Or `update-policy` in the terminal.
? One statement: Allow, `storage:PutObject`, `srn:skerry:storage:::harbourline-manifests/*`.
? The answer below writes the document into a file, and uses it.
! echo '{"Version": "2024-05-01", "Statement": [{"Effect": "Allow", "Action": "storage:PutObject", "Resource": "srn:skerry:storage:::harbourline-manifests/*"}]}' > ~/sync.json
! skerry identity update-policy --policy-name sync-manifests --policy-document file:///home/learner/sync.json
~ if cannot(sync, storage:PutObject, srn:skerry:storage:::harbourline-manifests/2026-12/x.csv): Now the copy does not work any more. PutObject needs the resource `srn:skerry:storage:::harbourline-manifests/*`.
~ if can(sync, storage:PutObject, srn:skerry:storage:::harbourline-docs/x): It can still write into other buckets. Name the bucket in the resource.
# How did they get in?
## origin > The first door
Somebody gave docker the order to start `sys-cache`. Who may give orders to docker? Members of the group, and whoever holds the socket. You have seen that line already, in the compose file.
? Which service has `/var/run/docker.sock` as a volume?
? Read its logs: `docker logs board-panel-1`
? The **panel** took the order: POST /containers/create from 198.51.100.201. It listened on port 9000, for everybody, without a password.
~ ans board-web-1: The web server has nothing to do with it. Who has the docker socket?
~ ans web: The web server has nothing to do with it. Who has the docker socket?
## fix > The first door
A test that nobody ended. The plan has to change, not only the running container. Otherwise it comes back with the next `up`.
? Delete the whole block of `panel` from the file, with the editor or with `nano`.
? Then `docker compose up -d --remove-orphans`. An orphan is a container that is not in the file any more.
? The answer below writes the whole file, and brings the project up.
! cd ~/board
! printf '# The berth board\nservices:\n  web:\n    image: nginx:1.27-alpine\n    ports:\n      - "8080:80"\n    restart: unless-stopped\n  api:\n    image: registry.harbourline.lab/berth-api:1.5\n    restart: unless-stopped\n' > compose.yaml
! docker compose up -d --remove-orphans
~ if !has(/home/learner/board/compose.yaml, /docker\.sock/) && box(board-panel-1): The file is right. The old container still runs: compose calls it an orphan. Add `--remove-orphans`, or remove it by hand.
~ if nobox(board-panel-1) && has(/home/learner/board/compose.yaml, /docker\.sock/): The panel is gone, but it is still in the file. The next `up` brings it back.
~ if nobox(board-web-1): The board is down. Lily will not like that. Bring it up with `docker compose up -d`.
# The sample, and the report
## isolate > A safe place to look
Never start an unknown program on a machine that you need. `labbox` is a virtual machine for this purpose. But it still has a way out, through NAT. Close it, and take a snapshot, so that you can go back.
? Slipway: select `labbox`, Settings, Network, Attached to: Not attached. Then Snapshots, Take.
? In the terminal: `slipway controlvm labbox nic1 null`, and `slipway snapshot labbox take clean`.
? Both commands are in the answer below.
! slipway controlvm labbox nic1 null
! slipway snapshot labbox take clean
~ if vmsnap(labbox, clean) && vmLike(labbox, nics.0.mode, /nat|bridged|hostonly/): The snapshot is there. The machine can still reach others. Set its network card to "Not attached", or to an internal network.
~ if vmLike(labbox, nics.0.mode, /none|intnet/) && !vmsnap(labbox, clean): It is alone now. Take the snapshot: `slipway snapshot labbox take clean`.
## sample > A safe place to look
The address is hidden in the program, in base64 and backwards, so that a quick look does not find it. Let the program tell you. It cannot reach anybody from here.
? Open the screen of `labbox` with a double click in Slipway, and look at the file with `cat` first.
? `bash ~/sample/tide-fix.sh`. Without a network, it complains, and the complaint has the address in it.
? It wants to talk to **203.0.113.99**.
~ ans 198.51.100.201: That is the address of the intruder. The program calls another one. Run it.
~ ans 203.0.113.20: That is your own office.
## report > The report
Paige has to explain this to people who have never seen a terminal. So write down what is proven, in simple words, with times and addresses.
? Open Incident Report on the desktop. Every field has its evidence in this lab.
? Way in: the panel on port 9000, from 198.51.100.201. The whole disk was mounted. User: sync.
? The manifests were open since 22:07. Next time: no open panels, smaller rights.
~ if app(report): Fields that do not match your evidence are marked, with a tip where to look.
