# The first containers
## hello > First commands
`docker run` does three things: it fetches the image if it is not here yet, makes a container from it, and starts the program inside. The small program of this image only prints a text about these steps.
? Type the command from the task, and read what it prints.
? The first lines say that the image is not here, and is pulled.
? `docker run hello-world`
! docker run hello-world
~ prog docker
## over > First commands
A container lives as long as its program. This program wrote its text and ended, so the container has ended, too. It is not gone. Every program leaves a number behind when it ends, and 0 means success.
? `docker ps` shows only what is running. There is an option for all.
? `docker ps -a`, and then the column STATUS.
? It says Exited (**0**).
~ ans 1: 1 would mean that something went wrong. Look at the line of hello-world.
## system > The idea
An image brings its own files. So a container can look like another Linux system than the host. files01 runs Ubuntu. What does this one say?
? A command at the end of `docker run` runs inside the container.
? `docker run --rm alpine:3.20 cat /etc/os-release`
? The line VERSION_ID says **3.20.3**. It is Alpine Linux.
~ ans 24.04: That is files01 itself. Run the command in the container.
~ ans 3.20: Nearly. Copy the whole number from the line VERSION_ID.
## kernel > The idea
Now the most important difference to a virtual machine. The files are from Alpine, but which kernel is running? Compare inside and outside.
? `uname -r` prints the version of the kernel. Run it twice, once in the container and once on files01.
? `docker run --rm alpine:3.20 uname -r`
? Both print **6.8.0-49-generic**. There is only one kernel, the one of the host.
# Inside and outside
## enter > Blinkers: namespaces
Now go inside. With `-it` you get a shell in the container. Look at the prompt: you are root in another world. `ps` shows only what this world contains.
? You need `-it`, `--name`, the image, and the program `sh`.
? `docker run -it --name box alpine:3.20 sh`. Then type `ps`.
? `docker run -it --name box alpine:3.20 sh`, then `ps`. Your shell has the number 1. `exit` ends it, and the container with it.
! docker run -it --name box alpine:3.20 sh
! ps
! exit
~ if in-box == box && !ps-in-box: You are inside. Now type `ps`.
~ cmd /docker run (?!.*-it).*alpine/: Without `-it`, the shell has no keyboard and ends at once.
~ cmd /docker run -it alpine/: Good, but give the container the name `box`: `--name box` before the image.
~ if box(box) && !ps-in-box: The container `box` is there, but you have not looked at its processes. Start it again with `docker start -ai box`, and type `ps`.
## outside > Blinkers: namespaces
From the outside, there is no mystery. The processes of `web` are normal processes of files01, with normal numbers. Whoever is root on the host sees them all.
? docker has a command that sounds like the task manager of Linux.
? `docker top` and the name of the container. Or search in the list of all processes.
? `docker top web`. Compare it with `docker exec web ps`, where nginx has the number 1.
! docker top web
## count > Blinkers: namespaces
`lsns` lists the namespaces of the system. The host has one of each kind, and every running container gets new ones. A stopped container has none, because it is not running.
? `sudo lsns -t pid`. Your password is shellschool.
? Count the lines below the heading.
? There are **2**: one for files01, and one for web.
~ ans 1: Did you use `sudo`? Without it you see only your own.
~ ans 3: Is one more container still running? `docker ps` shows it. Stop it, and count again.
## uts > Blinkers: namespaces
You do not need docker for this. `unshare` starts a program in a new namespace. The one for the host name is called uts. In the new shell you may call the computer what you like, and nobody outside notices.
? Three steps: start the shell, change the name, leave.
? In the new shell: `hostname box7`, then `hostname` to check, then `exit`.
? `sudo unshare --uts bash`, `hostname box7`, `exit`. After that, `hostname` says files01 again.
! sudo unshare --uts bash
! hostname box7
! exit
~ if hostname-host: You changed the name of files01 itself, outside of a namespace. Put it back with `sudo hostname files01`, and begin with `sudo unshare --uts bash`.
~ if hostname-ns == box7: The name is changed inside. Now leave the shell with `exit`.
~ cmd /^unshare/: Making this namespace needs root rights: `sudo unshare --uts bash`.
## pid > Blinkers: namespaces
This is what `docker run` did with your shell: a new list of processes, where the first one has the number 1. `--fork` starts the shell as a new process, and `--mount-proc` lets `ps` read the new list.
? Copy the command from the task, then look at the processes.
? In the new shell: `ps aux`. How many are left?
? `sudo unshare --pid --fork --mount-proc bash`, `ps aux`, `exit`
! sudo unshare --pid --fork --mount-proc bash
! ps aux
! exit
~ if ps-ns: You have seen it. Now leave the shell with `exit`.
## ip > Blinkers: namespaces
The network is separate, too. `web` has its own card with its own address in a small network that docker has made on files01. Lab 9 is about these networks.
? `docker inspect web` prints everything about the container. It is long, so search in it.
? `docker inspect web | grep IPAddress`, or `docker exec web ip a`
? The address is **172.17.0.2**.
~ ans 172.17.0.1: That is files01 itself in this network, the gateway.
~ ans 10.20.4.17: That is files01 in the office. What does the container have?
# Limits and layers
## limit > Limits: control groups
Without limits, a container may use all the memory of the host. The tide model is hungry: it needs 900 MB. Give it a limit of 256 MB, and watch.
? The option for memory is `-m`, and stands before the image.
? `docker run --name tide -m 256m` and then the image.
? `docker run --name tide -m 256m registry.harbourline.lab/tide-model:3`
! docker run --name tide -m 256m registry.harbourline.lab/tide-model:3
~ if box(tide) && !boxis(tide, HostConfig.Memory, 268435456): There is a container called tide, but without the limit of 256 MB. Remove it with `docker rm -f tide`, and use `-m 256m`.
## code > Limits: control groups
It stopped in the middle, without a message. The kernel has ended it, because the group was full. The exit code tells you so, if you know how to read it: 128 plus the number of the signal.
? `docker ps -a` shows it in the column STATUS.
? The signal that nobody can ignore is SIGKILL, with the number 9.
? It is **137**: 128 + 9. `docker inspect -f '{{.State.OOMKilled}}' tide` says true.
~ ans 9: That is the number of the signal. The exit code is 128 more.
~ ans 0: 0 would be success. It never printed the word done.
## diff > Files: layers
The image is read only. What a container writes goes into its own thin layer on top. docker can show you this layer. (A real nginx container also lists some files of its own there, such as `/run/nginx.pid`.)
? Two steps: run `touch` in the container, then ask docker for the difference.
? `docker exec web touch /tmp/note.txt`, and then a command with the name diff.
? `docker exec web touch /tmp/note.txt`, `docker diff web`. A means added, C means changed.
! docker exec web touch /tmp/note.txt
! docker diff web
~ if inboxLike(web, /tmp/note.txt, /[\s\S]*/): The file is there. Now ask: `docker diff web`.
## fresh > Files: layers
Now the lesson that everybody learns once, some of them the hard way. Remove the container, and make a new one with the same name. Is your note still there?
? A running container needs `-f` to be removed.
? The new one: `docker run -d --name web nginx:1.27-alpine`. Then look: `docker exec web ls /tmp`
? `docker rm -f web`, `docker run -d --name web nginx:1.27-alpine`. The note is gone, because its layer is gone.
! docker rm -f web
! docker run -d --name web nginx:1.27-alpine
~ if restarted-box == web && !rm-box: A restart keeps the container and its layer. Remove it, and make a new one.
~ if rm-box == web && nobox(web): The old one is gone, and the note with it. Now start a new one.
