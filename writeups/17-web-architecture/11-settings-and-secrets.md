# Environments, settings and secrets

An error page prints the password of the database for everybody. Switch it off, then follow the password through the whole server, change it without a long break, and make sure that the test system never touches real data.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/17-web-architecture/11-settings-and-secrets) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The page that talks too much

### 1. Open `https://moorings.harbourline.lab/prices`. The page breaks, and shows far too much. What is the **password** of the database?

Look at it like the customer did. A program that breaks should say sorry. This one empties its pockets on the table.

- Tidebrowser shows the page already. Scroll down to `Settings`.
- The password is part of the line `DATABASE_URL`, between the colon and the `@`.

**Answer:** `Slack-Water-31`

### 2. Switch `DEBUG` off, restart, and check that `/prices` now gives an error without any details

First stop the bleeding. The page itself may stay broken for the moment. What matters is that it says nothing more. The details are still in the log, where they belong.

```
sudo sed -i 's/^DEBUG=.*/DEBUG=off/' /etc/moorings/moorings.env
sudo systemctl restart moorings
curl -s https://moorings.harbourline.lab/prices
```

## Who can read it?

### 3. The visitor could read the settings. Who else? Look at the rights of `/etc/moorings/moorings.env`. Give them as a number

The settings also lie on the disk. Every user and every program on this server may try to open the file. The rights decide whether that works.

- `ls -l /etc/moorings/moorings.env`, or as a number with `stat`.
- `stat -c %a /etc/moorings/moorings.env`

**Answer:** `644`

### 4. Only root may write this file, and nobody outside root and the group `www-data` may read it

Three kinds of people: the owner, the group, all others. The program runs as `www-data`, so this group may read. All others have no business here. `600` would be enough, too: systemd reads the file as root before it starts the program.

```
sudo chmod 640 /etc/moorings/moorings.env
```

## Secrets in the code

### 5. Search the code below `/srv/moorings/app` for the word `PASSWORD`. Which file contains a real password?

Settings belong into the settings. But code is written in a hurry, and "I will change it later" is a famous last sentence. Search the code. It takes one command.

- `grep` can search a whole folder with `-r`, and `-n` shows the numbers of the lines.
- `grep -rn PASSWORD /srv/moorings/app`

**Answer:** `mail.py`

### 6. Move it out: the line in `mail.py` becomes `MAIL_PASSWORD = os.environ["MAIL_PASSWORD"]`, and the value goes into the settings file

Two steps. The code learns to ask the environment, and the value goes into the settings file. In real life you would also give the mail account a new password, because the old one is in the history of Git.

```
sudo sed -i 's/^MAIL_PASSWORD = .*/MAIL_PASSWORD = os.environ["MAIL_PASSWORD"]/' /srv/moorings/app/mail.py
echo 'MAIL_PASSWORD=Fog-Horn-58' | sudo tee -a /etc/moorings/moorings.env
```

## A new lock

### 7. The password of the database was public. It is worthless now. Give the role `moorings` a **new** one in the database

Now the more important part. You do not know who has read the page. So the old password must stop working. The database is the door, so begin there.

```
sudo -u postgres psql -c "ALTER ROLE moorings PASSWORD 'Low-Tide-9047'"
```

### 8. Moorings still knows the old one. Write the new password into `DATABASE_URL`, restart, and see the start page work

Load the start page. While old connections are open, it still works. At the next restart everything stops, perhaps at night, and nobody knows why. If you restarted Moorings since then, it fails at once. So finish it now.

```
sudo sed -i 's/Slack-Water-31/Low-Tide-9047/' /etc/moorings/moorings.env
sudo systemctl restart moorings
curl -I https://moorings.harbourline.lab/
```

### 9. `SECRET_KEY` was on the page as well. Make a new one with `openssl rand -hex 32`, and use it

With the `SECRET_KEY`, Moorings signs links. Whoever knows it can make links that look real. It does not open a door in another program, so here you only have to change one place.

```
sudo sed -i "s/^SECRET_KEY=.*/SECRET_KEY=$(openssl rand -hex 32)/" /etc/moorings/moorings.env
sudo systemctl restart moorings
```

### 10. Are there copies of the old password? Search `/etc`, `/srv` and `/var/backups` for `Slack-Water-31`. In which file is it still?

Secrets like to have children: a copy before a change, a backup, a note. The old password opens nothing now, so this copy is harmless. But next time you will want to know where to look.

- `sudo grep -rl Slack-Water-31 /etc /srv /var/backups`
- The option `-l` shows only the names of the files.

**Answer:** `/var/backups/moorings/moorings.env.2026-09-01`

## Test and production

### 11. `~/staging.env` is for the test system. One line leads straight to the real data. Let it use the database `harbour_test`

The test system uses the settings in your home folder. Compare them with the real ones. Everything looks like a test, except one line. A test that deletes all bookings would delete the real ones.

```
sed -i 's#/harbour$#/harbour_test#' ~/staging.env
```

### 12. New colleagues need to know which settings exist, but not the values. Write `~/moorings.env.example`, with all names and without any secret

The last piece. A colleague who starts a new system needs to know which settings there are. He does not need yours.

```
sudo sed 's/=.*/=/' /etc/moorings/moorings.env > ~/moorings.env.example
```
