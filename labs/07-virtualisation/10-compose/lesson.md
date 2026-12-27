# One file, many containers

## What you'll learn
- How to describe an application of several containers in one file
- How services find each other, and how they get settings and passwords
- How to start them in the right order
- How to change, stop, multiply and repair a project

## The idea
Real programs need friends: a database, a cache, a web server. With `docker run`, you need one long command for each, in the right order, with the right options, every time. **Docker Compose** reads all of that from a file. You describe **what you want**, and compose does what is needed to get there.

The file is called `compose.yaml` (older projects: `docker-compose.yml`). The folder with this file is a **project**, and the name of the folder is the name of the project.

> `docker compose`, with a space, is the current version. Old guides write `docker-compose`, with a hyphen. That was a separate program, and is no longer maintained. The line `version: "3"` at the top of old files is ignored today.

## The file
It is written in **YAML**. YAML shows with **indentation** what belongs to what, always with spaces, never with tabs. Two spaces per level are usual.

```
services:                                  the containers
  api:                                     name of the first service
    image: registry.harbourline.lab/berth-api:1.5
    ports:
      - "8080:8080"                        a list: every entry has a hyphen
    environment:
      CACHE_HOST: cache                    a map: name, colon, space, value
  cache:
    image: redis:7-alpine
```

| Key | Like in `docker run` | Example |
|---|---|---|
| `image` | the image | `redis:7-alpine` |
| `build` | `docker build` first | `build: .` |
| `ports` | `-p` | `- "127.0.0.1:8080:80"` |
| `environment` | `-e` | `DB_HOST: db` |
| `volumes` | `-v` | `- dbdata:/var/lib/postgresql/data` |
| `networks` | `--network` | `- backstage` |
| `restart` | `--restart` | `unless-stopped` |
| `command` | the words after the image | `["sleep", "60"]` |
| `depends_on`, `healthcheck` | | see below |

Write ports in quotes. YAML could read an entry such as `22:22` as a number in base 60, a strange old rule.

A **named volume** needs two places: in the service, and at the end of the file, at the left edge:

```
volumes:
  dbdata:
```

## What compose makes
From a project `berth` with a service `api`, compose makes the container `berth-api-1`. The project name comes first, so two projects never disturb each other. It also makes a network `berth_default` for all services, and volumes such as `berth_dbdata`.

In this network, **the name of the service is its name in DNS**. So `api` reaches the database as `db`. No links, no addresses, and no `ports` are needed for that. `ports` are only for people outside.

## Settings and passwords
Compose reads the file `.env` in the same folder, and puts its values where the compose file says `${NAME}`:

```
    environment:
      POSTGRES_PASSWORD: ${DB_PASSWORD}
```

So the compose file can go into Git, and `.env` stays at home: name it in `.gitignore`, and use `chmod 600`. `docker compose config` shows the file as compose understands it, with all values filled in. Be careful where you paste that output.

The values are still visible with `docker inspect`. For more protection, compose has `secrets:`. They arrive as files in `/run/secrets`.

## The right order
`depends_on: [db]` starts `db` before `api`. But a container that has started is not a program that is ready: PostgreSQL needs some seconds. A **health check** asks the program itself:

```
  api:
    depends_on:
      db:
        condition: service_healthy
  db:
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      retries: 5
```

The test is a command **inside** the container. Exit code 0 means healthy. Now `up` waits until `db` is healthy, and then starts `api`.

## Daily work
| Command | Meaning |
|---|---|
| `docker compose up -d` | Make it so: create, start, or replace what has changed |
| `docker compose ps` | The containers of this project |
| `docker compose logs -f api` | Logs of one service, or of all |
| `docker compose exec db sh` | A command in a running service |
| `docker compose stop`, `start` | Pause the work, keep the containers |
| `docker compose down` | Remove containers and networks. **Volumes stay** |
| `docker compose down -v` | Remove the volumes as well. **The data is gone** |
| `docker compose config` | Check the file, and show the result |
| `docker compose up -d --scale api=3` | Three containers of one service |

After a change in the file, type `up -d` again. `restart` does not read the file.

Three containers cannot share one port of the computer. Give a range, `"8080-8082:8080"`, and each one takes a free port. In real systems, a **load balancer** stands in front of the copies.

## Errors
| Message | Meaning |
|---|---|
| `yaml: line 5: mapping values are not allowed in this context` | Indentation. Look at this line **and the one above** |
| `found character that cannot start any token` | Usually a tab |
| `service "page" refers to ... volume pages: invalid compose project` | The volume is not declared: the block `volumes:` at the end is missing |
| `address already in use`, `port is already allocated` | Another program or container has this port |
| `The "DB_PASSWORD" variable is not set` | No `.env`, or a spelling mistake |
| `no configuration file provided: not found` | You are in the wrong folder |

## Compose and security
- A compose file is also a document for reviews: open ports, privileged containers and mounted folders are all in one place.
- Publish only the front door. A database needs no `ports`.
- Give two services a network of their own if the others have no business there.
- Do not start a compose file from a stranger without reading it. It can mount your whole disk into a container.

Compose is made for one computer. For many, companies use an orchestrator such as Kubernetes. The ideas are the same: a file that describes the wanted state, and a program that makes it so.

## Walkthrough
1. `cd ~/berth`, `cat compose.yaml`, `docker compose up -d`
2. `docker compose ps`: berth-api-1
3. `docker network ls`: berth_default
4. Add `cache` and `CACHE_HOST: cache`, `docker compose up -d`, `curl localhost:8080/count`
5. Add `db`, its volume, and the variables, `docker compose up -d`
6. `docker compose logs api`
7. Add `healthcheck` and `depends_on`, `docker compose up -d`
8. `curl -d ship=Skua -d berth=3 localhost:8080/berths`, `docker compose exec db psql -U postgres -c "select * from berths"`
9. `docker compose down`, without `-v`
10. `docker compose up -d`, `curl localhost:8080/berths`
11. `"8080-8082:8080"`, `docker compose up -d --scale api=3`
12. `cd ~/tug`, `docker compose config`: line 5
13. Repair the indentation, the port, and the missing `volumes:`

## Further reading
- [Compose file reference](https://docs.docker.com/reference/compose-file/)
- [Control startup and shutdown order](https://docs.docker.com/compose/how-tos/startup-order/)
- [How to use secrets in Compose](https://docs.docker.com/compose/how-tos/use-secrets/)
