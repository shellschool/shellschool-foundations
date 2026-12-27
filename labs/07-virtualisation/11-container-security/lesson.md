# Audit the containers

## What you'll learn
- Where the wall around a container is thin
- How to find containers that can take over the host
- How to scan images for known holes and forgotten secrets
- How to start a container with as few rights as possible

You test your own server here, with written permission. Never do this on a system that belongs to somebody else.

## A thin wall
A container is a normal process with a limited view. All containers share the **kernel** of the host. If somebody breaks into the program in a container, they are in a small room. The question of this lab is: how strong are its walls, and did somebody leave the door open? Leaving a container and reaching the host is called a **container escape**.

Most escapes in real life need no clever attack. They use a door that an administrator has opened.

| Dangerous option | What it gives away |
|---|---|
| `--privileged` | All rights of root, all devices, no filters. Hardly a container any more |
| `-v /:/host` | The whole disk of the host |
| `-v /var/run/docker.sock:...` | Docker itself: it can start any container, also a privileged one |
| `--pid host`, `--network host` | The processes, or the network, of the host |
| `--cap-add SYS_ADMIN` | A right that is almost as good as root |

`docker inspect` tells you all of this. With a **format**, you can ask many containers at once:

```
docker inspect -f '{{.Name}} {{.Config.User}}' $(docker ps -q)
docker inspect -f '{{.Name}} {{.HostConfig.Privileged}}' $(docker ps -q)
docker inspect -f '{{.Name}} {{range .Mounts}}{{.Source}} {{end}}' $(docker ps -q)
```

`$(docker ps -q)` puts in the ids of all running containers.

> Members of the group `docker` can give all these orders. So this group is as powerful as root. Put only administrators in it.

## Root and capabilities
Many images run their program as root. An empty `User` in `docker inspect` means root. It is the **same** root as on the host, uid 0, only with fewer rights. If it gets out, or finds a mounted folder, it is root there.

Linux divides the power of root into about 40 **capabilities**. Docker gives a container only 14 of them:

| Capability | Allows |
|---|---|
| `CHOWN` | Give files to somebody else |
| `NET_BIND_SERVICE` | Ports below 1024 |
| `NET_RAW` | Raw packets, for `ping`, but also for tricks in the network |
| `SETUID`, `SETGID` | Become another user |
| `SYS_ADMIN` (not given) | Mount disks, and much more |

A process shows its set in `/proc/PID/status` as a number, in the line `CapEff` (effective). `capsh` translates it:

```
docker exec site grep CapEff /proc/1/status
capsh --decode=00000000a80425fb
```

A normal user has none: `CapEff: 0000000000000000`.

## Holes and secrets in images
An image is a frozen copy of many packages. The world finds new holes in them, and the image never changes. A **scanner** compares the packages with a database of known holes. Each hole has a number, such as CVE-2022-37434, and a severity. Common free scanners are Trivy and Grype. In this lab, you use an invented one, `hullscan`, which works in the same way with a small sample database.

| Command | Looks for |
|---|---|
| `hullscan image nginx:1.16` | Known holes, with the version that repairs them |
| `hullscan image --severity CRITICAL,HIGH ...` | Only the worst |
| `hullscan secrets gate:1` | Passwords and tokens in the layers |
| `hullscan file Dockerfile` | Bad habits in a Dockerfile |

The repair is nearly always the same: take a newer image, and build again. Do not repair packages in a running container, because the next one is made from the old image.

A secret in `ENV`, or in a file that was copied, stays in its **layer**, even when a later step deletes it. `docker history --no-trunc IMAGE` shows it to everybody. So give secrets at the start, not in the build: with `-e`, with `--env-file`, or better, as a file or from a secret store. And if one has been out: **make it invalid first**, then clean up.

## As few rights as possible
This is the principle of **least privilege**: a program gets what it needs for its work, and nothing more.

| Option | Effect |
|---|---|
| `USER app` in the Dockerfile, or `--user 10001` | Not root |
| `--cap-drop ALL` | No capabilities. Give back single ones with `--cap-add` |
| `--read-only` | Nobody can change the program or leave files. Add `--tmpfs /tmp` if it needs a place to write |
| `--security-opt no-new-privileges` | Programs with setuid cannot raise their rights |
| `--memory 128m`, `--cpus 1` | One container cannot eat the whole server |
| `--pids-limit 100` | Stops a flood of processes, a **fork bomb** |
| `-p 127.0.0.1:8080:8080` | Only for the host |
| `-v /srv/share:/data:ro` | One folder, only to read |

```
docker run -d --name api -p 127.0.0.1:8080:8080 \
  --cap-drop ALL --read-only --security-opt no-new-privileges \
  --memory 128m --pids-limit 100 registry.harbourline.lab/berth-api:1.5
```

Always test afterwards. If a program does not start, `docker logs` says what it misses. nginx, for example, wants to write to `/var/cache/nginx`.

Docker also uses **seccomp** by default, a filter that blocks dangerous calls to the kernel. Leave it on. `--privileged` switches it off.

## How a defender notices
- New containers with `--privileged` or with the docker socket. A monthly `docker inspect` is a start
- A shell, `wget` or `apk` in a container that should run only one program
- Containers with images that nobody at the company knows
- The free script **Docker Bench for Security** checks a host against the CIS Benchmark, a list of good settings

## Walkthrough
1. `docker inspect -f '{{.Name}} {{.Config.User}}' $(docker ps -q)`: api
2. `docker exec site grep CapEff /proc/1/status`, `capsh --decode=...`: 14
3. `docker inspect -f '{{.Name}} {{.HostConfig.Privileged}}' $(docker ps -q)`: agent
4. `docker inspect -f '{{.Name}} {{range .Mounts}}{{.Source}} {{end}}' $(docker ps -q)`: panel
5. `docker exec backup cat /host/etc/shadow`
6. `docker rm -f agent panel`
7. `docker rm -f backup`, `docker run -d --name backup -v /srv/share:/data:ro alpine:3.20 sleep 999999`
8. `hullscan image --severity CRITICAL nginx:1.16`: 3
9. `docker rm -f site`, `docker run -d --name site -p 8090:80 nginx:1.27-alpine`
10. `docker history --no-trunc gate:1`: the token
11. Repair `~/gate/Dockerfile`, `docker build -t gate:2 ~/gate`
12. `docker rm -f api`, and the long command from above
13. `curl localhost:8080`, `docker exec api touch /tmp/x`

## Further reading
- [NIST SP 800-190, Application Container Security Guide](https://csrc.nist.gov/pubs/sp/800/190/final)
- [Docker security](https://docs.docker.com/engine/security/)
- [OWASP Docker Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html)
