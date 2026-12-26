# Services that stay up

## What you'll learn
- How to see what runs on a server
- How to find out why something stopped
- How to decide what starts at boot
- How to turn a script into a service

## What a service is
A **service** is a program that works in the background: a web server, a scheduler, a database. On most Linux systems, **systemd** starts them, watches them and restarts them. It is process number 1, the first program after the kernel.

You talk to it with `systemctl`. Reading is allowed for everyone. Changing something needs `sudo`.

| Command | Does |
|---|---|
| `systemctl status nginx` | State, main process and the last log lines |
| `systemctl list-units --type=service` | Every service that is loaded |
| `systemctl --failed` | Only what is broken |
| `systemctl is-active nginx` | One word, good for scripts |
| `systemctl cat nginx` | The unit file, with all changes |
| `systemctl show nginx -p MainPID` | One single property |

## Read the status
```
● nginx.service - A high performance web server
     Loaded: loaded (/usr/lib/systemd/system/nginx.service; enabled; preset: enabled)
     Active: active (running) since Thu 2026-10-08 03:02:13 UTC; 1 month ago
   Main PID: 934 (nginx)
```

| Line | Tells you |
|---|---|
| Loaded | Where the unit file is, and if it starts at boot (`enabled`) |
| Active | What it does now, and since when |
| Main PID | The process that systemd watches |
| The lines at the end | What it said last. Often the reason is already here |

`active (running)` is good. `inactive (dead)` means it was stopped. `failed` means it stopped by itself, with an error. `activating` for a long time means that it keeps trying.

## Why did it fail?
1. `systemctl status name` shows the exit code and the last lines.
2. `journalctl -u name -n 50` shows more.
3. `journalctl -xeu name` jumps to the end and adds explanations.

Typical exit codes from systemd itself:

| Status | Means |
|---|---|
| `203/EXEC` | The program was not found, or is not executable |
| `217/USER` | The account in `User=` does not exist |
| `200/CHDIR` | The folder in `WorkingDirectory=` does not exist |
| `1/FAILURE` | The program itself gave up. Read its log |

After five quick failures, systemd stops trying and writes **Start request repeated too quickly**. Fix the cause, then start it again.

## Start, stop and boot
| Command | Now | At boot |
|---|---|---|
| `start`, `stop`, `restart` | yes | no |
| `reload` | reads its settings again, without a break | no |
| `enable`, `disable` | no | yes |
| `enable --now`, `disable --now` | yes | yes |
| `mask`, `unmask` | cannot be started at all | cannot be started at all |

`enable` only makes a link in `/etc/systemd/system/multi-user.target.wants`. `mask` links the unit to `/dev/null`.

Programs such as nginx and sshd can check their own settings: `sudo nginx -t`, `sudo sshd -t`. **Test first, then reload.** A running service keeps its old settings if the new ones are broken. After a restart, it stays down.

## Write a unit file
Your own units go to `/etc/systemd/system`. Units from packages are in `/usr/lib/systemd/system`, and you leave those alone.

```
[Unit]
Description=Watches the tide sensor
After=network-online.target

[Service]
User=tide
ExecStart=/opt/tide-watch/tide-watch.sh
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

| Setting | Means |
|---|---|
| `After=` | Start later than this one |
| `Requires=`, `Wants=` | Needs it, or would like it |
| `Type=simple` | The program stays in the foreground. This is the default |
| `Type=oneshot` | It does one thing and ends, like a backup |
| `User=` | Never run as root without a reason |
| `Restart=` | `no`, `on-failure` or `always` |
| `Environment=`, `EnvironmentFile=` | Settings for the program |
| `WantedBy=multi-user.target` | Start with a normal boot |

The path in `ExecStart=` must be complete. Then:

1. `sudo systemctl daemon-reload` makes systemd read the files again.
2. `systemd-analyze verify file` finds typing mistakes.
3. `sudo systemctl enable --now name`

## Change a unit safely
A package update would overwrite your changes. So do not edit the original. `sudo systemctl edit name` opens an empty file, a **drop-in**. Only the lines that you write there are different. It is saved as `/etc/systemd/system/name.service.d/override.conf`.

To replace a list such as `ExecStart=`, first write it empty, then with the new value.

## Harden a service
| Line in `[Service]` | Protects |
|---|---|
| `NoNewPrivileges=yes` | It can never become more powerful |
| `ProtectSystem=strict` | The system is read-only for it |
| `ProtectHome=yes` | It cannot see home folders |
| `PrivateTmp=yes` | It gets its own `/tmp` |

`systemd-analyze security name` on a real server gives each service a score. Attackers use services too, because a unit survives a restart. A unit file that nobody knows is a classic sign of a break-in.

## Walkthrough
1. `systemctl status nginx`, `q` if it fills the screen
2. `systemctl --failed`: berth-board
3. `systemctl is-enabled cron ssh report-mailer nginx`: the third is disabled
4. `journalctl -u berth-board -n 20`: `/etc/berth-board/board.conf` is missing
5. `cd /etc/berth-board`, `sudo cp board.conf.example board.conf`, `sudo systemctl start berth-board`
6. `sudo nginx -t` complains about line 4. The line above has no semicolon. Add it, test again, then `sudo systemctl reload nginx`
7. `sudo systemctl enable report-mailer`
8. `sudo systemctl disable --now fax-gateway`
9. `sudo systemctl mask fax-gateway`
10. `sudo nano /etc/systemd/system/tide-watch.service` with the lines from this lesson
11. `sudo systemctl daemon-reload`, `sudo systemctl enable --now tide-watch`
12. `sudo pkill -9 tide-watch`, then `systemctl status tide-watch`
13. `sudo systemctl edit harbour-sync`, write `[Service]` and `RestartSec=30`

## Further reading
- [systemd.service manual](https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html)
