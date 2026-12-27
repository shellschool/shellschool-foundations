# Archives, packages and the network

Pack and unpack anything, install software safely, and move data between machines.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/02-linux-101/12-archives-packages-network) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Pack and unpack

### 1. Pack the folder `project` into `project.tar.gz`

`tar` puts a whole folder into one file, and gzip makes it smaller. The letters are a sentence: **c**reate, **z**ip, **f**ile. Write the archive first and the folder after it.

```
tar -czf project.tar.gz project
```

### 2. List what is inside without unpacking it

Change the **c** to **t** and tar shows the table of contents. Nothing gets written, so it is safe with an archive from a stranger.

```
tar -tzf project.tar.gz
```

### 3. Unpack it into a new folder called `restored`

**x** extracts. It unpacks into the folder you are in, unless you add `-C` and another folder.

```
mkdir restored
tar -xzf project.tar.gz -C restored
```

### 4. Compress a copy of `notes.txt` with `gzip`, and read it with `zcat` without unpacking

`gzip` works on one file and replaces it with a smaller one that ends in .gz. Old logs are often stored like this. `zcat` reads them directly.

```
cp notes.txt n.txt
gzip n.txt
zcat n.txt.gz
```

## Install software

### 5. Update the package list and install `htop`

On Ubuntu, software comes from a trusted, signed collection. `apt update` fetches the list of what is available, and `apt install` gets a package. Both change the system, so they need `sudo`.

```
sudo apt update
sudo apt install -y htop
```

## Look at the network

### 6. What is this computer's address on `eth0`?

A computer can have several network cards. `lo` is a loop back to itself, and `eth0` is the real one. The address is on the line that starts with `inet`.

- Type `ip a`. Ignore the part about `lo`.
- Under `eth0`, find the line that begins with `inet`. The part after the slash is the size of the network.

**Answer:** `10.20.4.17`

### 7. One service listens only on this computer itself, not on the network. Which port?

A **port** is a numbered door, and a service waits behind it. `ss -tln` lists the open ones. `0.0.0.0` means anybody may knock, and `127.0.0.1` means only this computer.

- List the services that wait for connections: `ss -tln`.
- Look at the column Local Address. Most say 0.0.0.0. One says 127.0.0.1.

**Answer:** `8712`

### 8. Which address does `web01.harbourline.lab` have?

**DNS** is the phone book of the network: it turns names into addresses. `dig +short name` prints only the answer.

- You need a command that asks DNS.
- `dig +short` and the name prints just the address.

**Answer:** `10.20.4.20`

### 9. Ask the API for its status. Which depot is degraded?

`curl` fetches a web address and prints what comes back. An **API** answers in a format for programs, usually JSON: names and values in braces.

- Fetch the address and read what comes back.
- `curl http://api.harbourline.lab/v2/status`. In the answer, look for the part called "depots".

**Answer:** `east`

### 10. Download `http://intranet.harbourline.lab/tools/checklist.txt`

`wget` saves what it downloads as a file, with the same name as on the server. Read a download before you use it, especially a script.

```
wget http://intranet.harbourline.lab/tools/checklist.txt
```

## Work on another computer

### 11. Log in to `backup01` with ssh, look at `/backups`, and come back

`ssh` opens a shell on another computer, and everything in between is encrypted. The first time, it shows the server's fingerprint and asks you to confirm. Watch the prompt: the name changes.

```
ssh learner@backup01
ls /backups
exit
```

### 12. Copy `project.tar.gz` to your home on `backup01`

`scp` copies files over ssh. The colon after the computer's name is what makes it another computer. Nothing after the colon means your home there.

```
scp project.tar.gz learner@backup01:
```
