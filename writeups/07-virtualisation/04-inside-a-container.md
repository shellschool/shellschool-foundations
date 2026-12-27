# What a container really is

Start your first containers, then take the magic apart. Namespaces, control groups and layers are normal parts of Linux, and you can use them with your own hands.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/07-virtualisation/04-inside-a-container) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The first containers

### 1. Start your first container: `docker run hello-world`

`docker run` does three things: it fetches the image if it is not here yet, makes a container from it, and starts the program inside. The small program of this image only prints a text about these steps.

```
docker run hello-world
```

### 2. `docker ps` does not show it any more. Show the stopped ones, too. With which code did `hello-world` exit?

A container lives as long as its program. This program wrote its text and ended, so the container has ended, too. It is not gone. Every program leaves a number behind when it ends, and 0 means success.

- `docker ps` shows only what is running. There is an option for all.
- `docker ps -a`, and then the column STATUS.

**Answer:** `0`

### 3. Run `cat /etc/os-release` in a new `alpine:3.20` container. Which VERSION_ID does it show?

An image brings its own files. So a container can look like another Linux system than the host. files01 runs Ubuntu. What does this one say?

- A command at the end of `docker run` runs inside the container.
- `docker run --rm alpine:3.20 cat /etc/os-release`

**Answer:** `3.20.3`

### 4. Now ask the same container system for its kernel: `uname -r`. Which one is it?

Now the most important difference to a virtual machine. The files are from Alpine, but which kernel is running? Compare inside and outside.

- `uname -r` prints the version of the kernel. Run it twice, once in the container and once on files01.
- `docker run --rm alpine:3.20 uname -r`

**Answer:** `6.8.0-49-generic`

## Inside and outside

### 5. Go into a container. Start a shell in `alpine:3.20`, call the container `box`, and look at its processes with `ps`

Now go inside. With `-it` you get a shell in the container. Look at the prompt: you are root in another world. `ps` shows only what this world contains.

```
docker run -it --name box alpine:3.20 sh
ps
exit
```

### 6. The container `web` has been running for two days. Show its processes from the outside, with their numbers on files01

From the outside, there is no mystery. The processes of `web` are normal processes of files01, with normal numbers. Whoever is root on the host sees them all.

```
docker top web
```

### 7. Each container has its own list of processes. How many PID namespaces are there on files01 now?

`lsns` lists the namespaces of the system. The host has one of each kind, and every running container gets new ones. A stopped container has none, because it is not running.

- `sudo lsns -t pid`. Your password is shellschool.
- Count the lines below the heading.

**Answer:** `2`

### 8. Make a namespace yourself: start `sudo unshare --uts bash`, change the host name to `box7` in it, and leave

You do not need docker for this. `unshare` starts a program in a new namespace. The one for the host name is called uts. In the new shell you may call the computer what you like, and nobody outside notices.

```
sudo unshare --uts bash
hostname box7
exit
```

### 9. Do the same with processes: `sudo unshare --pid --fork --mount-proc bash`, then `ps aux`. Leave again

This is what `docker run` did with your shell: a new list of processes, where the first one has the number 1. `--fork` starts the shell as a new process, and `--mount-proc` lets `ps` read the new list.

```
sudo unshare --pid --fork --mount-proc bash
ps aux
exit
```

### 10. `web` also has its own network. Which IP address does it have?

The network is separate, too. `web` has its own card with its own address in a small network that docker has made on files01. Lab 9 is about these networks.

- `docker inspect web` prints everything about the container. It is long, so search in it.
- `docker inspect web | grep IPAddress`, or `docker exec web ip a`

**Answer:** `172.17.0.2`

## Limits and layers

### 11. Run `registry.harbourline.lab/tide-model:3` with at most 256 MB of memory, and call the container `tide`

Without limits, a container may use all the memory of the host. The tide model is hungry: it needs 900 MB. Give it a limit of 256 MB, and watch.

```
docker run --name tide -m 256m registry.harbourline.lab/tide-model:3
```

### 12. `tide` did not finish. Which exit code does it have?

It stopped in the middle, without a message. The kernel has ended it, because the group was full. The exit code tells you so, if you know how to read it: 128 plus the number of the signal.

- `docker ps -a` shows it in the column STATUS.
- The signal that nobody can ignore is SIGKILL, with the number 9.

**Answer:** `137`

### 13. Create the file `/tmp/note.txt` in `web`, and let docker show you what has changed in the container

The image is read only. What a container writes goes into its own thin layer on top. docker can show you this layer. (A real nginx container also lists some files of its own there, such as `/run/nginx.pid`.)

```
docker exec web touch /tmp/note.txt
docker diff web
```

### 14. Remove `web`, and start a new one with the same name from the same image. Is the note still there?

Now the lesson that everybody learns once, some of them the hard way. Remove the container, and make a new one with the same name. Is your note still there?

```
docker rm -f web
docker run -d --name web nginx:1.27-alpine
```
