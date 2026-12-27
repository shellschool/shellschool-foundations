# Containers that talk

Let containers find each other by name, open only the doors that you need, and lock a database away from the rest of the world.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/07-virtualisation/09-container-networks) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Names

### 1. `api` should talk to `cache`. Let `api` ping `cache` by its name

`api` has the variable `CACHE_HOST=cache`, so it looks for a computer with this name. Test the connection from the place where the fault is: from inside `api`.

```
docker exec api ping -c 1 cache
```

### 2. So the name does not work. Which IP address does `cache` have?

Both containers are in the default network, so they could reach each other. Only the names are missing. You could use the address, but it can change with the next container.

- `docker inspect` knows it.
- `docker inspect cache | grep IPAddress`

**Answer:** `172.17.0.2`

### 3. Make a network of your own, called `harbour`

In a network that you make yourself, docker answers questions about names. Every application should have one. It also keeps strangers out.

```
docker network create harbour
```

### 4. Connect `cache` and `api` to it, while they are running

A running container can join a network without a restart. It gets a second network card, and keeps the first one. Both of them have to be in the new network.

```
docker network connect harbour cache
docker network connect harbour api
```

### 5. Now open `http://localhost:8080/count`. The counter works

Now the API should find Redis. Redis is a small, fast store in memory, and here it counts the visitors.

```
curl localhost:8080/count
```

### 6. Who answers questions about names inside `api`? Look into its `/etc/resolv.conf`. Which address is the nameserver?

How does it work? The file `/etc/resolv.conf` tells a Linux system whom to ask for names. In a container, docker writes this file.

- Print the file with `cat`, inside `api`.
- `docker exec api cat /etc/resolv.conf`

**Answer:** `127.0.0.11`

## Doors

### 7. The API is only for programs on files01. Replace `api` by a container that is in `harbour`, and whose port 8080 only files01 itself can reach

Port 8080 is open for the whole office at the moment. Only programs on files01 need it. With an address in front of the port, docker opens it only there. Ports are fixed, so you need a new container. It can go into the right network at once.

```
docker rm -f api
docker run -d --name api --network harbour -p 127.0.0.1:8080:8080 -e CACHE_HOST=cache registry.harbourline.lab/berth-api:1.5
```

### 8. And the open database? Which container publishes a port to the whole office?

The scan found a database. `docker ps` shows for each port who may use it. `0.0.0.0` means all network cards, so everybody. Even the firewall ufw would not help, because docker passes this traffic by.

- Look at the column PORTS.
- You look for `0.0.0.0:` in front of the port, and an arrow.

**Answer:** `debug-db`

### 9. Make a network `backstage` that has no way out

A database has no reason to call the internet or the office. An internal network connects containers, and leads nowhere else.

```
docker network create --internal backstage
```

### 10. Replace `debug-db` by a container that is only in `backstage`, and publishes nothing

The open port belongs to the old container, and cannot be changed. So replace it. Without `-p`, no door from outside is opened. The data was only for a test.

```
docker rm -f debug-db
docker run -d --name debug-db --network backstage -e POSTGRES_PASSWORD=Quay-Lantern-42 postgres:16-alpine
```

### 11. `api` needs the database. Connect it to `backstage` as well, and ping `debug-db` from `api`

`api` may be in two networks at the same time. So it can reach the cache in one and the database in the other, and it is the only one who can.

```
docker network connect backstage api
docker exec api ping -c 1 debug-db
```

## The two extremes

### 12. Run `ip a` in an `alpine:3.20` container without any network. How many network cards does it show?

Some programs need no network at all, for example a converter for files from strangers. With `none`, they cannot call home, whatever they contain.

- The option is `--network none`.
- `docker run --rm --network none alpine:3.20 ip a`. Count the numbered entries.

**Answer:** `1`

### 13. Start `docker run --name probe --network host nginx:1.27-alpine`. It ends at once. Which port was taken already?

The other extreme is `host`: no separation at all. The container sees all cards and ports of files01. nginx wants its usual port, and there is somebody already.

- Run the command, and read the last lines.
- Look for "bind() to 0.0.0.0:", and "failed".

**Answer:** `80`
