# Images, tags and registries

Names, layers and fingerprints. Fetch the right version, publish an image of your own, and learn why latest is a trap.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/07-virtualisation/06-images) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Choose an image

### 1. Fetch the image `nginx` in the version `1.27-alpine`, without starting a container

Until now, `docker run` has fetched images on the way. You can also fetch one first, for example before you travel. The part after the colon is the **tag**. `1.27-alpine` means: version 1.27, built on the small Alpine Linux.

```
docker pull nginx:1.27-alpine
```

### 2. Fetch `nginx:1.27` as well, and compare. What does `docker images` show as DISK USAGE for `nginx:1.27`?

The same program exists on different foundations. `nginx:1.27` stands on Debian, the other one on Alpine. A smaller image is fetched faster, and contains fewer programs that could have holes.

- Fetch it with `docker pull nginx:1.27`, then list all images.
- `docker images nginx`, column DISK USAGE.

**Answer:** `257mb`

### 3. Look at the history of `nginx:1.27-alpine`. Which version number does the line with `ENV` set?

An image is a stack of building steps, and it carries its own history along. You can read how it was made, without the original recipe.

- The command has the name history.
- `docker history nginx:1.27-alpine`. ENV sets a variable.

**Answer:** `1.27.2`

### 4. Our registry has `berth-api` in the versions 1.4, 1.5 and 1.6. Which version do you get with `latest`?

Many people believe that `latest` is the newest version. Try it with our own registry. The program can tell you its version itself.

- Add `--rm`, so that nothing is left over.
- `docker run --rm registry.harbourline.lab/berth-api:latest berth-api --version`

**Answer:** `1.4`

### 5. Every image has a fingerprint. Which are the first six characters after `sha256:` in the digest of `nginx:1.27-alpine`?

A tag can be moved, a **digest** cannot. It is computed from the content. With `nginx@sha256:...` you always get exactly the same bytes, or an error.

- `docker pull` prints the digest at the end. `docker images` has an option to show it.
- `docker images --digests`

**Answer:** `a1f808`

## Your own image

### 6. Copy `~/site/index.html` into a running `nginx:1.27-alpine` container, and turn the container into the image `board:1.0`

Take the shortest way to an image of your own: start a container, change it, and freeze it. `docker cp` copies files between your computer and a container. nginx shows the files in `/usr/share/nginx/html`.

```
docker run -d --name tmp nginx:1.27-alpine
docker cp ~/site/index.html tmp:/usr/share/nginx/html/
docker commit tmp board:1.0
```

### 7. Give `board:1.0` a second name for our registry: `registry.harbourline.lab/board:1.0`

The name decides where an image belongs. For another registry, it needs the address of the registry in front. `docker tag` adds a name, and copies nothing.

```
docker tag board:1.0 registry.harbourline.lab/board:1.0
```

### 8. Log in to the registry, and upload the image

Now upload it. The registry wants to know who you are. Your user is learner, your password is shellschool. docker sends only the layers that the registry does not have yet.

```
docker login registry.harbourline.lab -u learner
docker push registry.harbourline.lab/board:1.0
```

## What docker remembers

### 9. docker has warned you. Look into `~/.docker/config.json`. What do you get when you decode the value of `auth`?

docker has stored your login, and warned you about it. Is it encrypted? The value looks strange, but it is only base64, a way to write bytes with letters.

- `cat ~/.docker/config.json`, and copy the value behind auth.
- `echo VALUE | base64 -d` decodes it.

**Answer:** `learner:shellschool`

### 10. Take the password away again: log out from the registry

Attackers look for this file first, because it opens the door to all images of a company. On a computer that others use, do not leave it there.

```
docker logout registry.harbourline.lab
```

### 11. The harbour office has no internet. Write `board:1.0` into the file `~/board.tar`

Not every computer reaches a registry. An image can also travel as a file, on a USB stick for example. The archive contains all layers, with everything that is in them.

```
docker save -o ~/board.tar board:1.0
```

## Clean up

### 12. Try to remove the image `nginx:1.16`. Which container is still using it?

`nginx:1.16` is from 2019. Before you delete something, docker checks whether a container still needs it, and refuses if so.

- `docker rmi nginx:1.16` shows an ID. `docker ps -a` shows which name belongs to it.
- Look for nginx:1.16 in the column IMAGE.

**Answer:** `old-proxy`

### 13. Remove `old-proxy`, and then the images `nginx:1.16` and `alpine:3.12`. They are years old

Now in the right order: first the container, then the images. If you use `docker image prune -a`, all images without a container are gone, also the ones that you wanted to keep.

```
docker rm -f old-proxy
docker rmi nginx:1.16 alpine:3.12
```
