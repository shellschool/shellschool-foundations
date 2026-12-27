# The life of a container

## What you'll learn
- How to run a service in the background and reach it
- How to read what a container says, and look inside
- What exit codes tell you
- How to set restart policies and limits, and how to clean up

## Start a service
```
docker run -d --name web -p 8080:80 nginx:1.27-alpine
```

| Part | Meaning |
|---|---|
| `-d` | **Detached**: in the background. docker prints the ID of the container |
| `--name web` | A name of your own. Without it, docker invents one, like `brave_turing` |
| `-p 8080:80` | **Publish** a port: port 8080 of the host leads to port 80 of the container. Outside first, inside second |
| `-e KEY=VALUE` | An **environment variable**. Most images are configured this way |
| `nginx:1.27-alpine` | The image. Everything after it would be the command for the container |

The options stand **before** the image. `docker run nginx -d` would give the `-d` to nginx.

Two containers cannot have the same name, and two cannot publish the same port of the host:

```
Error response from daemon: Conflict. The container name "/web" is already in use by container "5d1e...".
... Bind for 0.0.0.0:8080 failed: port is already allocated
```

## Look at it
| Command | Shows |
|---|---|
| `docker ps`, `docker ps -a` | Running containers, all containers |
| `docker logs web`, `docker logs -f --tail 20 web` | What it has written. `-f` keeps following, Ctrl+C ends it |
| `docker exec web id` | The output of one more command inside |
| `docker exec -it web sh` | A shell inside. Small images have `sh`, but no `bash` |
| `docker inspect web` | All settings and the state, as JSON |
| `docker stats --no-stream` | Processor and memory of all containers |
| `docker port web` | Published ports |

Programs in containers should write their log to the screen, not to a file. docker collects it.

## Replace, do not repair
Variables, ports and volumes are fixed when the container is made. To change them, you make a new one:

```
docker rm -f web
docker run -d --name web -p 8080:80 -e NAME=value nginx:1.27-alpine
```

That feels wrong at first. But when a container can be replaced at any time, updates and repairs are easy. Do not install or change things in a running container: the next one will not have them.

Only a few settings can be changed in place, with `docker update`: memory, processor time, and the restart policy.

## Exit codes
A container ends when its first process ends. The code says how.

| Code | Meaning |
|---|---|
| 0 | Finished without a problem |
| 1, 2, ... | The program reports an error. Read `docker logs` |
| 125 | docker itself could not do it, for example because of a wrong option |
| 126 | The program was found, but could not be started |
| 127 | The program was not found |
| 137 | Killed with SIGKILL (128 + 9): out of memory, or `docker stop` lost its patience |
| 143 | Ended by SIGTERM (128 + 15) |

`docker stop` first sends SIGTERM, the polite request. If the process is still there after 10 seconds, it sends SIGKILL. Process number 1 has a special right in Linux: it ignores signals that it has not prepared for. That is why a plain `sleep` or a shell script as first process always needs the full 10 seconds.

## Restart policies and limits
| `--restart` | Starts again |
|---|---|
| `no` | Never. This is the default |
| `on-failure:5` | After an error, at most 5 times |
| `always` | Always, also after a reboot |
| `unless-stopped` | Always, but not if you stopped it yourself |

A policy does not repair anything. A program that crashes at the start will crash again and again. `docker ps` then shows `Restarting (2) 5 seconds ago`. This is called a **crash loop**, and the answer is in the logs.

```
docker update --restart unless-stopped web
docker update --memory 128m --memory-swap 128m web
```

`--memory-swap` is the limit for memory and **swap** together. Swap is space on the disk that is used when the memory is full. With the same number for both, the container gets no swap.

## Clean up
| Command | Removes |
|---|---|
| `docker rm web` | One stopped container |
| `docker rm -f web` | One container, even if it runs |
| `docker container prune` | All stopped containers |
| `docker run --rm ...` | The container removes itself at the end |
| `docker system prune` | Stopped containers, unused networks, nameless images, build cache |

`--rm` is perfect for tools: `docker run --rm python:3.12-slim python --version` uses Python without installing it.

## Walkthrough
1. `docker run -d --name berths -p 8080:8080 registry.harbourline.lab/berth-api:1.4`
2. `curl localhost:8080/berths`: Nordlys
3. `docker logs berths`: DB_HOST is not set
4. `docker exec berths id`: 10001
5. `docker rm -f berths`, then the first command again with `-e GREETING="Harbour West"`
6. `docker ps -a`: nightly has Exited (127)
7. `docker logs import`: /data/manifest.csv
8. `docker logs berths-new`, `docker rm -f berths-new`
9. `docker update --restart unless-stopped berths`
10. `docker update --memory 128m --memory-swap 128m berths`
11. `docker stop sleeper`, `docker ps -a`: 137
12. `docker run --rm python:3.12-slim python --version`
13. `docker container prune`

## Further reading
- [docker run, reference](https://docs.docker.com/reference/cli/docker/container/run/)
- [Start containers automatically](https://docs.docker.com/engine/containers/start-containers-automatically/)
- [Resource constraints](https://docs.docker.com/engine/containers/resource_constraints/)
