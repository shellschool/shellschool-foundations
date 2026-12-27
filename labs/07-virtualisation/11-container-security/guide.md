# Look around
## users > Root and capabilities
If somebody breaks into a program, they get the rights of its user. As root in the container, they have more tools, and if they get out, they are root on the server. So this is the first question of every audit.
? `docker inspect` shows the user in `Config`, `User`. Empty means root.
? Ask all at once: `docker inspect -f '{{.Name}} {{.Config.User}}' $(docker ps -q)`
? Only **api** has a name there: app.
~ ans site: nginx starts as root, and only its workers change to another user. The field `User` is empty.
~ ans app: That is the name of the user. Which container has it?
## caps > Root and capabilities
Linux cuts the power of root into pieces, the capabilities. Docker gives a container only some of them. The kernel shows them as a number, and each bit is one right.
? `docker exec site grep CapEff /proc/1/status` shows the number.
? `capsh --decode=` and the number gives you the names. Count them.
? `capsh --decode=00000000a80425fb` lists **14** names, from cap_chown to cap_setfcap.
~ ans 41: That is the full set, of a privileged container. Read the one of `site`.
~ cmd /capsh .*(1ffffffffff|3ffffffffff)/: This is the full set. Which container did you ask? The task is about `site`.
## priv > A thin wall
`--privileged` switches nearly every protection off. People use it when something does not work, and then forget it.
? It is a field in `docker inspect`, under `HostConfig`.
? `docker inspect -f '{{.Name}} {{.HostConfig.Privileged}}' $(docker ps -q)`
? The line with true is **agent**.
~ ans backup: That one is dangerous for another reason. Look for `Privileged`.
## sock > A thin wall
The program `docker` talks to the engine through a file, the socket. Who can write to it can start any container, with any option. So a container with this socket is in fact root on files01.
? You look for a mount this time.
? `docker inspect -f '{{.Name}} {{range .Mounts}}{{.Source}} {{end}}' $(docker ps -q)`
? The container **panel** has `/var/run/docker.sock`.
~ ans agent: That one is privileged, but has no mounts. Look at the sources of the mounts.
~ ans backup: It has `/`, the whole disk. The socket is mounted in another one.
## disk > A thin wall
Auditors believe what they can see. `/etc/shadow` holds the hashes of all passwords, and only root of files01 may read it. In `backup`, the disk of files01 is mounted under `/host`. No attack is needed.
? You run `cat` in the container with `docker exec`.
? The disk is in `/host`, so the file is `/host/etc/shadow`.
? `docker exec backup cat /host/etc/shadow`
! docker exec backup cat /host/etc/shadow
~ cmd /exec backup cat \/etc\/shadow/: That is the file of the container itself. The one of files01 is under `/host`.
# Close the doors
## remove > A thin wall
The best protection for a door that nobody needs is a wall. Lens confirms: both were for a test last year.
? A running container has to be stopped first, or removed with force.
? `docker rm -f` takes several names.
? `docker rm -f agent panel`
! docker rm -f agent panel
~ if nobox(agent) && box(panel): `agent` is gone. Now `panel`.
~ cmd /docker stop/: Stopped containers can be started again. Remove them with `docker rm`.
## backup > As few rights as possible
The job of `backup` is to read one folder. So it gets one folder, and only for reading. If somebody breaks in now, they find a list of shipments, and cannot change it.
? Mounts are fixed, so you need a new container.
? `-v /srv/share:/data:ro`. The last part means read-only.
? `docker rm -f backup`, `docker run -d --name backup -v /srv/share:/data:ro alpine:3.20 sleep 999999`
! docker rm -f backup
! docker run -d --name backup -v /srv/share:/data:ro alpine:3.20 sleep 999999
~ if running(backup) && boxLike(backup, Mounts, /srv.share/) && boxLike(backup, Mounts, /"RW":true/): The folder is right, but the container may write to it. Add `:ro` at the end.
~ if box(backup) && !running(backup): It has stopped. alpine without a command ends at once. Add `sleep 999999` at the end.
# Look into the images
## scan > Holes and secrets in images
The container is the same as in 2019, and so are its packages. Since then, people have found many holes in them, and published how they work. A scanner makes the list for you.
? `hullscan image` and the name of the image, `nginx:1.16`.
? The line Total counts them by severity. Or use `--severity CRITICAL`.
? `hullscan image nginx:1.16` counts CRITICAL: **3**.
~ ans 8: That is the number of all in the list. How many are CRITICAL?
~ ans 5: These are the ones with HIGH.
## update > Holes and secrets in images
You do not repair packages in a container. You take a newer image. The options stay as they were.
? Look at the port in `docker ps`, before you remove the old one.
? `-p 8090:80`, and the image `nginx:1.27-alpine`.
? `docker rm -f site`, `docker run -d --name site -p 8090:80 nginx:1.27-alpine`
! docker rm -f site
! docker run -d --name site -p 8090:80 nginx:1.27-alpine
~ if running(site) && !boxLike(site, HostConfig.PortBindings, /8090/): The visitors use port 8090. Publish it: `-p 8090:80`.
## secret > Holes and secrets in images
Marble put the token of the gate into the Dockerfile. So it became part of the image, and travels with every copy. In real life, you would now make this token invalid, before anything else.
? `hullscan secrets gate:1` says in which step it is. It hides the value.
? `docker history --no-trunc gate:1` shows all steps in full.
? The token is **hbl_7f3a91c2d8e04b56**, in the line with ENV.
~ ans hbl_************: The scanner hides the value, so that it does not land in logs. Look at the step itself with `docker history --no-trunc`.
## gate > Holes and secrets in images
A better recipe: a fixed version of Python, no secret, no open rights, and a normal user. The program reads its token from the environment, so it can come at the start, with `-e` or `--env-file`.
? `hullscan file ~/gate/Dockerfile` names the lines. Change them with the editor or with `nano`.
? Line 1: `FROM python:3.12-slim`. Delete the lines with `ENV` and `chmod`. Add `USER nobody` before `CMD`.
? The answer below writes the whole file. After that: `docker build -t gate:2 ~/gate`
! printf 'FROM python:3.12-slim\nWORKDIR /app\nCOPY gate.py requirements.txt ./\nRUN pip install --no-cache-dir -r requirements.txt\nEXPOSE 8000\nUSER nobody\nCMD ["python", "gate.py"]\n' > ~/gate/Dockerfile
! hullscan file ~/gate/Dockerfile
! docker build -t gate:2 ~/gate
~ if has(/home/learner/gate/Dockerfile, /hbl_/): The token is still in the file. Delete the line with `ENV API_TOKEN`.
~ if has(/home/learner/gate/Dockerfile, /777/): `chmod 777` lets everybody change the program. The line is not needed.
~ if has(/home/learner/gate/Dockerfile, /:latest/): `python:latest` can be another image tomorrow. Name a version, for example `python:3.12-slim`.
~ if image(gate:2) && !imgLike(gate:2, Config.User, /\w/): `gate:2` runs as root. Add `USER nobody` before `CMD`, and build again.
~ if !has(/home/learner/gate/Dockerfile, /hbl_|777|:latest/) && !image(gate:2): The file looks better. Now build it: `docker build -t gate:2 ~/gate`.
# Lock it down
## harden > As few rights as possible
The API answers questions and stores nothing on its disk. So it needs no special rights at all. If somebody finds a hole in it one day, there is not much to do in there.
? Every wish in the task is one option. The table in the lesson has them all.
? `--cap-drop ALL`, `--read-only`, `--security-opt no-new-privileges`, `--memory 128m`, `--pids-limit 100`, `-p 127.0.0.1:8080:8080`. All of them stand before the name of the image.
? `docker rm -f api`, and then the long command in the answer below.
! docker rm -f api
! docker run -d --name api -p 127.0.0.1:8080:8080 --cap-drop ALL --read-only --security-opt no-new-privileges --memory 128m --pids-limit 100 registry.harbourline.lab/berth-api:1.5
~ if running(api) && boxis(api, HostConfig.ReadonlyRootfs, true) && !boxLike(api, HostConfig.CapDrop, /ALL/i): Read-only is set. The capabilities are still there: `--cap-drop ALL`.
~ if running(api) && boxLike(api, HostConfig.CapDrop, /ALL/i) && !boxis(api, HostConfig.ReadonlyRootfs, true): No capabilities any more. The file system can still be changed: `--read-only`.
~ if running(api) && boxLike(api, HostConfig.CapDrop, /ALL/i) && boxis(api, HostConfig.ReadonlyRootfs, true) && !boxLike(api, HostConfig.SecurityOpt, /no-new/): Nearly. `--security-opt no-new-privileges` is missing.
~ if running(api) && boxLike(api, HostConfig.SecurityOpt, /no-new/) && !boxis(api, HostConfig.PidsLimit, 100): The limit for processes is missing: `--pids-limit 100`.
~ if running(api) && boxLike(api, HostConfig.SecurityOpt, /no-new/) && !boxis(api, HostConfig.Memory, 134217728): The limit for memory is missing: `--memory 128m`.
~ if running(api) && boxLike(api, HostConfig.SecurityOpt, /no-new/) && !boxLike(api, HostConfig.PortBindings, /127\.0\.0\.1/): The port has to be reachable from files01 only: `-p 127.0.0.1:8080:8080`.
## test > As few rights as possible
Security that breaks the service will be switched off by the next person. So test both: what must work, and what must not.
? Ask the API with `curl localhost:8080`.
? Then try to make a file in the container with `docker exec`.
? `curl localhost:8080`, `docker exec api touch /tmp/x`. It must say: Read-only file system.
! curl localhost:8080
! docker exec api touch /tmp/x
~ if web ~ /^200 api/: The API answers. Now the other half: `docker exec api touch /tmp/x`.
