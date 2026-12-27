# How to lose a database
## count > A container forgets
`psql` is the client of PostgreSQL. It is inside the image, so you can use it with `docker exec`. The SQL command `select * from ships` prints the whole table.
? Copy the command from the task.
? Count the lines, or read the last one.
? There are **3** ships: Aurora, Nordlys and Fulmar.
~ ans 4: Four are in the file ships.sql. How many are in the database?
## lose > A container forgets
An update of a container is always the same: remove the old one, start a new one. It sounds harmless. Do it, and look for the ships. Do not worry, you can bring them back later.
? `docker rm -f db`, then the command from the task. Give the database a second to start.
? Ask again with `docker exec db psql -U postgres -c "select * from ships"`.
? It says: **relation "ships" does not exist**. The new database is empty.
~ ans connection refused: It was not ready yet. Wait a moment, and ask again.
## anon > Volumes
The image of PostgreSQL asks for a **volume**, a place outside the container. You gave it no name, so docker invented one, a long number. The new container got a new one. The old data is still there, but who would find it?
? The command is `docker volume ls`.
? Count the lines below the heading.
? There are **2**: the one with the old ships, and the new, empty one.
~ ans 1: Did you make the new container already? Then there are more.
# Data in a safe place
## named > Volumes
Give the data a home with a name. PostgreSQL keeps everything in `/var/lib/postgresql/data`. If you mount a volume with a name there, the next container can use the same one.
? Remove `db` first. The option is `-v`, with outside before inside.
? `-v dbdata:/var/lib/postgresql/data`. The rest of the command stays as it was.
? `docker rm -f db`, `docker run -d --name db -e POSTGRES_PASSWORD=quay-88 -v dbdata:/var/lib/postgresql/data postgres:16-alpine`
! docker rm -f db
! docker run -d --name db -e POSTGRES_PASSWORD=quay-88 -v dbdata:/var/lib/postgresql/data postgres:16-alpine
~ if box(db) && !running(db): `db` has stopped. Read `docker logs db`. Usually the password is missing.
~ if volume(dbdata) && box(db) && !boxLike(db, Mounts, /dbdata/): The volume exists, but the container does not use it. Remove the container, and start it with `-v`.
~ cmd /docker run .*-v \/?var.*:dbdata/: The wrong way round. First the volume, then the path in the container.
## load > Volumes
The file ships.sql is on files01, and psql is in the container. With `-i`, `docker exec` passes on what comes from the keyboard, or from a file with `<`.
? `docker exec -i db psql -U postgres`, and then the file.
? `<` sends a file into a command.
? `docker exec -i db psql -U postgres < ~/ships.sql`. It answers CREATE TABLE and INSERT 0 4. If it says that the connection failed, the database is still starting: wait two seconds, and try again.
! sleep 2; docker exec -i db psql -U postgres < ~/ships.sql
~ if box(db) && !running(db): `db` has stopped. Read `docker logs db`.
~ cmd /docker exec db psql .*</: Without `-i`, nothing arrives in the container. Write `docker exec -i db ...`.
## survive > Volumes
Do the same update that destroyed the data before. The logs of PostgreSQL will tell you that it has found a database, and does not make a new one.
? Remove `db`, and use exactly the same command as before, with the volume.
? Then ask for the ships.
? `docker rm -f db`, `docker run -d --name db -e POSTGRES_PASSWORD=quay-88 -v dbdata:/var/lib/postgresql/data postgres:16-alpine`, `docker exec db psql -U postgres -c "select * from ships"`
! docker rm -f db
! docker run -d --name db -e POSTGRES_PASSWORD=quay-88 -v dbdata:/var/lib/postgresql/data postgres:16-alpine
! sleep 1; docker exec db psql -U postgres -c "select * from ships"
~ if running(db) && !boxLike(db, Mounts, /dbdata/): This db has no named volume again. That is how the data got lost. Remove it, and add `-v dbdata:/var/lib/postgresql/data`.
# Files of the host
## bind > Bind mounts
A web page is written by people, so it should lie in a folder where they can reach it. A **bind mount** shows this folder in the container. nginx only has to read it, so give it no more than that.
? Before the colon a path instead of a name, and `:ro` at the end.
? `-v ~/site:/usr/share/nginx/html:ro`, and `-p 8080:80`.
? `docker run -d --name site -p 8080:80 -v ~/site:/usr/share/nginx/html:ro nginx:1.27-alpine`
! docker run -d --name site -p 8080:80 -v ~/site:/usr/share/nginx/html:ro nginx:1.27-alpine
~ if running(site) && boxLike(site, HostConfig.Binds, /html/) && !boxLike(site, HostConfig.Binds, /:ro/): It works, but nginx may change your files. Make a new one with `:ro` at the end of `-v`.
~ if running(site) && boxLike(site, Mounts, /"Type":"volume"/): That is a volume, not your folder. A folder of the host begins with `/`, `./` or `~/`.
## live > Bind mounts
Both sides see the same file. So you can change the page while nginx is running. This is also how developers work: the code lies on their computer, and the container runs it.
? Change the file on files01, with an editor or with `sed`.
? `sed -i 's/version 1/version 2/' ~/site/index.html`
? After that: `curl localhost:8080`
! sed -i 's/version 1/version 2/' ~/site/index.html
! curl localhost:8080
~ if has(/home/learner/site/index.html, /version 2/): The file is changed. Now open the page: `curl localhost:8080`.
## readonly > Bind mounts
Test the lock. Even root in the container cannot write there now. If a stranger gets into the web server, the pages stay as they are.
? Run the command from the task.
? The message stands after the last colon.
? It says **Read-only file system**.
~ ans permission denied: That would be a question of users. Here the whole folder is locked. Read the message again.
## owner > Who owns the files?
Now the other direction: a container writes for you. By default its program is root, number 0, and the kernel counts in numbers. So the file would belong to root on files01, too.
? Try it without anything special first, and look with `ls -l ~/reports`.
? `-u` sets the user. `$(id -u):$(id -g)` puts in your numbers.
? `docker run --rm -u $(id -u):$(id -g) -v ~/reports:/out alpine:3.20 sh -c 'date > /out/today.txt'`
! docker run --rm -u $(id -u):$(id -g) -v ~/reports:/out alpine:3.20 sh -c 'date > /out/today.txt'
~ if owner(/home/learner/reports/today.txt, root): The file belongs to root. Remove it with `sudo rm`, and run the container with your own numbers: `-u $(id -u):$(id -g)`.
~ cmd /docker run .*alpine:3\.20 date *>/: Here your own shell writes the file, not the container. Put the whole command into quotes: `sh -c 'date > /out/today.txt'`.
# Keep it, and clean up
## backup > Backup
A volume survives the container, but not a broken disk. A helper container gets two mounts: the volume, and your folder. `tar` packs one into the other. For a clean copy, stop the database during that time.
? The volume goes to `/data`, your home folder to `/backup`. Both paths are free to choose.
? `tar czf /backup/dbdata.tgz -C /data .` packs everything below /data.
? `docker stop db`, then `docker run --rm -v dbdata:/data:ro -v "$HOME":/backup alpine:3.20 tar czf /backup/dbdata.tgz -C /data .`, then `docker start db`
! docker stop db
! docker run --rm -v dbdata:/data:ro -v "$HOME":/backup alpine:3.20 tar czf /backup/dbdata.tgz -C /data .
! docker start db
~ cmd /docker run .*-v ~:\/backup/: The shell does not understand `~` directly before a colon. Write `"$HOME":/backup`.
## prune > Volumes
The nameless volumes of your experiments are still there. `prune` removes those that no container uses. Named volumes are safe, unless you add `-a`.
? `docker volume prune`, and read the warning before you say y.
? If one is left, does a container still use it? The present `db` uses `dbdata`.
? `docker volume prune`, y. `docker volume ls` shows only dbdata.
! docker volume prune
~ cmd /docker volume prune.* (-a|--all)/: Careful! With `-a`, named volumes go as well, if no container uses them at this moment.
~ if novolume(dbdata): dbdata is gone, and the ships with it. Good that this is a simulation. Do you have your archive? Load ships.sql again.
