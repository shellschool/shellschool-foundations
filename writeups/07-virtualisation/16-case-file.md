# Case file: the open door

A strange container, a stolen key, and manifests that anybody can read. Follow one intruder through containers, a virtual machine and the cloud, and close every door.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/07-virtualisation/16-case-file) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A strange container

### 1. Start on files01. The project in `~/board` describes three containers, but more are running. Which one does not belong there?

Begin with what you know: the compose file is the plan. Whatever runs and is not in the plan needs an explanation. The name sounds harmless, and that is on purpose.

- `cat ~/board/compose.yaml` shows the plan, `docker ps` shows the truth.
- The containers of the project all begin with `board-`.

**Answer:** `sys-cache`

### 2. What makes this container so dangerous? Which folder of files01 is mounted in it?

Ask the container how it was started. You know the dangerous options from lab 11: privileged, the docker socket, and folders of the host.

- `docker inspect sys-cache` shows everything. Look at Mounts.
- `docker inspect -f '{{range .Mounts}}{{.Source}} {{.Destination}}{{end}}' sys-cache`

**Answer:** `/`

### 3. Its logs tell what it did last night. Which file of files01 did it send away?

Programs write logs, also the ones of intruders. This container has printed each of its steps.

- `docker logs` and the name of the container.
- The last lines say what was found and sent. `/host` is the disk of files01.

**Answer:** `/home/ops/.skerry/credentials`

### 4. Evidence first. Save the logs of `sys-cache` and its full description from `docker inspect` in `~/evidence/`

When a container is removed, its logs and settings are gone. Two minutes for evidence now save long discussions later. Write the time and your name into your notes as well.

```
mkdir -p ~/evidence
docker logs sys-cache > ~/evidence/sys-cache.log 2>&1
docker inspect sys-cache > ~/evidence/sys-cache.json
```

### 5. Now remove `sys-cache`

It was started with `--restart always`. If you only stop it, it comes back when docker or files01 restarts. Remove it.

```
docker rm -f sys-cache
```

## The stolen key

### 6. The stolen file holds a key for the cloud account. Make it useless

The file is out of the house, and the key in it works from everywhere. Every minute counts now. You are administrator of the cloud account, so you can switch off any key.

```
skerry identity update-access-key --user-name sync --access-key-id SKAK5YNC0PS7MANIF3ST --status Inactive
```

### 7. Read in the audit log what the intruder did with it. One attempt failed. Which operation was it?

Follow the key through the night. It was used from the same address as the container has sent the file to. Failed attempts show what the intruder wanted, and could not get.

- Audit log in the console: search for `sync`, or for 198.51.100.201. Tick Read-only events, to see everything.
- `skerry audit lookup-events --lookup-attributes AttributeKey=Username,AttributeValue=sync --query "Events[].[EventTime,EventName,ErrorCode]" --output table`

**Answer:** `createuser`

### 8. Two attempts worked. The first opened a bucket for the whole world. Close it again, with all four settings

DeletePublicAccessBlock, and then PutBucketPolicy: two commands, and the manifests of all ships were open for the world. This is what Paige has seen.

```
skerry storage put-public-access-block --bucket harbourline-manifests --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
skerry storage delete-bucket-policy --bucket harbourline-manifests
```

### 9. The second opened a door to a server, only for the intruder. Take this rule away

AuthorizeSecurityGroupIngress: somebody has added a rule to the firewall of `tide-web`. It is only for one address, so it does not look dangerous in a list. That was the plan for coming back.

```
skerry network revoke-security-group-ingress --group-name web-sg --protocol tcp --port 22 --cidr 198.51.100.201/32
```

### 10. The key belongs to the user `sync`, who only copies manifests. Change the policy `sync-manifests`, so that it allows only `storage:PutObject` into `harbourline-manifests`

A script that copies manifests could change firewalls. That is why one stolen file became a big problem. Give it only what it needs.

```
echo '{"Version": "2024-05-01", "Statement": [{"Effect": "Allow", "Action": "storage:PutObject", "Resource": "srn:skerry:storage:::harbourline-manifests/*"}]}' > ~/sync.json
skerry identity update-policy --policy-name sync-manifests --policy-document file:///home/learner/sync.json
```

## How did they get in?

### 11. Back to the beginning: who started `sys-cache`? Read the logs of the other containers. Which one took the order from the internet?

Somebody gave docker the order to start `sys-cache`. Who may give orders to docker? Members of the group, and whoever holds the socket. You have seen that line already, in the compose file.

- Which service has `/var/run/docker.sock` as a volume?
- Read its logs: `docker logs board-panel-1`

**Answer:** `panel`

### 12. Take the service `panel` out of `~/board/compose.yaml`, and bring the project up again, so that the panel is gone and the board still runs

A test that nobody ended. The plan has to change, not only the running container. Otherwise it comes back with the next `up`.

```
cd ~/board
printf '# The berth board\nservices:\n  web:\n    image: nginx:1.27-alpine\n    ports:\n      - "8080:80"\n    restart: unless-stopped\n  api:\n    image: registry.harbourline.lab/berth-api:1.5\n    restart: unless-stopped\n' > compose.yaml
docker compose up -d --remove-orphans
```

## The sample, and the report

### 13. Lily found a strange program on files01, and has put it into the virtual machine `labbox`. Before you touch it: cut the machine off from every network, and take a snapshot `clean`

Never start an unknown program on a machine that you need. `labbox` is a virtual machine for this purpose. But it still has a way out, through NAT. Close it, and take a snapshot, so that you can go back.

```
slipway controlvm labbox nic1 null
slipway snapshot labbox take clean
```

### 14. Run `~/sample/tide-fix.sh` in `labbox`. To which address does it want to talk?

The address is hidden in the program, in base64 and backwards, so that a quick look does not find it. Let the program tell you. It cannot reach anybody from here.

- Open the screen of `labbox` with a double click in Slipway, and look at the file with `cat` first.
- `bash ~/sample/tide-fix.sh`. Without a network, it complains, and the complaint has the address in it.

**Answer:** `203.0.113.99`

### 15. Write the report for Paige

Paige has to explain this to people who have never seen a terminal. So write down what is proven, in simple words, with times and addresses.

- The manifests were open since 22:07.
- Next time: no open panels, smaller rights.
