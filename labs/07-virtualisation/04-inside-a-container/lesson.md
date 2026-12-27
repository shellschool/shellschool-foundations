# What a container really is

## What you'll learn
- How a container differs from a virtual machine
- What namespaces, control groups and layers do
- How to look at a container from inside and from outside
- Where changes go, and when they are lost

## The idea
A program needs more than itself: libraries, settings, a certain version of Python. On the next computer, one of them is different, and nothing works. A **container** packs the program together with everything it needs, and starts it in its own small world.

But there is no second computer. A container is a **normal process** of the host with blinkers on. It sees only its own files, its own network and its own list of processes.

| | Virtual machine | Container |
|---|---|---|
| Contains | Virtual hardware, a kernel, a whole system | One program and its files |
| Kernel | Its own | The one of the host, shared |
| Start | Seconds to minutes | Less than a second |
| Size | Gigabytes | Megabytes |
| Wall | Thick: the hypervisor | Thinner: rules inside one kernel |
| Runs Windows programs on Linux | Yes | No |

**Docker** is the best known tool for containers. An **image** is the packed template. A **container** is what runs from it. You can start many containers from one image.

> This module simulates Docker Engine 29 and Compose 5. The output was compared with the real programs. Older versions print some tables differently, for example `docker images`.

## First commands
| Command | Does |
|---|---|
| `docker run hello-world` | Fetches the image if needed, makes a container, starts it |
| `docker run --rm alpine:3.20 uname -r` | Runs one command in a new container, then removes it |
| `docker run -it --name box alpine:3.20 sh` | A shell in a new container. `-i` connects the keyboard, `-t` gives it a terminal |
| `docker ps`, `docker ps -a` | Running containers, all containers |
| `docker exec web ls /` | One more command in a running container |
| `docker rm -f web` | Remove it, even if it runs |

A container lives as long as its first program. When `hello-world` has written its text, the container is finished, but it is still there, with the state Exited. The number behind it is the **exit code**: 0 means that all went well.

**Alpine** is a very small Linux system, only a few megabytes, and popular for images.

## Blinkers: namespaces
A **namespace** decides what a process can **see**. Linux has one kind for each part of the system.

| Namespace | Own view of |
|---|---|
| pid | Processes. The first one in the container has the number 1 |
| net | Network cards, addresses, ports |
| mnt | Mounted files and folders |
| uts | The host name |
| ipc | Shared memory |
| user | User numbers |
| cgroup | Control groups |
| time | The clocks since the start of the computer. Docker does not use this one |

They are not a secret of Docker. Every process has them, and you find them as links in `/proc/PID/ns`.

```
sudo lsns -t pid                                   all PID namespaces
sudo unshare --uts bash                            a shell with its own host name
sudo unshare --pid --fork --mount-proc bash        a shell with its own processes
sudo nsenter -t PID -n ip a                        look into the network of a container
```

So a process in a container has two numbers: 1 inside, and for example 4110 outside. `docker top web` shows the outside view. Root on the host can see and stop everything in all containers.

## Limits: control groups
A **control group**, short cgroup, decides how much a process may **use**: memory, processor time, number of processes. Without limits, one container can take everything and slow down all others.

| Option of `docker run` | Limit |
|---|---|
| `-m 256m` | Memory |
| `--cpus 1.5` | Processor time, one and a half cores |
| `--pids-limit 100` | Number of processes |

When a program wants more memory than its group has, the kernel ends it. That is the **OOM killer** (out of memory). The exit code is then 137: 128 plus the number of the signal, 9 for SIGKILL.

```
docker inspect -f '{{.State.ExitCode}} {{.State.OOMKilled}}' tide
```

`docker inspect` prints everything about a container. With `-f` you choose one value.

## Files: layers
An image consists of **layers**, one on top of the other. Each layer contains the files that one building step has added. Layers are never changed, and containers share them. When you start a container, it gets a thin new layer on top, only for itself.

```
   writable layer of this container       your changes
   ---------------------------------
   nginx                                   read only
   Alpine Linux                            read only
```

`docker diff web` shows what is in the writable layer: `A` added, `C` changed, `D` deleted. When you remove the container, this layer is deleted. That is wanted: a container is disposable. Data that must stay belongs in a **volume**, see lab 8.

The window **Container Map** draws containers, networks and layers.

## Walkthrough
1. `docker run hello-world`
2. `docker ps -a`: Exited (0)
3. `docker run --rm alpine:3.20 cat /etc/os-release`: 3.20.3
4. `docker run --rm alpine:3.20 uname -r`: 6.8.0-49-generic, the same as on files01
5. `docker run -it --name box alpine:3.20 sh`, then `ps`, then `exit`
6. `docker top web`
7. `sudo lsns -t pid`: 2 lines, the host and web
8. `sudo unshare --uts bash`, `hostname box7`, `exit`
9. `sudo unshare --pid --fork --mount-proc bash`, `ps aux`, `exit`
10. `docker inspect web`: 172.17.0.2
11. `docker run --name tide -m 256m registry.harbourline.lab/tide-model:3`
12. `docker ps -a`: 137
13. `docker exec web touch /tmp/note.txt`, `docker diff web`
14. `docker rm -f web`, `docker run -d --name web nginx:1.27-alpine`

## Further reading
- [What is a container? Docker documentation](https://docs.docker.com/learn/content/what-is-a-container/)
- [namespaces(7), Linux manual](https://man7.org/linux/man-pages/man7/namespaces.7.html)
- [cgroups(7), Linux manual](https://man7.org/linux/man-pages/man7/cgroups.7.html)
- [NIST SP 800-190, Application Container Security Guide](https://csrc.nist.gov/pubs/sp/800/190/final)
