# Write a Dockerfile

A recipe for an image. Write one, make it fast and small, keep secrets out of it, and read the errors when it fails.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/07-virtualisation/07-dockerfile) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## From a folder to an image

### 1. Write `~/board/Dockerfile`: start from `python:3.12-slim`, work in `/app`, copy everything, install `requirements.txt` with pip, and start `python app.py`

The Dockerfile says how the image is made. Each line is one step. The program needs Python, the package flask from `requirements.txt`, and its own files. At the end stands the command that a container will start.

```
printf 'FROM python:3.12-slim\nWORKDIR /app\nCOPY . .\nRUN pip install --no-cache-dir -r requirements.txt\nCMD ["python", "app.py"]\n' > ~/board/Dockerfile
```

### 2. Build it, and call the image `board:1`

Now the builder reads the recipe and runs it step by step. It gets all files of the folder that you name at the end. This folder is the **context**.

```
docker build -t board:1 ~/board
```

### 3. Start a container `board` from it on port 8000 of files01, and open the page with `curl`

An image proves nothing until it runs. The program listens on port 8000.

```
docker run -d --name board -p 8000:8000 board:1
curl localhost:8000
```

## Clean and fast

### 4. Martin had a file `.env` in the folder. Look into your image: which password has everybody now who can pull it?

`COPY . .` has copied the whole folder. Really the whole folder, with files that begin with a dot. An image is often read by many more people than the server itself.

- Start a container from your image, only to look around in it.
- `docker run --rm board:1 ls -a`, and then `cat` for the interesting file.

**Answer:** `anchor-rope-61`

### 5. Keep `.env` out of the image with a file `~/board/.dockerignore`, and build `board:2`

Removing the file in a later step would not help, because it stays in the layer below. It must not get in at all. `.dockerignore` lists what the builder never sees.

```
printf '.env\nnotes.txt\n' > ~/board/.dockerignore
docker build -t board:2 ~/board
```

### 6. Every small change installs flask again. Copy `requirements.txt` and install first, then copy the rest. Build `board:3`

Docker remembers the result of every step. But if one step has changed, all steps after it run again. At the moment `COPY . .` stands before pip. So each change of a comma installs all packages again.

```
printf 'FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nCMD ["python", "app.py"]\n' > ~/board/Dockerfile
docker build -t board:3 ~/board
```

### 7. Change `version 1` to `version 2` in `app.py`, and build `board:4`. Which word stands in front of the step with pip now?

Now see what you have won. Change something in the code, build again, and watch the steps.

- `nano ~/board/app.py`, or `sed -i 's/version 1/version 2/' ~/board/app.py`
- Then `docker build -t board:4 ~/board`. Look at the line with `RUN pip install`.

**Answer:** `cached`

### 8. The program runs as root. Let it run as the user `nobody`, and note its port 8000 with `EXPOSE`. Build `board:5`

Without another line, everything runs as root, also your program. It does not need that. Nearly every base image has the user `nobody`, who may do almost nothing. `EXPOSE` is a note for people and tools about the port.

```
printf 'FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nEXPOSE 8000\nUSER nobody\nCMD ["python", "app.py"]\n' > ~/board/Dockerfile
docker build -t board:5 ~/board
```

### 9. Replace the container `board` by one from `board:5`. Who runs the program now? Check with `docker exec board id`

An image does not change containers that are running. The old container still uses `board:1`, with root and with the password. Replace it, and check who is in it.

```
docker rm -f board
docker run -d --name board -p 8000:8000 board:5
docker exec board id
```

## Repair what others wrote

### 10. Now `~/tide`. Its Dockerfile has a mistake. Read the error, repair it, and build `tide:1`

Somebody wrote this Dockerfile in a hurry. The builder tells you the line and even has an idea what was meant. Get used to reading these messages: they are better than their reputation.

```
sed -i 's/COPPY/COPY/' ~/tide/Dockerfile
docker build -t tide:1 ~/tide
```

### 11. `docker run --rm tide:1` still fails. Repair that as well, and build again, until it prints the tide

The container does not start: `executable file not found in $PATH`. But the file is there! The builder has copied it with its rights, and files that may not be executed are skipped in the search. You can repair the file, or the recipe.

```
chmod +x ~/tide/tide.sh
docker build -t tide:1 ~/tide
docker run --rm tide:1
```

## Ship only the result

### 12. `~/pilot` is a program in Go. Its image contains the whole compiler. Build it in two stages, so that `pilot:2` is smaller than 25 MB

The program in Go is about 9 MB. The image is more than 300 MB, because the compiler, its sources and its cache are in there, too. In a second stage, you begin again with a small base, and take over only the finished program.

```
printf 'FROM golang:1.23-alpine AS build\nWORKDIR /src\nCOPY . .\nRUN go build -o /pilot .\n\nFROM alpine:3.20\nCOPY --from=build /pilot /pilot\nUSER nobody\nCMD ["/pilot"]\n' > ~/pilot/Dockerfile
docker build -t pilot:2 ~/pilot
```
