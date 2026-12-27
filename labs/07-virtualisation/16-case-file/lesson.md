# Case file: the open door

## What you'll learn
- How to work through a case that crosses containers, virtual machines and a cloud
- How to save evidence before you clean up
- How one mistake opens the next door, and how to break the chain
- How to write down what happened

This is the last lab of the module. It has no new tool. You need what you have learned in labs 1 to 15, and a clear order. You work with written permission, on systems of Harbourline.

## The plan
| Step | Question | Tools |
|---|---|---|
| 1. Look | What is there that should not be there? | `docker ps`, compose file |
| 2. Save | What will be lost when I clean up? | `docker logs`, `docker inspect`, `>` |
| 3. Contain | How do I stop it now? | `docker rm -f`, key to Inactive |
| 4. Follow | Where else have they been? | Audit log |
| 5. Close | Which doors have they opened? | Buckets, security groups, policies |
| 6. Repair | What let them in? | Compose file |
| 7. Report | What happened, in simple words? | Incident Report |

Do not be too fast with step 3. And do not be too slow with it either: while the key works, somebody can use it.

## Where to look
A compose file is a plan. Compare it with what is running:

```
cat ~/board/compose.yaml
docker ps
docker inspect -f '{{range .Mounts}}{{.Source}} {{.Destination}}{{end}}' NAME
docker logs NAME
```

What starts a container by itself, over the network? Anything that can talk to the **docker socket**, `/var/run/docker.sock`. A web page that has it is a remote control for the whole server.

If the whole disk of the host is mounted in `/host`, then `/host/home/ops/...` in the container is `/home/ops/...` on the host.

## Evidence first
The logs and settings of a container disappear together with it. Save them first:

| Command | Keeps |
|---|---|
| `docker logs NAME > file.log 2>&1` | What it printed. `2>&1` adds the errors |
| `docker inspect NAME > file.json` | How it was started: options, mounts, times, addresses |
| `docker export NAME > file.tar` | All its files |
| `sha256sum FILE` | A fingerprint, to show later that nothing was changed |

Write a small diary: time, command, what you saw. In a real case, others will ask, perhaps a year later.

## The key and its trace
A stolen key works from anywhere. So the order is: **switch it off**, then look at what it did, then close what it has opened.

```
skerry audit lookup-events --lookup-attributes AttributeKey=Username,AttributeValue=sync
skerry audit lookup-events --lookup-attributes AttributeKey=SourceIPAddress,AttributeValue=198.51.100.201
```

Read the events like a story, from the oldest to the newest. Each change needs an answer from you: which bucket, which rule, which user? Failed attempts tell you what stopped them.

## The first door
Ask "why" until you come to something that you can change:

1. The manifests were public. Why? Somebody changed the bucket with the key of `sync`
2. Why did they have the key? A container read it from the disk of files01
3. Why could it? The whole disk was mounted in it
4. Who started it? The next task will tell you
5. Why was that possible?

If you repair only number 1, you will be back next week.

`docker compose up -d --remove-orphans` makes the project look exactly like the file. Containers that are not in the file any more are removed.

## A safe place to look
A strange program belongs into an isolated virtual machine:

- No network, or an internal network without other machines
- No shared folders, no shared clipboard
- A **snapshot** before you start, to go back to afterwards

Programs hide their addresses, for example in **base64**, a way to write any data with letters. That is not encryption. The program has to unpack it itself, before it can use it. So you can read it, or let it run where nobody answers.

## The report
A good report has one page, and answers six questions: how did they get in, from where, what did they reach, since when, what have we done, what do we change? Write only what you can prove. Write times with the time zone, and addresses exactly. Say clearly what you do not know.

## Walkthrough
1. `docker ps`, `cat ~/board/compose.yaml`: sys-cache
2. `docker inspect sys-cache`: `/`
3. `docker logs sys-cache`: /home/ops/.skerry/credentials
4. Save logs and description in `~/evidence/`
5. `docker rm -f sys-cache`
6. The key of `sync` to Inactive
7. Audit log: CreateUser was refused
8. `harbourline-manifests`: block public access, delete the policy
9. `web-sg`: remove 22 for 198.51.100.201/32
10. `sync-manifests`: only storage:PutObject into one bucket
11. `docker logs board-panel-1`: the panel
12. Take it out of the file, `docker compose up -d --remove-orphans`
13. `slipway controlvm labbox nic1 null`, `slipway snapshot labbox take clean`
14. `bash ~/sample/tide-fix.sh` in labbox: 203.0.113.99
15. Incident Report

## Further reading
- [RFC 3227, Evidence Collection and Archiving](https://www.rfc-editor.org/rfc/rfc3227)
- [Protect the Docker daemon socket](https://docs.docker.com/engine/security/protect-access/)
- [NIST SP 800-86, Forensic Techniques in Incident Response](https://csrc.nist.gov/pubs/sp/800/86/final)
