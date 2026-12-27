# Choose an image
## pull > Fetch and look
Until now, `docker run` has fetched images on the way. You can also fetch one first, for example before you travel. The part after the colon is the **tag**. `1.27-alpine` means: version 1.27, built on the small Alpine Linux.
? The command is `docker pull`.
? The name, a colon, the tag.
? `docker pull nginx:1.27-alpine`
! docker pull nginx:1.27-alpine
~ if image(nginx:latest) && !image(nginx:1.27-alpine): Without a tag you get `latest`. Write the tag after a colon.
## size > Fetch and look
The same program exists on different foundations. `nginx:1.27` stands on Debian, the other one on Alpine. A smaller image is fetched faster, and contains fewer programs that could have holes.
? Fetch it with `docker pull nginx:1.27`, then list all images.
? `docker images nginx`, column DISK USAGE.
? It is **257MB**, four times as much as the one with Alpine.
~ ans 65.5MB: That is nginx:1.27-alpine. Look at the other line.
~ ans 69.5MB: That is the size of the download. Take DISK USAGE.
## history > Layers
An image is a stack of building steps, and it carries its own history along. You can read how it was made, without the original recipe.
? The command has the name history.
? `docker history nginx:1.27-alpine`. ENV sets a variable.
? `ENV NGINX_VERSION=`**1.27.2**
~ ans 1.27: The tag says 1.27. Inside, the version is more exact.
## latest > Latest is only a name
Many people believe that `latest` is the newest version. Try it with our own registry. The program can tell you its version itself.
? Add `--rm`, so that nothing is left over.
? `docker run --rm registry.harbourline.lab/berth-api:latest berth-api --version`
? It is **1.4**. Nobody has moved the label since 1.5 and 1.6 came out. In this case, that was lucky: 1.6 is broken.
~ ans 1.6: That would be the newest. Run it, and see what you really get.
## digest > Latest is only a name
A tag can be moved, a **digest** cannot. It is computed from the content. With `nginx@sha256:...` you always get exactly the same bytes, or an error.
? `docker pull` prints the digest at the end. `docker images` has an option to show it.
? `docker images --digests`
? It begins with **a1f808**. In Docker 29, the ID in `docker images` is the beginning of the same number.
~ ans 8397a0: That is nginx:1.27. The question is about nginx:1.27-alpine.
# Your own image
## commit > From container to image
Take the shortest way to an image of your own: start a container, change it, and freeze it. `docker cp` copies files between your computer and a container. nginx shows the files in `/usr/share/nginx/html`.
? Three steps: `docker run -d`, `docker cp`, `docker commit`.
? `docker cp ~/site/index.html NAME:/usr/share/nginx/html/`. After that, `docker commit NAME board:1.0`.
? `docker run -d --name tmp nginx:1.27-alpine`, `docker cp ~/site/index.html tmp:/usr/share/nginx/html/`, `docker commit tmp board:1.0`
! docker run -d --name tmp nginx:1.27-alpine
! docker cp ~/site/index.html tmp:/usr/share/nginx/html/
! docker commit tmp board:1.0
~ if image(board:1.0) && inimgLike(board:1.0, /usr/share/nginx/html/index.html, /Welcome to nginx/): The image still has the old page. Copy the file first, then commit again.
~ if image(board:latest) && noimage(board:1.0): Your image is called board:latest now. Add the tag: `docker tag board board:1.0`.
## tag > The name of an image
The name decides where an image belongs. For another registry, it needs the address of the registry in front. `docker tag` adds a name, and copies nothing.
? First the name that exists, then the new one.
? The new name has three parts: registry, name, tag.
? `docker tag board:1.0 registry.harbourline.lab/board:1.0`
! docker tag board:1.0 registry.harbourline.lab/board:1.0
## push > Publish an image
Now upload it. The registry wants to know who you are. Your user is learner, your password is shellschool. docker sends only the layers that the registry does not have yet.
? Two commands: login with the address of the registry, then push with the full name.
? `docker login registry.harbourline.lab`, and answer the questions.
? `docker login registry.harbourline.lab -u learner`, then `docker push registry.harbourline.lab/board:1.0`
! docker login registry.harbourline.lab -u learner
! docker push registry.harbourline.lab/board:1.0
~ cmd /^docker push board/: This name has no registry in it, so docker wants to send it to Docker Hub. Use the full name.
~ cmd /^docker login *$/: Without an address, this logs you in to Docker Hub. Add `registry.harbourline.lab`.
~ prog docker
# What docker remembers
## creds > Publish an image
docker has stored your login, and warned you about it. Is it encrypted? The value looks strange, but it is only base64, a way to write bytes with letters.
? `cat ~/.docker/config.json`, and copy the value behind auth.
? `echo VALUE | base64 -d` decodes it.
? It says **learner:shellschool**. Whoever reads this file has your password.
~ ans shellschool: That is the password. The decoded text has the user name in front, with a colon.
## logout > Publish an image
Attackers look for this file first, because it opens the door to all images of a company. On a computer that others use, do not leave it there.
? There is a command for the way back.
? It needs the same address as the login.
? `docker logout registry.harbourline.lab`
! docker logout registry.harbourline.lab
~ cmd /^docker logout *$/: This logs you out from Docker Hub only. Add the address of our registry.
~ cmd /^rm .*config\.json/: That removes the password, and all other settings with it. Better: `docker logout registry.harbourline.lab`.
## save > Publish an image
Not every computer reaches a registry. An image can also travel as a file, on a USB stick for example. The archive contains all layers, with everything that is in them.
? The command is `docker save`. It needs to know the file.
? The option for the file is `-o`.
? `docker save -o ~/board.tar board:1.0`
! docker save -o ~/board.tar board:1.0
~ cmd /^docker export/: `export` writes the files of a container, without history and settings. For an image, use `docker save`.
# Clean up
## rmi > Clean up
`nginx:1.16` is from 2019. Before you delete something, docker checks whether a container still needs it, and refuses if so.
? `docker rmi nginx:1.16` shows an ID. `docker ps -a` shows which name belongs to it.
? Look for nginx:1.16 in the column IMAGE.
? The container is called **old-proxy**.
## prune > Clean up
Now in the right order: first the container, then the images. If you use `docker image prune -a`, all images without a container are gone, also the ones that you wanted to keep.
? The container is running, so removing it needs force.
? Then `docker rmi` with both images.
? `docker rm -f old-proxy`, `docker rmi nginx:1.16 alpine:3.12`
! docker rm -f old-proxy
! docker rmi nginx:1.16 alpine:3.12
~ if nobox(old-proxy) && image(nginx:1.16): The container is gone, so the image can go now, too: `docker rmi nginx:1.16`.
