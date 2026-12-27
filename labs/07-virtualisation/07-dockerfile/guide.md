# From a folder to an image
## write > A recipe for an image
The Dockerfile says how the image is made. Each line is one step. The program needs Python, the package flask from `requirements.txt`, and its own files. At the end stands the command that a container will start.
? Use `nano ~/board/Dockerfile`, or the Text Editor. The name has a big D and no ending.
? Five lines: FROM, WORKDIR, COPY, RUN, CMD. The lesson has an example that fits.
? `FROM python:3.12-slim`, `WORKDIR /app`, `COPY . .`, `RUN pip install --no-cache-dir -r requirements.txt`, `CMD ["python", "app.py"]`, each on its own line.
! printf 'FROM python:3.12-slim\nWORKDIR /app\nCOPY . .\nRUN pip install --no-cache-dir -r requirements.txt\nCMD ["python", "app.py"]\n' > ~/board/Dockerfile
~ if has(/home/learner/board/Dockerfile, /^FROM/m) && !has(/home/learner/board/Dockerfile, /^WORKDIR\s+\/app/m): The folder is missing: `WORKDIR /app`.
~ if has(/home/learner/board/Dockerfile, /^FROM/m) && !has(/home/learner/board/Dockerfile, /pip.*install/): The package flask has to be installed: `RUN pip install -r requirements.txt`.
~ if has(/home/learner/board/Dockerfile, /^FROM/m) && !has(/home/learner/board/Dockerfile, /^CMD/m): The last line is missing. What should a container start? `CMD ["python", "app.py"]`
~ if exists(/home/learner/board/dockerfile): The file must be called `Dockerfile`, with a big D.
## build > Build
Now the builder reads the recipe and runs it step by step. It gets all files of the folder that you name at the end. This folder is the **context**.
? You need the option for the name, and the folder.
? If you are in the folder, it is only a dot. Do not forget it.
? `cd ~/board`, then `docker build -t board:1 .`
! docker build -t board:1 ~/board
~ if build-failed: The build has failed. Read the last line of the output. It names the problem, and above it you see the line of your Dockerfile.
~ cmd /^docker build -t \S+ *$/: The folder is missing. Put a dot at the end for the folder that you are in.
## run > Build
An image proves nothing until it runs. The program listens on port 8000.
? As in lab 5: `-d`, `--name`, `-p`.
? `docker run -d --name board -p 8000:8000 board:1`
? After that: `curl localhost:8000`
! docker run -d --name board -p 8000:8000 board:1
! curl localhost:8000
~ if box(board) && !running(board): The container has stopped. `docker logs board` says why. Remove it, repair, build, and try again.
~ if running(board) && !web: It runs. Now open the page: `curl localhost:8000`.
# Clean and fast
## secret > Keep things out
`COPY . .` has copied the whole folder. Really the whole folder, with files that begin with a dot. An image is often read by many more people than the server itself.
? Start a container from your image, only to look around in it.
? `docker run --rm board:1 ls -a`, and then `cat` for the interesting file.
? `docker run --rm board:1 cat .env` shows **anchor-Rope-61**.
~ ans db_password: That is the name of the variable. The password stands behind the equals sign.
## ignore > Keep things out
Removing the file in a later step would not help, because it stays in the layer below. It must not get in at all. `.dockerignore` lists what the builder never sees.
? The file lies next to the Dockerfile. One name for each line.
? Write `.env` into it. The notes of Martin may stay outside, too.
? `echo .env > ~/board/.dockerignore`, then `docker build -t board:2 ~/board`
! printf '.env\nnotes.txt\n' > ~/board/.dockerignore
! docker build -t board:2 ~/board
~ if image(board:2) && !notinimg(board:2, /app/.env): The file is still in board:2. Is `.dockerignore` in ~/board, and does it contain `.env`? Then build again.
~ if has(/home/learner/board/.dockerignore, /\.env/) && noimage(board:2): The list is right. Now build `board:2`.
## order > Use the cache
Docker remembers the result of every step. But if one step has changed, all steps after it run again. At the moment `COPY . .` stands before pip. So each change of a comma installs all packages again.
? The packages depend on one file only. Copy this one first.
? The order is: `COPY requirements.txt .`, then `RUN pip install`, then `COPY . .`
? Change the Dockerfile so that `COPY requirements.txt .` and the RUN line stand above `COPY . .`, and build with `docker build -t board:3 ~/board`.
! printf 'FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nCMD ["python", "app.py"]\n' > ~/board/Dockerfile
! docker build -t board:3 ~/board
~ if build-failed ~ /requirements/: pip did not find the file. `COPY requirements.txt .` has to come before the RUN line.
~ if image(board:3) && !imgLike(board:3, History, /requirements\.txt[\s\S]*pip/): In board:3 the order is still the old one. Compare with the lesson, and build again.
## cached > Use the cache
Now see what you have won. Change something in the code, build again, and watch the steps.
? `nano ~/board/app.py`, or `sed -i 's/version 1/version 2/' ~/board/app.py`
? Then `docker build -t board:4 ~/board`. Look at the line with `RUN pip install`.
? The word is **CACHED**. Only the last COPY ran again.
~ ans run: That is the instruction itself. What stands in front of the number of the step?
## user > Not as root
Without another line, everything runs as root, also your program. It does not need that. Nearly every base image has the user `nobody`, who may do almost nothing. `EXPOSE` is a note for people and tools about the port.
? Both lines belong near the end, after the installation.
? `EXPOSE 8000` and `USER nobody`, before the CMD line.
? Add both lines, and `docker build -t board:5 ~/board`
! printf 'FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nEXPOSE 8000\nUSER nobody\nCMD ["python", "app.py"]\n' > ~/board/Dockerfile
! docker build -t board:5 ~/board
~ if build-failed ~ /pip/: If USER stands before pip, nobody may not install anything. Move USER down.
~ if image(board:5) && !imgLike(board:5, Config.ExposedPorts, /8000/): The user is right. The note about the port is missing: `EXPOSE 8000`.
## health > Not as root
An image does not change containers that are running. The old container still uses `board:1`, with root and with the password. Replace it, and check who is in it.
? The name and the port are taken, until the old one is gone.
? `docker rm -f board`, then the same `docker run` with `board:5`.
? `docker rm -f board`, `docker run -d --name board -p 8000:8000 board:5`, `docker exec board id`
! docker rm -f board
! docker run -d --name board -p 8000:8000 board:5
! docker exec board id
~ if running(board) && boxLike(board, Config.Image, /board:[1-4]$/): This container still comes from an older image. Remove it, and start one from `board:5`.
~ if running(board) && boxLike(board, Config.Image, /board:5/): The new one is running. Now ask who runs in it: `docker exec board id`.
# Repair what others wrote
## typo > Build
Somebody wrote this Dockerfile in a hurry. The builder tells you the line and even has an idea what was meant. Get used to reading these messages: they are better than their reputation.
? Try to build it first: `docker build -t tide:1 ~/tide`
? Line 3: unknown instruction. Correct the word in the Dockerfile.
? COPPY must be **COPY**. Then build again.
! sed -i 's/COPPY/COPY/' ~/tide/Dockerfile
! docker build -t tide:1 ~/tide
~ if build-failed ~ /unknown instruction/: The message names the line and the word. Did you mean COPY?
## exec > Not as root
The container does not start: `executable file not found in $PATH`. But the file is there! The builder has copied it with its rights, and files that may not be executed are skipped in the search. You can repair the file, or the recipe.
? `ls -l ~/tide` shows the rights of the script. An x is missing.
? `chmod +x ~/tide/tide.sh`, build again, run again. Or use `COPY --chmod=755` in the Dockerfile.
? `chmod +x ~/tide/tide.sh`, `docker build -t tide:1 ~/tide`, `docker run --rm tide:1`
! chmod +x ~/tide/tide.sh
! docker build -t tide:1 ~/tide
! docker run --rm tide:1
~ if mode(/home/learner/tide/tide.sh, 755): The file is right now. But the image still has the old copy. Build again, then run.
~ cmd /docker run (?!.*--rm).*tide/: The file is in the right folder. Look at its rights: `docker run --rm tide:1 ls -l /usr/local/bin`.
# Ship only the result
## multi > Two stages
The program in Go is about 9 MB. The image is more than 300 MB, because the compiler, its sources and its cache are in there, too. In a second stage, you begin again with a small base, and take over only the finished program.
? Give the first stage a name: `FROM golang:1.23-alpine AS build`. Then write a second FROM.
? `COPY --from=build /pilot /pilot` fetches the result from the first stage. CMD belongs into the second stage.
? Add at the end `FROM alpine:3.20`, `COPY --from=build /pilot /pilot`, `USER nobody`, `CMD ["/pilot"]`. Then `docker build -t pilot:2 ~/pilot`
! printf 'FROM golang:1.23-alpine AS build\nWORKDIR /src\nCOPY . .\nRUN go build -o /pilot .\n\nFROM alpine:3.20\nCOPY --from=build /pilot /pilot\nUSER nobody\nCMD ["/pilot"]\n' > ~/pilot/Dockerfile
! docker build -t pilot:2 ~/pilot
~ if image(pilot:2) && !imgmb(pilot:2, 25): pilot:2 still contains the compiler. The last stage must begin with a small base, and copy only `/pilot` from the first one.
~ if image(pilot:1) && noimage(pilot:2): Good, that is the large one for comparison. Now two stages, and the name pilot:2.
