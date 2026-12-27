# The life of a container

Run a real service in the background, read its output, look inside, and find out why others have stopped.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/07-virtualisation/05-running-containers) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Start a service

### 1. Run `registry.harbourline.lab/berth-api:1.4` in the background. Call it `berths`, and publish its port 8080 as port 8080 of files01

A service should run in the background, have a name that you remember, and be reachable. Three options do that. The image comes from the company's own **registry**, a store for images, so its name begins with an address.

```
docker run -d --name berths -p 8080:8080 registry.harbourline.lab/berth-api:1.4
```

### 2. Ask it from files01: `curl localhost:8080/berths`. Which ship lies at berth 2?

The published port makes the container look like a service of files01. Test it the way a client would.

- Type the command from the task.
- The answer is JSON. Each ship has a number for its berth.

**Answer:** `nordlys`

### 3. Read the logs of `berths`. Which variable is not set, so that it keeps everything in memory?

You do not see what a background container writes, but docker keeps it. The logs are always the first place to look, even when all seems well.

- The command is `docker logs` with the name.
- Look for the line with WARN.

**Answer:** `db_host`

### 4. Run `id` inside `berths`. Which user number does the program use?

`docker exec` runs one more command inside a running container. A good image does not run its program as root. If somebody breaks in, they are only a small user.

- `docker exec`, the name, the command.
- `docker exec berths id`

**Answer:** `10001`

### 5. The start page should greet with `Harbour West`. Replace the container by a new one with the variable `GREETING`

The variable GREETING changes the text on the start page. A variable cannot be changed in a container that exists. So you do what people do with containers: throw it away, and make a new one.

```
docker rm -f berths
docker run -d --name berths -p 8080:8080 -e GREETING="Harbour West" registry.harbourline.lab/berth-api:1.4
```

## Why did they stop?

### 6. Three stopped containers are left from yesterday. Which one did not find its program?

Containers that have ended stay in the list with their exit code. You do not have to guess, because some codes always mean the same.

- `docker ps -a`, column STATUS.
- The code for "not found" is 127.

**Answer:** `nightly`

### 7. And why did `import` fail? Which file is missing?

Code 1 comes from the program itself. It means only that something went wrong. The reason is in the logs, which stay until the container is removed.

- Read the logs of `import`.
- `docker logs import`

**Answer:** `/data/manifest.csv`

### 8. `berths-new` starts and dies again and again. Read its last words, then remove it

berths-new has the policy `always`. Its program crashes, docker starts it again, it crashes again. Each start costs time, and nothing gets better. Read the logs, then put an end to it.

```
docker logs berths-new
docker rm -f berths-new
```

## Make it solid

### 9. `berths` should come back after a crash or a reboot, unless somebody stops it on purpose. Set that without a new container

Now berths. If the program crashes in the night, or files01 restarts, it should come back by itself. But if you stop it on purpose, it should stay down. The policy is one of the few settings that you can change in place.

```
docker update --restart unless-stopped berths
```

### 10. Give `berths` a memory limit of 128 MB, also without a new container

One hungry container can take the memory of all others. So every container should have a limit. berths needs about 15 MB, so 128 is plenty.

```
docker update --memory 128m --memory-swap 128m berths
```

### 11. Start `docker run -d --name sleeper alpine:3.20 sleep 600`, then stop it. Why does it take so long? Which exit code is left?

`docker stop` asks politely with SIGTERM and waits 10 seconds. `sleep` as the first process does not listen, so docker has to use force. A good program closes its files when it is asked, and ends in a moment.

- Start it, stop it, and look at `docker ps -a`.
- The code is 128 plus the number of the signal that ended it.

**Answer:** `137`

## Tools and rubbish

### 12. Use a program without installing it: print the version of Python with the image `python:3.12-slim`, and leave no container behind

Containers are also good for tools that you need only once. The image brings Python along, the container prints the version, and removes itself.

```
docker run --rm python:3.12-slim python --version
```

### 13. Clean up: remove all stopped containers at once. `berths` stays

Stopped containers take space and hide the ones that matter. You could remove them one by one, or all at once. `prune` never touches running containers.

```
docker container prune
```
