# Write a Dockerfile

## What you'll learn
- The instructions of a Dockerfile
- How to make builds fast with the cache
- How to keep secrets out of an image, and root out of the container
- How to read build errors
- How to ship only the result with two stages

## A recipe for an image
A **Dockerfile** is a text file with the steps that make an image. You can read it, check it, keep it together with the code, and repeat it.

```
FROM python:3.12-slim
WORKDIR /app
COPY . .
RUN pip install --no-cache-dir -r requirements.txt
CMD ["python", "app.py"]
```

| Instruction | Does |
|---|---|
| `FROM image` | The base to start from. Always the first one |
| `WORKDIR /app` | Goes into this folder, and makes it if needed |
| `COPY from to` | Copies files from your project into the image |
| `RUN command` | Runs a command **while building**. The result becomes a layer |
| `ENV KEY=value` | A variable that containers will have |
| `ARG name` | A value only for the build: `--build-arg name=value` |
| `EXPOSE 8000` | A note: the program listens on this port. It opens nothing |
| `USER nobody` | From here on, and in the container, this user |
| `HEALTHCHECK CMD ...` | A test that docker repeats while the container runs |
| `CMD ["program", "argument"]` | What a **container** starts, unless you say something else |
| `ENTRYPOINT ["program"]` | The fixed program. `CMD` then holds its default arguments |

Write `CMD` with brackets and quotes. Without them, docker puts a shell around your program, and then the signal of `docker stop` does not reach it.

## Build
```
docker build -t board:1 .
```
`-t` gives the name and tag. The dot is the **build context**: the folder whose files are sent to the builder. `COPY` can only take files from there.

In the output, every step has a number, `[3/5]`. If a step fails, the builder stops and shows the line in the Dockerfile, with the output of the command above it. **Read the last line first.**

| Message | Meaning |
|---|---|
| `unknown instruction: COPPY (did you mean COPY?)` | A spelling mistake |
| `"/x.txt": not found` | The file is not in the context, or `.dockerignore` hides it |
| `process "/bin/sh -c ..." did not complete successfully: exit code: 127` | The command of this RUN was not found |

## Use the cache
Docker keeps the result of every step. If the step and its files have not changed, it takes the old result, and prints `CACHED`. As soon as one step has changed, **all steps after it** run again.

So sort the steps by how often they change. First the list of packages and their installation, at the end your code:

```
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
```

Now a change in `app.py` does not install the packages again.

## Keep things out
`COPY . .` copies everything: notes, old versions, the folder `.git`, and files with passwords. List what should stay outside in a file **`.dockerignore`**, next to the Dockerfile:

```
.env
.git
*.log
notes.txt
```

Deleting a file in a later step does not help. It stays in the layer below, and everybody who has the image can take it out. If a build needs a password, pass it for one step only:

```
RUN --mount=type=secret,id=token  cat /run/secrets/token ...
docker build --secret id=token,src=token.txt .
```

And if a secret was in an image that others could pull, it is no longer a secret. Change it.

## Not as root
Without a `USER` line, the program runs as root. If somebody breaks in, they are root in the container, and one mistake away from the host. Most programs do not need it.

- `USER nobody`: a user with no rights, who exists in most images
- `RUN useradd --system app` and `USER app`: a user of your own, in Debian images. In Alpine: `RUN adduser -S app`

Put `USER` after the steps that need root, like installing packages. A normal user can use port 8000, but in many setups no port below 1024.

Files keep their rights when they are copied. A script without the right to be executed is not found in the PATH, and docker says `executable file not found in $PATH`. Give it the right with `RUN chmod +x /usr/local/bin/x.sh`, or `COPY --chmod=755 x.sh /usr/local/bin/`.

## Two stages
To build a program in Go, C or Java you need a compiler. To run it, you do not. With a second `FROM`, a new stage begins with a fresh, small base, and you copy only the result:

```
FROM golang:1.23-alpine AS build
WORKDIR /src
COPY . .
RUN go build -o /pilot .

FROM alpine:3.20
COPY --from=build /pilot /pilot
USER nobody
CMD ["/pilot"]
```

The final image contains only the last stage. This is called a **multi-stage build**.

## Walkthrough
1. `nano ~/board/Dockerfile`, with the five lines from the first example
2. `docker build -t board:1 ~/board`
3. `docker run -d --name board -p 8000:8000 board:1`, `curl localhost:8000`
4. `docker run --rm board:1 cat .env`: anchor-Rope-61
5. `echo .env > ~/board/.dockerignore`, `docker build -t board:2 ~/board`
6. Dockerfile: `COPY requirements.txt .` and `RUN pip install` before `COPY . .`. `docker build -t board:3 ~/board`
7. Change `app.py`, `docker build -t board:4 ~/board`: CACHED
8. Add `EXPOSE 8000` and `USER nobody` before CMD. `docker build -t board:5 ~/board`
9. `docker rm -f board`, `docker run -d --name board -p 8000:8000 board:5`, `docker exec board id`
10. In `~/tide/Dockerfile`, COPPY becomes COPY. `docker build -t tide:1 ~/tide`
11. The script may not be executed. `chmod +x ~/tide/tide.sh`, build again, `docker run --rm tide:1`
12. The example with two stages, `docker build -t pilot:2 ~/pilot`

## Further reading
- [Dockerfile reference](https://docs.docker.com/reference/dockerfile/)
- [Building best practices](https://docs.docker.com/build/building/best-practices/)
- [Build secrets](https://docs.docker.com/build/building/secrets/)
