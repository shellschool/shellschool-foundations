# Audit the containers

Five containers run on files01, and nobody has checked them. Find the ones that give away the whole computer, and replace them with safe ones.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/07-virtualisation/11-container-security) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Look around

### 1. Five containers are running. Only one of them runs its program as a normal user, not as root. Which one?

If somebody breaks into a program, they get the rights of its user. As root in the container, they have more tools, and if they get out, they are root on the server. So this is the first question of every audit.

- `docker inspect` shows the user in `Config`, `User`. Empty means root.
- Ask all at once: `docker inspect -f '{{.Name}} {{.Config.User}}' $(docker ps -q)`

**Answer:** `api`

### 2. Root in a container is not quite root. Read `CapEff` in `/proc/1/status` of `site`, and decode it. How many capabilities does the program have?

Linux cuts the power of root into pieces, the capabilities. Docker gives a container only some of them. The kernel shows them as a number, and each bit is one right.

- `docker exec site grep CapEff /proc/1/status` shows the number.
- `capsh --decode=` and the number gives you the names. Count them.

**Answer:** `14`

### 3. One container was started with `--privileged`, and has all of them. Which one?

`--privileged` switches nearly every protection off. People use it when something does not work, and then forget it.

- It is a field in `docker inspect`, under `HostConfig`.
- `docker inspect -f '{{.Name}} {{.HostConfig.Privileged}}' $(docker ps -q)`

**Answer:** `agent`

### 4. Another one can give orders to docker itself, because `/var/run/docker.sock` is mounted in it. Which one?

The program `docker` talks to the engine through a file, the socket. Who can write to it can start any container, with any option. So a container with this socket is in fact root on files01.

- You look for a mount this time.
- `docker inspect -f '{{.Name}} {{range .Mounts}}{{.Source}} {{end}}' $(docker ps -q)`

**Answer:** `panel`

### 5. And `backup` has the whole disk of files01. Prove it: from inside `backup`, read the password file `/etc/shadow` of files01

Auditors believe what they can see. `/etc/shadow` holds the hashes of all passwords, and only root of files01 may read it. In `backup`, the disk of files01 is mounted under `/host`. No attack is needed.

```
docker exec backup cat /host/etc/shadow
```

## Close the doors

### 6. Nobody needs `agent` and `panel`. Remove both

The best protection for a door that nobody needs is a wall. Lily confirms: both were for a test last year.

```
docker rm -f agent panel
```

### 7. `backup` needs only `/srv/share`, and only to read it. Replace it by a container that has this folder as `/data`, read-only, and nothing else

The job of `backup` is to read one folder. So it gets one folder, and only for reading. If somebody breaks in now, they find a list of shipments, and cannot change it.

```
docker rm -f backup
docker run -d --name backup -v /srv/share:/data:ro alpine:3.20 sleep 999999
```

## Look into the images

### 8. `site` uses an image from 2019. Scan it with `hullscan image`. How many holes are CRITICAL?

The container is the same as in 2019, and so are its packages. Since then, people have found many holes in them, and published how they work. A scanner makes the list for you.

- `hullscan image` and the name of the image, `nginx:1.16`.
- The line Total counts them by severity. Or use `--severity CRITICAL`.

**Answer:** `3`

### 9. Replace `site` by the same service with `nginx:1.27-alpine`, on the same port

You do not repair packages in a container. You take a newer image. The options stay as they were.

```
docker rm -f site
docker run -d --name site -p 8090:80 nginx:1.27-alpine
```

### 10. The image `gate:1` was made here. Everybody who can pull it can read a token. Find it

Martin put the token of the gate into the Dockerfile. So it became part of the image, and travels with every copy. In real life, you would now make this token invalid, before anything else.

- `hullscan secrets gate:1` says in which step it is. It hides the value.
- `docker history --no-trunc gate:1` shows all steps in full.

**Answer:** `hbl_7f3a91c2d8e04b56`

### 11. `hullscan file ~/gate/Dockerfile` lists the bad habits. Repair the file, until only LOW is left, and build `gate:2`

A better recipe: a fixed version of Python, no secret, no open rights, and a normal user. The program reads its token from the environment, so it can come at the start, with `-e` or `--env-file`.

```
printf 'FROM python:3.12-slim\nWORKDIR /app\nCOPY gate.py requirements.txt ./\nRUN pip install --no-cache-dir -r requirements.txt\nEXPOSE 8000\nUSER nobody\nCMD ["python", "gate.py"]\n' > ~/gate/Dockerfile
hullscan file ~/gate/Dockerfile
docker build -t gate:2 ~/gate
```

## Lock it down

### 12. Now start `api` again, with as few rights as possible: no capabilities, a read-only file system, `no-new-privileges`, at most 128 MB of memory, and at most 100 processes

The API answers questions and stores nothing on its disk. So it needs no special rights at all. If somebody finds a hole in it one day, there is not much to do in there.

```
docker rm -f api
docker run -d --name api -p 127.0.0.1:8080:8080 --cap-drop ALL --read-only --security-opt no-new-privileges --memory 128m --pids-limit 100 registry.harbourline.lab/berth-api:1.5
```

### 13. Test it. The API must still answer, and `touch /tmp/x` in the container must fail

Security that breaks the service will be switched off by the next person. So test both: what must work, and what must not.

```
curl localhost:8080
docker exec api touch /tmp/x
```
