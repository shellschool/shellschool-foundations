# One file, many containers

Describe a whole application in one file. Start it, change it, stop it and repair it with a single command.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/07-virtualisation/10-compose) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## One command

### 1. Go to `~/berth`, read `compose.yaml`, and start what it describes, in the background

Martin has begun with one service. The file says what should run, and compose makes it so. In a project folder, it finds `compose.yaml` by itself.

```
cd ~/berth
cat compose.yaml
docker compose up -d
```

### 2. You gave no name. How did compose call the container?

Compose builds the name from the project, the service, and a number. The project is called like its folder. So two projects may both have a service `api`.

- `docker compose ps` lists the containers of this project.
- Look at the first column.

**Answer:** `berth-api-1`

### 3. Compose also made a network for the project. What is its name?

Nobody asked for a network, but there is one. All services of the project are in it, and find each other by name. That was much typing in the last lab.

- Which command lists networks?
- `docker network ls`. Look for the name of the project.

**Answer:** `berth_default`

## Grow

### 4. Add a service `cache` with `redis:7-alpine`, and give `api` the variable `CACHE_HOST`. Bring the project up again, and open `http://localhost:8080/count`

Now the first line of the sticky note: the cache. A second service stands at the same depth as `api`. The variable goes into the service that needs it. Then type `up -d` again: compose changes only what is different.

```
printf 'services:\n  api:\n    image: registry.harbourline.lab/berth-api:1.5\n    ports:\n      - "8080:8080"\n    environment:\n      CACHE_HOST: cache\n  cache:\n    image: redis:7-alpine\n' > ~/berth/compose.yaml
docker compose up -d
curl localhost:8080/count
```

### 5. Add the database: a service `db` with `postgres:16-alpine` and a volume `dbdata`. Take the password from `.env`, for `db` and for `api`

The database needs three things: a password, a volume, and somebody who talks to it. Compose puts the value from `.env` where the file says `${DB_PASSWORD}`. So the password is not in the file that everybody sees.

```
printf 'services:\n  api:\n    image: registry.harbourline.lab/berth-api:1.5\n    ports:\n      - "8080:8080"\n    environment:\n      CACHE_HOST: cache\n      DB_HOST: db\n      DB_PASSWORD: ${DB_PASSWORD}\n  cache:\n    image: redis:7-alpine\n  db:\n    image: postgres:16-alpine\n    environment:\n      POSTGRES_PASSWORD: ${DB_PASSWORD}\n    volumes:\n      - dbdata:/var/lib/postgresql/data\nvolumes:\n  dbdata:\n' > ~/berth/compose.yaml
docker compose up -d
```

### 6. `api` was faster than the database. Read in its logs how it had to wait

Compose has started everything at the same moment. The API was awake in an instant, and the database needed some seconds. Programs show such things in their logs.

```
docker compose logs api
```

### 7. Give `db` a health check with `pg_isready`, and let `api` wait until `db` is healthy

This API is patient, and tries again. Many programs give up and stop. A health check tells compose when the database really answers, and `depends_on` lets `api` wait for that.

```
printf 'services:\n  api:\n    image: registry.harbourline.lab/berth-api:1.5\n    ports:\n      - "8080:8080"\n    environment:\n      CACHE_HOST: cache\n      DB_HOST: db\n      DB_PASSWORD: ${DB_PASSWORD}\n    depends_on:\n      db:\n        condition: service_healthy\n  cache:\n    image: redis:7-alpine\n  db:\n    image: postgres:16-alpine\n    environment:\n      POSTGRES_PASSWORD: ${DB_PASSWORD}\n    volumes:\n      - dbdata:/var/lib/postgresql/data\n    healthcheck:\n      test: ["CMD-SHELL", "pg_isready -U postgres"]\n      interval: 5s\n      retries: 5\nvolumes:\n  dbdata:\n' > ~/berth/compose.yaml
docker compose up -d
docker compose ps
```

## Daily work

### 8. A ship arrives. Send `ship=Skua` and `berth=3` to `http://localhost:8080/berths`. Then find it in the table `berths`, with `psql` in the service `db`

The API takes new ships with POST, and writes them into the table `berths`. `docker compose exec` runs a command in a service, here the client `psql`.

```
curl -d ship=Skua -d berth=3 localhost:8080/berths
docker compose exec db psql -U postgres -c "select * from berths"
```

### 9. Take the whole project down. The data must stay

`down` removes the containers and the network. Nothing is left running. The volume stays, because compose never deletes data without being asked.

```
docker compose down
```

### 10. And up again, with one command. Is Skua still in the list of the API?

Here is the sticky note of Martin, in five words. New containers, the old volume, the old data.

```
docker compose up -d
curl localhost:8080/berths
```

### 11. Monday morning needs three copies of `api`. One port cannot serve three containers, so publish the range `8080-8082`, and start three

Several containers can share the work. All of them use the same database. But a port of files01 belongs to one container only, so each copy needs its own.

```
sed -i 's/8080:8080/8080-8082:8080/' ~/berth/compose.yaml
docker compose up -d --scale api=3
```

## A broken file

### 12. Now `~/tug`. It never started. Ask compose to check the file. Which line does it complain about?

Lily made this file late in the evening. YAML is strict about indentation. The message names a line, and the mistake is in it or directly above it.

- `cd ~/tug`, and ask compose to check the file without starting anything.
- `docker compose config` reads the file, and shows the result or the error.

**Answer:** `5`

### 13. Repair it, until the page of the tug crew runs on port 8088

Go step by step: repair, try, read. The file has a wrong indentation, it uses a volume that it never declares, and it wants a port that the web server of files01 has already.

```
printf 'services:\n  page:\n    image: nginx:1.27-alpine\n    ports:\n      - "8088:80"\n    volumes:\n      - pages:/usr/share/nginx/html\nvolumes:\n  pages:\n' > ~/tug/compose.yaml
cd ~/tug
docker compose up -d
curl localhost:8088
```
