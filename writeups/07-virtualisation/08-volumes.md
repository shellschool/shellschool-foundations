# Data that must stay

Containers come and go, data must not. Lose a database once on purpose, then use volumes and bind mounts, and make a backup.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/07-virtualisation/08-volumes) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## How to lose a database

### 1. The container `db` runs PostgreSQL. How many ships are in its table `ships`?

`psql` is the client of PostgreSQL. It is inside the image, so you can use it with `docker exec`. The SQL command `select * from ships` prints the whole table.

- Copy the command from the task.
- Count the lines, or read the last one.

**Answer:** `3`

### 2. Do what Lily's colleague did: remove `db`, start a new one with the same command, and ask again. What does PostgreSQL say about `ships`?

An update of a container is always the same: remove the old one, start a new one. It sounds harmless. Do it, and look for the ships. Do not worry, you can bring them back later.

- `docker rm -f db`, then the command from the task. Give the database a second to start.
- Ask again with `docker exec db psql -U postgres -c "select * from ships"`.

**Answer:** `relation "ships" does not exist`

### 3. The old data is not gone yet. It lies in a volume without a name. How many volumes are there now?

The image of PostgreSQL asks for a **volume**, a place outside the container. You gave it no name, so docker invented one, a long number. The new container got a new one. The old data is still there, but who would find it?

- The command is `docker volume ls`.
- Count the lines below the heading.

**Answer:** `2`

## Data in a safe place

### 4. Replace `db` once more. This time, its folder `/var/lib/postgresql/data` lies on a volume called `dbdata`

Give the data a home with a name. PostgreSQL keeps everything in `/var/lib/postgresql/data`. If you mount a volume with a name there, the next container can use the same one.

```
docker rm -f db
docker run -d --name db -e POSTGRES_PASSWORD=quay-88 -v dbdata:/var/lib/postgresql/data postgres:16-alpine
```

### 5. Load the ships from `~/ships.sql` into the new database

The file ships.sql is on files01, and psql is in the container. With `-i`, `docker exec` passes on what comes from the keyboard, or from a file with `<`.

```
sleep 2; docker exec -i db psql -U postgres < ~/ships.sql
```

### 6. Now the real test: remove `db`, and start it again with the same volume. The ships are still there

Do the same update that destroyed the data before. The logs of PostgreSQL will tell you that it has found a database, and does not make a new one.

```
docker rm -f db
docker run -d --name db -e POSTGRES_PASSWORD=quay-88 -v dbdata:/var/lib/postgresql/data postgres:16-alpine
sleep 1; docker exec db psql -U postgres -c "select * from ships"
```

## Files of the host

### 7. Start nginx as `site` on port 8080. It shows the folder `~/site` of files01, and may only read it

A web page is written by people, so it should lie in a folder where they can reach it. A **bind mount** shows this folder in the container. nginx only has to read it, so give it no more than that.

```
docker run -d --name site -p 8080:80 -v ~/site:/usr/share/nginx/html:ro nginx:1.27-alpine
```

### 8. Change `version 1` to `version 2` in `~/site/index.html`, and open the page. No new container is needed

Both sides see the same file. So you can change the page while nginx is running. This is also how developers work: the code lies on their computer, and the container runs it.

```
sed -i 's/version 1/version 2/' ~/site/index.html
curl localhost:8080
```

### 9. Try to create a file in that folder from inside: `docker exec site touch /usr/share/nginx/html/x`. Which error do you get?

Test the lock. Even root in the container cannot write there now. If a stranger gets into the web server, the pages stay as they are.

- Run the command from the task.
- The message stands after the last colon.

**Answer:** `read-only file system`

### 10. Let an `alpine:3.20` container write the date into `~/reports/today.txt`. The file must belong to you, not to root

Now the other direction: a container writes for you. By default its program is root, number 0, and the kernel counts in numbers. So the file would belong to root on files01, too.

```
docker run --rm -u $(id -u):$(id -g) -v ~/reports:/out alpine:3.20 sh -c 'date > /out/today.txt'
```

## Keep it, and clean up

### 11. Pack the volume `dbdata` into the archive `~/dbdata.tgz`, with the help of a container

A volume survives the container, but not a broken disk. A helper container gets two mounts: the volume, and your folder. `tar` packs one into the other. For a clean copy, stop the database during that time.

```
docker stop db
docker run --rm -v dbdata:/data:ro -v "$HOME":/backup alpine:3.20 tar czf /backup/dbdata.tgz -C /data .
docker start db
```

### 12. Clean up: remove the volumes without a name. `dbdata` has to stay

The nameless volumes of your experiments are still there. `prune` removes those that no container uses. Named volumes are safe, unless you add `-a`.

```
docker volume prune
```
