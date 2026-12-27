# One command
## up > The idea
Marcus has begun with one service. The file says what should run, and compose makes it so. In a project folder, it finds `compose.yaml` by itself.
? Change into the folder with `cd`, and read the file with `cat`.
? The command is `docker compose up`. With `-d`, it runs in the background, like in `docker run -d`.
? `cd ~/berth`, `docker compose up -d`
! cd ~/berth
! cat compose.yaml
! docker compose up -d
~ cmd /docker-compose/: That is the old program. Today it is `docker compose`, with a space.
~ cmd /docker compose up$/: Without `-d`, the logs fill your window. Ctrl+C stops everything. Start again with `-d`.
~ cmd /docker compose/: "no configuration file provided"? Compose looks in the folder where you are. `cd ~/berth` first.
## name > What compose makes
Compose builds the name from the project, the service, and a number. The project is called like its folder. So two projects may both have a service `api`.
? `docker compose ps` lists the containers of this project.
? Look at the first column.
? The container is called **berth-api-1**.
~ ans api: That is the name of the service, in the file. The container has a longer name.
~ ans berth: That is the project. The container has a longer name.
## net > What compose makes
Nobody asked for a network, but there is one. All services of the project are in it, and find each other by name. That was much typing in the last lab.
? Which command lists networks?
? `docker network ls`. Look for the name of the project.
? The network is **berth_default**.
~ ans bridge: That is the default network of docker. Compose makes a new one for each project.
# Grow
## cache > The file
Now the first line of the sticky note: the cache. A second service stands at the same depth as `api`. The variable goes into the service that needs it. Then type `up -d` again: compose changes only what is different.
? Open the file in the editor, or with `nano`. `cache:` begins under the "a" of `api:`.
? `api` gets `environment:` with one line below it, `CACHE_HOST: cache`. The new service has only one line, `image: redis:7-alpine`.
? The answer below writes the whole file. After that: `docker compose up -d`, `curl localhost:8080/count`
! printf 'services:\n  api:\n    image: registry.harbourline.lab/berth-api:1.5\n    ports:\n      - "8080:8080"\n    environment:\n      CACHE_HOST: cache\n  cache:\n    image: redis:7-alpine\n' > ~/berth/compose.yaml
! docker compose up -d
! curl localhost:8080/count
~ if running(berth-cache-1) && !boxLike(berth-api-1, Config.Env, /CACHE_HOST=cache/): The cache runs. But `api` does not know about it: it needs `environment:` with `CACHE_HOST: cache`. Then `up -d` again.
~ if running(berth-cache-1) && boxLike(berth-api-1, Config.Env, /CACHE_HOST=cache/): Both are ready. Open the page: `curl localhost:8080/count`.
~ if has(/home/learner/berth/compose.yaml, /redis/) && !running(berth-cache-1): The file knows the cache now. Tell compose: `docker compose up -d`. If it reports an error, look at the indentation.
~ cmd /docker compose restart/: `restart` does not read the file again. Use `up -d`.
## db > Settings and passwords
The database needs three things: a password, a volume, and somebody who talks to it. Compose puts the value from `.env` where the file says `${DB_PASSWORD}`. So the password is not in the file that everybody sees.
? A named volume appears twice: under `db`, and at the very end, at the left edge, under `volumes:`.
? `db` gets `POSTGRES_PASSWORD: ${DB_PASSWORD}` and `- dbdata:/var/lib/postgresql/data`. `api` gets `DB_HOST: db` and `DB_PASSWORD: ${DB_PASSWORD}`.
? The answer below writes the whole file. After that: `docker compose up -d`
! printf 'services:\n  api:\n    image: registry.harbourline.lab/berth-api:1.5\n    ports:\n      - "8080:8080"\n    environment:\n      CACHE_HOST: cache\n      DB_HOST: db\n      DB_PASSWORD: ${DB_PASSWORD}\n  cache:\n    image: redis:7-alpine\n  db:\n    image: postgres:16-alpine\n    environment:\n      POSTGRES_PASSWORD: ${DB_PASSWORD}\n    volumes:\n      - dbdata:/var/lib/postgresql/data\nvolumes:\n  dbdata:\n' > ~/berth/compose.yaml
! docker compose up -d
~ if has(/home/learner/berth/compose.yaml, /Quay-Lantern/): The password is written in the file. Replace it by `${DB_PASSWORD}`. Compose takes it from `.env`.
~ if has(/home/learner/berth/compose.yaml, /postgres:16/) && !has(/home/learner/berth/compose.yaml, /^volumes:/m): The end of the file needs a block `volumes:` with `dbdata:` in it, at the left edge.
~ if box(berth-db-1) && !boxLike(berth-db-1, Mounts, /berth_dbdata/): The database runs without the volume `dbdata`. Its data would be lost with the container.
~ if running(berth-db-1) && !boxLike(berth-api-1, Config.Env, /DB_HOST=db/): The database runs, but `api` does not know its name. It needs `DB_HOST: db`.
~ if box(berth-db-1) && !running(berth-db-1): `db` has stopped. Read `docker compose logs db`. Usually `POSTGRES_PASSWORD` is missing.
## logs > The right order
Compose has started everything at the same moment. The API was awake in an instant, and the database needed some seconds. Programs show such things in their logs.
? The command is like `docker logs`, but with the name of the service.
? `docker compose logs`, and then `api`.
? `docker compose logs api`. Look for lines with WARN: the database is not there yet.
! docker compose logs api
~ cmd /^(sudo )?docker logs/: That works, too, with the name berth-api-1. With compose, the name of the service is enough: `docker compose logs api`.
## health > The right order
This API is patient, and tries again. Many programs give up and stop. A health check tells compose when the database really answers, and `depends_on` lets `api` wait for that.
? `pg_isready` is a small program in the image of PostgreSQL. It exits with 0 when the database accepts visitors.
? `db` gets `healthcheck:` with `test: ["CMD-SHELL", "pg_isready -U postgres"]`. `api` gets `depends_on:`, `db:`, `condition: service_healthy`, each two spaces deeper.
? The answer below writes the whole file. After that: `docker compose up -d`, `docker compose ps`
! printf 'services:\n  api:\n    image: registry.harbourline.lab/berth-api:1.5\n    ports:\n      - "8080:8080"\n    environment:\n      CACHE_HOST: cache\n      DB_HOST: db\n      DB_PASSWORD: ${DB_PASSWORD}\n    depends_on:\n      db:\n        condition: service_healthy\n  cache:\n    image: redis:7-alpine\n  db:\n    image: postgres:16-alpine\n    environment:\n      POSTGRES_PASSWORD: ${DB_PASSWORD}\n    volumes:\n      - dbdata:/var/lib/postgresql/data\n    healthcheck:\n      test: ["CMD-SHELL", "pg_isready -U postgres"]\n      interval: 5s\n      retries: 5\nvolumes:\n  dbdata:\n' > ~/berth/compose.yaml
! docker compose up -d
! docker compose ps
~ if healthy(berth-db-1) && !has(/home/learner/berth/compose.yaml, /service_healthy/): `db` is healthy. Now `api` has to wait for it: `depends_on:` with `condition: service_healthy`.
~ if has(/home/learner/berth/compose.yaml, /healthcheck/) && !healthy(berth-db-1): Type `docker compose up -d`, wait some seconds, and look at `docker compose ps`. If `db` never gets healthy, check the test command.
# Daily work
## ship > Daily work
The API takes new ships with POST, and writes them into the table `berths`. `docker compose exec` runs a command in a service, here the client `psql`.
? `curl -d` sends data with POST. You need it twice, once for each field.
? For the second part: `docker compose exec db psql -U postgres -c "..."`, with a question in SQL.
? `curl -d ship=Skua -d berth=3 localhost:8080/berths`, `docker compose exec db psql -U postgres -c "select * from berths"`
! curl -d ship=Skua -d berth=3 localhost:8080/berths
! docker compose exec db psql -U postgres -c "select * from berths"
~ cmd /docker exec/: That works with the long name. Try it with compose: `docker compose exec db ...`.
~ cmd /exec db psql -c/: Without `-U postgres`, psql uses the name of the user in the container, `root`. The database does not know root.
## down > Daily work
`down` removes the containers and the network. Nothing is left running. The volume stays, because compose never deletes data without being asked.
? It is the opposite of `up`.
? Do **not** add `-v`. That would delete the volumes, too.
? `docker compose down`
! docker compose down
~ if nobox(berth-db-1) && novolume(berth_dbdata): The volume is gone, and the ships with it. That was `-v`. Bring the project up, send Skua again, and take it down without `-v`.
~ cmd /docker compose stop/: `stop` leaves the containers there. `down` removes them.
## again > Daily work
Here is the sticky note of Marcus, in five words. New containers, the old volume, the old data.
? You know this command.
? Then ask the API: `curl localhost:8080/berths`.
? `docker compose up -d`, `curl localhost:8080/berths`
! docker compose up -d
! curl localhost:8080/berths
~ if running(berth-api-1): It runs. Now ask for the list: `curl localhost:8080/berths`. Skua has to be in it.
## scale > Daily work
Several containers can share the work. All of them use the same database. But a port of files01 belongs to one container only, so each copy needs its own.
? Change `"8080:8080"` in the file to a range on the left side.
? The line is `- "8080-8082:8080"`. The option is `--scale api=3`.
? `sed -i 's/8080:8080/8080-8082:8080/' compose.yaml`, `docker compose up -d --scale api=3`
! sed -i 's/8080:8080/8080-8082:8080/' ~/berth/compose.yaml
! docker compose up -d --scale api=3
~ if !has(/home/learner/berth/compose.yaml, /8080-808\d/): All three want port 8080. Write a range into the file: `"8080-8082:8080"`.
# A broken file
## line > Errors
Lena made this file late in the evening. YAML is strict about indentation. The message names a line, and the mistake is in it or directly above it.
? `cd ~/tug`, and ask compose to check the file without starting anything.
? `docker compose config` reads the file, and shows the result or the error.
? It complains about line **5**: `ports:` stands one space too far to the right.
~ ans 4: Close. The message names another line, although the line above is part of the story.
## tug > Errors
Go step by step: repair, try, read. The file has a wrong indentation, it uses a volume that it never declares, and it wants a port that the web server of files01 has already.
? `ports:` must stand exactly under `image:`.
? Then "invalid compose project", because of the volume: add `volumes:` with `pages:` at the end. Then the port: `"8088:80"`.
? The answer below writes the whole file. After that: `docker compose up -d`, `curl localhost:8088`
! printf 'services:\n  page:\n    image: nginx:1.27-alpine\n    ports:\n      - "8088:80"\n    volumes:\n      - pages:/usr/share/nginx/html\nvolumes:\n  pages:\n' > ~/tug/compose.yaml
! cd ~/tug
! docker compose up -d
! curl localhost:8088
~ if has(/home/learner/tug/compose.yaml, /^     ports/m): Line 5: `ports:` has five spaces in front of it. It needs four, like `image:`.
~ if !has(/home/learner/tug/compose.yaml, /^volumes:/m): The volume `pages` is used, but not declared. Add `volumes:` at the end, at the left edge, and `pages:` below it, with two spaces.
~ if has(/home/learner/tug/compose.yaml, /"80:80"/): Port 80 belongs to the web server of files01. Use `"8088:80"`.
~ if running(tug-page-1) && !boxLike(tug-page-1, Mounts, /tug_pages/): The page runs, but without its volume `pages`.
