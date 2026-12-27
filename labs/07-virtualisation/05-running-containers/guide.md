# Start a service
## start > Start a service
A service should run in the background, have a name that you remember, and be reachable. Three options do that. The image comes from the company's own **registry**, a store for images, so its name begins with an address.
? You need `-d`, `--name` and `-p`, and all of them stand before the image.
? `-p` takes two numbers: the port of files01, a colon, the port of the container.
? `docker run -d --name berths -p 8080:8080 registry.harbourline.lab/berth-api:1.4`
! docker run -d --name berths -p 8080:8080 registry.harbourline.lab/berth-api:1.4
~ if box(berths) && !boxLike(berths, HostConfig.PortBindings, /8080/): It runs, but nobody can reach it, because no port is published. Remove it with `docker rm -f berths`, and start it with `-p 8080:8080`.
~ if box(berths) && !running(berths): There is a container called berths, but it is not running. `docker logs berths` says why. Remove it before you try again.
~ cmd /docker run .*berth-api:1\.4 +-/: Options have to stand before the image. After the image, they go to the program.
## ask > Start a service
The published port makes the container look like a service of files01. Test it the way a client would.
? Type the command from the task.
? The answer is JSON. Each ship has a number for its berth.
? At berth 2 lies **Nordlys**.
~ ans aurora: Aurora lies at berth 4.
## logs > Look at it
You do not see what a background container writes, but docker keeps it. The logs are always the first place to look, even when all seems well.
? The command is `docker logs` with the name.
? Look for the line with WARN.
? The variable **DB_HOST** is not set, so there is no database. When the container is gone, new entries are gone, too.
## who > Look at it
`docker exec` runs one more command inside a running container. A good image does not run its program as root. If somebody breaks in, they are only a small user.
? `docker exec`, the name, the command.
? `docker exec berths id`
? The user is app, with the number **10001**.
~ ans 0: 0 would be root. Did you ask inside the container?
~ ans 1000: That is you on files01. Ask inside: `docker exec berths id`
## env > Replace, do not repair
The variable GREETING changes the text on the start page. A variable cannot be changed in a container that exists. So you do what people do with containers: throw it away, and make a new one.
? First remove the old one, or its name and its port are still taken.
? The option is `-e`. The value has a space in it, so put quotes around it.
? `docker rm -f berths`, then `docker run -d --name berths -p 8080:8080 -e GREETING="Harbour West" registry.harbourline.lab/berth-api:1.4`
! docker rm -f berths
! docker run -d --name berths -p 8080:8080 -e GREETING="Harbour West" registry.harbourline.lab/berth-api:1.4
~ if running(berths) && boxLike(berths, Config.Env, /GREETING=Harbour"/): Only the first word arrived. The shell cut at the space, so use quotes: `-e GREETING="Harbour West"`.
~ if nobox(berths): The old one is gone. Now start the new one, with name, port and variable.
~ cmd /docker run .*--name berths/: If the name is still taken, remove the old container first: `docker rm -f berths`.
# Why did they stop?
## missing > Exit codes
Containers that have ended stay in the list with their exit code. You do not have to guess, because some codes always mean the same.
? `docker ps -a`, column STATUS.
? The code for "not found" is 127.
? **nightly** has Exited (127). `docker logs nightly` says: backup-tool: not found.
~ ans import: import has code 1. Its program started, and then reported an error.
~ ans report: report has code 0. It finished without a problem.
~ ans berths-new: That one is not stopped. It restarts all the time, and gets its own task.
## why > Exit codes
Code 1 comes from the program itself. It means only that something went wrong. The reason is in the logs, which stay until the container is removed.
? Read the logs of `import`.
? `docker logs import`
? It could not open **/data/manifest.csv**. Nobody gave the container that file. Lab 8 shows how to do it.
## loop > Restart policies and limits
berths-new has the policy `always`. Its program crashes, docker starts it again, it crashes again. Each start costs time, and nothing gets better. Read the logs, then put an end to it.
? Look at the status in `docker ps`, then at the logs.
? It needs a file that is not in the image, so version 1.6 is broken. Remove the container. It may be running at this moment, so you need force.
? `docker logs berths-new`, then `docker rm -f berths-new`
! docker logs berths-new
! docker rm -f berths-new
~ if logs == berths-new && box(berths-new): You have read it: limits.json is missing. Now remove the container with force: `docker rm -f berths-new`.
~ if nobox(berths-new): It is gone. Next time, read the logs first: they are deleted together with the container.
# Make it solid
## policy > Restart policies and limits
Now berths. If the program crashes in the night, or files01 restarts, it should come back by itself. But if you stop it on purpose, it should stay down. The policy is one of the few settings that you can change in place.
? The command is `docker update`.
? The policy with this meaning is called `unless-stopped`.
? `docker update --restart unless-stopped berths`
! docker update --restart unless-stopped berths
~ if boxis(berths, HostConfig.RestartPolicy.Name, always): With `always`, it comes back after a reboot even if you had stopped it. The task asks for the other one.
## memory > Restart policies and limits
One hungry container can take the memory of all others. So every container should have a limit. berths needs about 15 MB, so 128 is plenty.
? It is the same command as before, with another option.
? `--memory 128m`. The error message then asks for a second option, `--memory-swap`.
? `docker update --memory 128m --memory-swap 128m berths`. `docker stats --no-stream` shows the limit.
! docker update --memory 128m --memory-swap 128m berths
~ cmd /docker update (?!.*swap).*(-m|--memory)/: Read the error. The swap limit has to be set at the same time: add `--memory-swap 128m`.
## stubborn > Exit codes
`docker stop` asks politely with SIGTERM and waits 10 seconds. `sleep` as the first process does not listen, so docker has to use force. A good program closes its files when it is asked, and ends in a moment.
? Start it, stop it, and look at `docker ps -a`.
? The code is 128 plus the number of the signal that ended it.
? SIGKILL has the number 9, so it is **137**.
~ ans 143: That would be SIGTERM, 128 + 15. But sleep did not react to that one.
~ ans 0: It did not finish by itself. Look again with `docker ps -a`.
# Tools and rubbish
## tool > Clean up
Containers are also good for tools that you need only once. The image brings Python along, the container prints the version, and removes itself.
? The option that removes the container at the end is `--rm`.
? After the image comes the command: `python --version`.
? `docker run --rm python:3.12-slim python --version`
! docker run --rm python:3.12-slim python --version
~ cmd /docker run python/: That works, but it leaves a stopped container behind. Add `--rm`.
## clean > Clean up
Stopped containers take space and hide the ones that matter. You could remove them one by one, or all at once. `prune` never touches running containers.
? The command begins with `docker container`.
? `docker container prune`, and confirm with y.
? `docker container prune`. `docker rm nightly import report sleeper` does the same by name.
! docker container prune
~ if !running(berths): berths has to stay, and to run. Start it again: `docker start berths`.
