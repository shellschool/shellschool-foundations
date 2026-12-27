# Data that must stay

## What you'll learn
- Why a container forgets
- How to use volumes and bind mounts
- Who owns the files that a container writes
- How to back up a volume, and how to clean up

## A container forgets
Everything that a container writes goes into its own thin layer. When you remove the container, the layer is gone. An update means: remove the old container, start a new one. So all data that has to survive must lie somewhere else.

| | Volume | Bind mount | tmpfs |
|---|---|---|---|
| Written as | `-v dbdata:/path` | `-v /home/me/site:/path` | `--tmpfs /path` |
| Lies | In a place that docker manages | In a folder of the host that you choose | In memory |
| Good for | Databases, uploads, all data of programs | Settings, source code, web pages | Secrets and temporary files |
| Survives the container | Yes | Yes | No |

The order is always **outside:inside**. A name means a volume. A path that begins with `/` or `.` means a folder of the host. If the folder does not exist, docker creates it, empty, and it belongs to root. That is a common trap after a spelling mistake.

## Volumes
```
docker volume create dbdata
docker run -d --name db -e POSTGRES_PASSWORD=... -v dbdata:/var/lib/postgresql/data postgres:16-alpine
```
If the volume does not exist yet, `docker run` makes it. When an empty volume is used for the first time, docker copies the files of the image at this place into it.

| Command | Does |
|---|---|
| `docker volume ls` | Lists volumes |
| `docker volume inspect dbdata` | Shows where it lies: `/var/lib/docker/volumes/dbdata/_data` |
| `docker volume rm dbdata` | Deletes it, if no container uses it |
| `docker volume prune` | Deletes nameless volumes that are not used. With `-a`, the named ones, too |

Some images, like PostgreSQL, declare a volume themselves. Without `-v`, docker then makes a **nameless volume** with a long number. The data still exists after `docker rm`, but nobody finds it, and the new container gets a new one. That is how ships disappear.

Newer versions of PostgreSQL images use another folder. From version 18 on, the documentation of the image says to mount `/var/lib/postgresql`. Always read the page of the image.

## Bind mounts
A **bind mount** shows a folder of the host inside the container. Both see the same files at the same time. A change is visible at once, without a new container.

```
docker run -d --name site -p 8080:80 -v ~/site:/usr/share/nginx/html:ro nginx:1.27-alpine
```

`:ro` means **read only**. Use it whenever the program only has to read. If somebody breaks into the web server, they still cannot change your pages.

The longer form does the same, and complains when the folder is missing:
`--mount type=bind,source=/home/learner/site,target=/usr/share/nginx/html,readonly`

Be careful what you mount. `/`, `/etc` or the socket `/var/run/docker.sock` give a container the power over the whole host.

## Who owns the files?
Host and container share one kernel, and the kernel knows only numbers. A process with number 0 in the container writes files that belong to number 0 on the host, and that is root. Then you cannot change your own reports any more.

```
docker run --rm -u $(id -u):$(id -g) -v ~/reports:/out alpine:3.20 sh -c 'date > /out/today.txt'
```

`-u` sets the user for the program. `$(id -u)` puts your own number there. The quotes around the last part are important: without them, the shell of the host would do the `>`.

## Backup
A small container can read a volume and write an archive into a folder of the host:

```
docker run --rm -v dbdata:/data:ro -v "$PWD":/backup alpine:3.20 tar czf /backup/dbdata.tgz -C /data .
```

Two mounts: the volume, read only, and the present folder. `tar` packs one into the other. To restore, mount an empty volume and unpack with `tar xzf`.

For a database, this is safe only while it is stopped. While it is running, use its own tool:

```
docker exec db pg_dump -U postgres postgres > ships-backup.sql
```

And the old rule is still true: a backup that you have never restored is only a hope.

## Walkthrough
1. `docker exec db psql -U postgres -c "select * from ships"`: 3 ships
2. `docker rm -f db`, `docker run -d --name db -e POSTGRES_PASSWORD=quay-88 postgres:16-alpine`, ask again: relation "ships" does not exist
3. `docker volume ls`: 2
4. `docker rm -f db`, then the same command with `-v dbdata:/var/lib/postgresql/data`
5. `docker exec -i db psql -U postgres < ~/ships.sql`
6. `docker rm -f db`, the same command as in 4, and ask again
7. `docker run -d --name site -p 8080:80 -v ~/site:/usr/share/nginx/html:ro nginx:1.27-alpine`
8. `sed -i 's/version 1/version 2/' ~/site/index.html`, `curl localhost:8080`
9. Read-only file system
10. The command from "Who owns the files?"
11. `docker stop db`, the command from "Backup" in your home folder, `docker start db`
12. `docker volume prune`

## Further reading
- [Volumes, Docker documentation](https://docs.docker.com/engine/storage/volumes/)
- [Bind mounts](https://docs.docker.com/engine/storage/bind-mounts/)
- [The PostgreSQL image](https://hub.docker.com/_/postgres)
