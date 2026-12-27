# Services that stay up

Find out what runs on a server, repair what does not, and write a service of your own.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/03-linux-administration/01-services) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## See what runs

### 1. Look at the state of the web server, `nginx`

A **service** is a program that works in the background. `systemctl status` shows if it runs, since when, and what it said last. You do not need `sudo` to look.

```
systemctl status nginx
```

### 2. Which service on this server has failed?

A service that stopped with an error is called **failed**. systemd keeps a list of them. This is the first thing to check on any server.

- `systemctl` can list only what is broken. The option is one plain word.
- Type `systemctl --failed`. The name is at the start of the red line.

**Answer:** `berth-board`

### 3. Three of these start by themselves after a restart: `cron`, `ssh`, `report-mailer` and `nginx`. Which one does not?

Running now and starting at boot are two different things. A service can run today and be gone after the next restart. `is-enabled` tells you which ones come back.

- Ask systemd: "is it enabled?" You can give several names at once.
- `systemctl is-enabled cron ssh report-mailer nginx` prints one word for each, in the same order.

**Answer:** `report-mailer`

## Repair what is broken

### 4. Read the log of `berth-board`. Which file is it missing?

Everything that a service prints goes into the **journal**. `journalctl -u` shows the lines of one service. The program usually says itself what is wrong.

- The reason is in the log of the service, not in the list of failed services.
- `journalctl -u berth-board -n 20` shows the last 20 lines. Look for the word FATAL.

**Answer:** `/etc/berth-board/board.conf`

### 5. Give it that file, and start it

Many programs come with an example of their settings. You copy it to the real name and adjust it. The folder `/etc` belongs to root, so you need `sudo`.

```
sudo cp /etc/berth-board/board.conf.example /etc/berth-board/board.conf
sudo systemctl start berth-board
```

### 6. A colleague changed the `nginx` configuration and went on holiday. Test it, repair it, and load it without a restart

A web server with a broken configuration does not come back after a restart. So you **test** first. `sudo nginx -t` names the file and the line. Then `reload` takes the new settings without a break.

```
sudo sed -i 's/harbourline.lab$/harbourline.lab;/' /etc/nginx/sites-available/berths
sudo nginx -t
sudo systemctl reload nginx
```

## Decide what starts

### 7. Make sure `report-mailer` starts at every boot

`enable` makes a link that systemd follows at every boot. It does not start the service now. This one is already running, so that is all it needs.

```
sudo systemctl enable report-mailer
```

### 8. Nobody has sent a fax since 2019. Stop `fax-gateway`, and keep it from starting at boot

Every service that nobody needs is one more door for an attacker. `disable` keeps it from starting at boot, and `--now` stops it at the same time.

```
sudo systemctl disable --now fax-gateway
```

### 9. Block `fax-gateway` completely, so that nobody can start it by accident

A disabled service can still be started by hand, or by another service. `mask` links it to `/dev/null`, so that nothing can start it. `unmask` takes that back.

```
sudo systemctl mask fax-gateway
```

## Make your own service

### 10. Write `/etc/systemd/system/tide-watch.service`. It runs `/opt/tide-watch/tide-watch.sh` as the user `tide`, and always restarts

A **unit file** tells systemd what to start and how. It has three parts: `[Unit]` describes it, `[Service]` says what to run and as whom, and `[Install]` says when. The lesson has a complete example.

```
printf '[Unit]\nDescription=Tide watch\n\n[Service]\nUser=tide\nExecStart=/opt/tide-watch/tide-watch.sh\nRestart=always\n\n[Install]\nWantedBy=multi-user.target\n' | sudo tee /etc/systemd/system/tide-watch.service
```

### 11. Start your service now and at every boot

systemd keeps its own copy of all unit files. `daemon-reload` makes it read them again. After that, `enable --now` starts your service and also plans it for every boot.

```
sudo systemctl daemon-reload
sudo systemctl enable --now tide-watch
```

### 12. Kill its process, and watch it come back

`Restart=always` means that systemd brings the program back, whatever happens. The only way to believe that is to try it.

```
sudo pkill -9 tide-watch
```

### 13. Let `harbour-sync` wait 30 seconds before it restarts, without touching its original file

This unit came with a package. If you change the original, the next update overwrites your work. `systemctl edit` makes a small extra file, and only the lines in it are different.

- `sudo systemctl edit harbour-sync`, write `[Service]` and below it `RestartSec=30`, then Ctrl+O, Enter, Ctrl+X.
- `systemctl cat harbour-sync` shows both files.
