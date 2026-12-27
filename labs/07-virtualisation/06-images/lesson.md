# Images, tags and registries

## What you'll learn
- How to read the full name of an image
- What layers, tags and digests are
- How to publish an image in a registry
- How to keep passwords and old images from piling up

## The name of an image
```
registry.harbourline.lab/board:1.0
\______________________/ \___/ \_/
        registry          name  tag
```

| Part | If you leave it out |
|---|---|
| **Registry**: the server that stores images | `docker.io`, Docker Hub |
| **Name**, also called repository | - |
| **Tag**: the version or variant | `latest` |

So `nginx` is short for `docker.io/library/nginx:latest`. `library` stands for the official images, which are checked by Docker. All other images on Docker Hub have a user name in front, like `somebody/nginx`. Everybody can publish there. Look at who made an image before you run it.

Common endings of tags: `-alpine` is built on Alpine Linux and small, `-slim` is a reduced Debian.

## Fetch and look
| Command | Does |
|---|---|
| `docker pull nginx:1.27-alpine` | Fetches an image, without starting it |
| `docker images`, `docker images nginx` | Lists the images that are here |
| `docker history IMAGE` | Shows the steps from which the image was built |
| `docker inspect IMAGE` | Everything as JSON |
| `docker search redis` | Searches on Docker Hub |

The practice registry of these labs has copies of alpine, busybox, debian, golang, hello-world, nginx, postgres, python, redis and ubuntu, in a few versions. The real Docker Hub has millions of images.

`docker images` in Docker 29 shows two sizes. CONTENT SIZE is the packed download, DISK USAGE is packed and unpacked together. The letter U means that a container uses the image. Older versions show one SIZE and an own column for the tag.

## Layers
Every building step that changes files makes a **layer**. Images on the same base share its layers. That saves space on the disk and time in the network: `docker pull` says `Already exists` for layers that are here.

In the window Container Map, tab Images, you can click on a layer and see its files. Shared layers are grey.

## Latest is only a name
A **tag** is a label that somebody sticks to an image. It can be moved to another image at any time. `latest` is not special at all: it is what you get when you write no tag. Nobody promises that it is the newest version.

| You write | You get |
|---|---|
| `nginx` | Whatever is called latest today |
| `nginx:1.27` | Version 1.27 with some repairs. Can change |
| `nginx:1.27.2` | This version. Rarely changes |
| `nginx@sha256:a1f8...` | Exactly these bytes, for ever |

The **digest** is a fingerprint of the content, made with SHA-256. If one bit changes, the digest changes. For important systems, people pin the digest, so that nobody can exchange the image behind their back. Then they must also remember to update it.

## Publish an image
```
docker tag board:1.0 registry.harbourline.lab/board:1.0
docker login registry.harbourline.lab
docker push registry.harbourline.lab/board:1.0
docker logout registry.harbourline.lab
```

`docker tag` does not copy anything. It gives the same image one more name. The name decides to which registry `push` sends it.

After `login`, docker stores your password in `~/.docker/config.json`, only in **base64**. That is a way to write bytes as letters, not encryption: `base64 -d` turns it back. Attackers know this file, and search for it on every computer that they get into. Better:
- Use a **credential helper**, which stores passwords in the key store of the system
- Use an access token with few rights instead of your real password
- `docker logout` on computers that others use
- In scripts: `docker login --password-stdin`, never `-p`, because options are visible in the history and in the list of processes

Without a registry, `docker save -o board.tar board:1.0` writes an image into a file, and `docker load -i board.tar` reads it on another computer.

## From container to image
`docker cp FILE CONTAINER:PATH` copies a file into a container. `docker commit CONTAINER IMAGE` turns a container with its changes into an image. It is good for a quick experiment, and for keeping evidence after an attack. For daily work, use a Dockerfile, because it can be read and repeated.

## Clean up
An image cannot be removed while a container needs it, even a stopped one.

| Command | Removes |
|---|---|
| `docker rmi nginx:1.16` | One image, or only one of its names |
| `docker image prune` | Images without a name |
| `docker image prune -a` | All images that no container uses |
| `docker system df` | Nothing. It shows what takes the space |

Old images are not only a waste of space. They contain old software with known holes, and somebody may start them by accident. Lab 11 looks for these holes.

## Walkthrough
1. `docker pull nginx:1.27-alpine`
2. `docker pull nginx:1.27`, `docker images`: 257MB against 65.5MB
3. `docker history nginx:1.27-alpine`: 1.27.2
4. `docker run --rm registry.harbourline.lab/berth-api:latest berth-api --version`: 1.4
5. `docker images --digests`: a1f808...
6. `docker run -d --name tmp nginx:1.27-alpine`, `docker cp site/index.html tmp:/usr/share/nginx/html/`, `docker commit tmp board:1.0`
7. `docker tag board:1.0 registry.harbourline.lab/board:1.0`
8. `docker login registry.harbourline.lab`, `docker push registry.harbourline.lab/board:1.0`
9. `cat ~/.docker/config.json`, then `echo ... | base64 -d`
10. `docker logout registry.harbourline.lab`
11. `docker save -o ~/board.tar board:1.0`
12. `docker rmi nginx:1.16`, `docker ps -a`: old-proxy
13. `docker rm -f old-proxy`, `docker rmi nginx:1.16 alpine:3.12`

## Further reading
- [docker image tag, reference](https://docs.docker.com/reference/cli/docker/image/tag/)
- [docker login and credential stores](https://docs.docker.com/reference/cli/docker/login/)
- [OCI image specification](https://github.com/opencontainers/image-spec)
