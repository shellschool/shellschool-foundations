# Your shell and your first scripts

Shape the shell to fit you, then write three small programs that do real work.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/02-linux-101/11-shell-and-scripts) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Variables

### 1. Store your favourite port in a variable called `PORT` and print it

A **variable** is a name for a value. Write `COLOUR=green` to set it, and `$COLOUR` to use it. No spaces around the `=`, or the shell thinks it is a command.

```
PORT=8443
echo $PORT
```

### 2. Which variable holds the list of folders the shell searches for programs?

The shell already uses many variables. One of them is a list of folders with colons in between. When you type `ls`, the shell looks for it in each folder of that list.

- Type `env` and look for a line with many folders and colons.
- It looks like /usr/local/bin:/usr/bin:/bin.

**Answer:** `PATH`

### 3. Make `PORT` visible to programs you start

A variable belongs to this shell only. `export` passes it on to every program you start from here. You give it the name, not the value.

```
export PORT
```

### 4. Run `ls /nope`, then print its exit code. What is it?

Every command ends with a number that you normally do not see: 0 for success, anything else for a problem. Scripts use it to decide what to do next. It is stored in `$?` until the next command.

- First run the command that fails. Then ask for its code straight away.
- The code is in the variable `$?`. If you run anything in between, it changes.

**Answer:** `2`

## Make it yours

### 5. Make an alias `logs` that goes to `/var/log`, and make it permanent

An **alias** is a short name for a longer command: `alias ll='ls -la'`. It is gone when you close the shell, unless it is written in `~/.bashrc`, which runs every time you open one.

```
echo "alias logs='cd /var/log'" >> ~/.bashrc
source ~/.bashrc
```

## Write programs

### 6. Write `hello.sh`. It should greet the name you give it, and you should be able to run it with `./hello.sh Mary`

A **script** is a text file with commands. The first line says which program should read it. Whatever you type after the script's name arrives as `$1`, `$2` and so on.

```
printf '#!/bin/bash\necho "Hello, $1"\n' > hello.sh
chmod +x hello.sh
./hello.sh Mary
```

### 7. Write `count.sh`. It should print how many reports in `reports` do not say `all quiet`

Anything you can type, a script can do. `grep -L` prints the names of files that do **not** contain a text, and you know how to count lines.

```
echo "grep -L 'all quiet' reports/*.txt | wc -l" > count.sh
bash count.sh
```

### 8. Write `check.sh`. It should ping every server in `servers.txt` once and print `up` or `down` for each

A **loop** does the same thing for each item in a list. `if` chooses what happens next. A command that works counts as true, so you can write `if ping -c 1 "$s" > /dev/null; then`.

```
printf 'for s in $(cat servers.txt); do\nif ping -c 1 $s > /dev/null; then echo "$s up"; else echo "$s down"; fi\ndone\n' > check.sh
bash check.sh
```

## Use them well

### 9. Run a script with `bash -x` to watch every step

When a script does something odd, let it show its work. With `-x`, bash prints each line just before it runs.

```
bash -x hello.sh Mary
```

### 10. Move `hello.sh` to `~/bin`, add that folder to `PATH`, and run `hello.sh` from anywhere

You had to type `./` because your folder is not in `PATH`. Add your own `bin` folder and your scripts work like any other command. Keep the old list, or `ls` will stop working.

```
mkdir -p bin
mv hello.sh bin/
export PATH="$HOME/bin:$PATH"
hello.sh Mary
```
