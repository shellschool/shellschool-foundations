# See what runs
## st > Read the status
A **service** is a program that works in the background. `systemctl status` shows if it runs, since when, and what it said last. You do not need `sudo` to look.
? The command to control services is `systemctl`. One of its words shows the state.
? Write `systemctl status` and then the name of the service.
? Type `systemctl status nginx`. Look for the green words **active (running)**.
! systemctl status nginx
~ cmd /^service nginx status/: That is the older command, and it works. Now try the modern one: `systemctl status nginx`.
~ prog systemctl
## failed > What a service is
A service that stopped with an error is called **failed**. systemd keeps a list of them. This is the first thing to check on any server.
? `systemctl` can list only what is broken. The option is one plain word.
? Type `systemctl --failed`. The name is at the start of the red line.
? It is **berth-board**. The board in the hall is dark because of it.
~ ans nginx: That one is running. Type `systemctl --failed`.
~ ans fax-gateway: It is old, but it runs. Type `systemctl --failed`.
## boot > Start, stop and boot
Running now and starting at boot are two different things. A service can run today and be gone after the next restart. `is-enabled` tells you which ones come back.
? Ask systemd: "is it enabled?" You can give several names at once.
? `systemctl is-enabled cron ssh report-mailer nginx` prints one word for each, in the same order.
? The third answer is "disabled", so it is **report-mailer**.
~ ans nginx: That one says enabled. Compare the order of the names with the order of the answers.
~ ans cron: That one says enabled. Compare the order of the names with the order of the answers.
~ ans ssh: That one says enabled. Compare the order of the names with the order of the answers.
# Repair what is broken
## why > Why did it fail?
Everything that a service prints goes into the **journal**. `journalctl -u` shows the lines of one service. The program usually says itself what is wrong.
? The reason is in the log of the service, not in the list of failed services.
? `journalctl -u berth-board -n 20` shows the last 20 lines. Look for the word FATAL.
? It cannot open **/etc/berth-board/board.conf**.
~ ans /opt/berth-board/board: That is the program, and it exists. Look for the line that says FATAL.
~ ans /etc/berth-board/board.conf.example: That one exists. Which name does the program look for?
## fix > Why did it fail?
Many programs come with an example of their settings. You copy it to the real name and adjust it. The folder `/etc` belongs to root, so you need `sudo`.
? Look into the folder first: `ls /etc/berth-board`.
? Copy `board.conf.example` to `board.conf`, with `sudo cp`. Then start the service.
? `sudo cp /etc/berth-board/board.conf.example /etc/berth-board/board.conf`, then `sudo systemctl start berth-board`. The password is `shellschool`.
! sudo cp /etc/berth-board/board.conf.example /etc/berth-board/board.conf
! sudo systemctl start berth-board
~ if exists(/etc/berth-board/board.conf) && !active(berth-board): The file is there now. Start the service with `sudo systemctl start berth-board`.
~ cmd /^cp .*board/: `/etc` belongs to root. Put `sudo` in front.
~ cmd /systemctl (re)?start berth/: It still fails. Check with `systemctl status berth-board`: the file is not there yet.
## test > Start, stop and boot
A web server with a broken configuration does not come back after a restart. So you **test** first. `sudo nginx -t` names the file and the line. Then `reload` takes the new settings without a break.
? Run `sudo nginx -t` and read the line that it complains about. The mistake is often one line earlier.
? In nginx, every setting ends with a semicolon. Open the file with `sudo nano /etc/nginx/sites-available/berths` and look at `server_name`.
? Add `;` after `berths.harbourline.lab`, save, run `sudo nginx -t` again, then `sudo systemctl reload nginx`.
! sudo sed -i 's/harbourline.lab$/harbourline.lab;/' /etc/nginx/sites-available/berths
! sudo nginx -t
! sudo systemctl reload nginx
~ if nginx-test == bad && !has(/etc/nginx/sites-available/berths, /server_name[^;]*;/): nginx found a mistake near line 4. Look at the end of the line before it: `server_name` needs a semicolon.
~ if has(/etc/nginx/sites-available/berths, /server_name[^;]*;/) && nginx-test != ok: The semicolon is there. Test again with `sudo nginx -t`.
~ if nginx-test == ok && has(/etc/nginx/sites-available/berths, /server_name[^;]*;/): The test is fine. Now load it: `sudo systemctl reload nginx`.
~ cmd /^nginx -t/: Only root can test it. Put `sudo` in front.
~ cmd /systemctl restart nginx/: That works, but it cuts off everyone for a moment. The task asks for `reload`.
# Decide what starts
## enable > Start, stop and boot
`enable` makes a link that systemd follows at every boot. It does not start the service now. This one is already running, so that is all it needs.
? You are looking for the opposite of "disabled".
? `sudo systemctl enable` and the name of the service.
? Type `sudo systemctl enable report-mailer`. It prints the link that it made.
! sudo systemctl enable report-mailer
~ cmd /^systemctl enable/: This changes the system, so it needs `sudo`.
~ cmd /systemctl (re)?start report/: It was already running. This task is about the next boot: use `enable`.
## stop > Start, stop and boot
Every service that nobody needs is one more door for an attacker. `disable` keeps it from starting at boot, and `--now` stops it at the same time.
? There are two parts: stop it now, and do not start it at boot.
? You can do both with `disable` and the option `--now`.
? Type `sudo systemctl disable --now fax-gateway`.
! sudo systemctl disable --now fax-gateway
~ if !active(fax-gateway) && enabled(fax-gateway): It is stopped, but it would come back after a restart. Use `sudo systemctl disable fax-gateway` as well.
~ if active(fax-gateway) && !enabled(fax-gateway): It will not start at boot any more, but it is still running. Stop it too.
## mask > Start, stop and boot
A disabled service can still be started by hand, or by another service. `mask` links it to `/dev/null`, so that nothing can start it. `unmask` takes that back.
? There is a stronger word than `disable`. It hides the service from everything.
? The word is `mask`.
? Type `sudo systemctl mask fax-gateway`. Try to start it afterwards, and see what happens.
! sudo systemctl mask fax-gateway
~ cmd /^systemctl mask/: This changes the system, so it needs `sudo`.
# Make your own service
## unit > Write a unit file
A **unit file** tells systemd what to start and how. It has three parts: `[Unit]` describes it, `[Service]` says what to run and as whom, and `[Install]` says when. The lesson has a complete example.
? Open the new file with `sudo nano /etc/systemd/system/tide-watch.service`. You need three headings in square brackets.
? Under `[Service]` write `User=tide`, `ExecStart=/opt/tide-watch/tide-watch.sh` and `Restart=always`. Under `[Install]` write `WantedBy=multi-user.target`.
? The file, line by line: `[Unit]`, `Description=Tide watch`, `[Service]`, `User=tide`, `ExecStart=/opt/tide-watch/tide-watch.sh`, `Restart=always`, `[Install]`, `WantedBy=multi-user.target`. Save with Ctrl+O and Enter, leave with Ctrl+X.
! printf '[Unit]\nDescription=Tide watch\n\n[Service]\nUser=tide\nExecStart=/opt/tide-watch/tide-watch.sh\nRestart=always\n\n[Install]\nWantedBy=multi-user.target\n' | sudo tee /etc/systemd/system/tide-watch.service
~ if exists(/etc/systemd/system/tide-watch.service) && !has(/etc/systemd/system/tide-watch.service, /^\s*User=tide\s*$/m): The file is there, but it does not say who runs it. Add `User=tide` under `[Service]`.
~ if exists(/etc/systemd/system/tide-watch.service) && !has(/etc/systemd/system/tide-watch.service, /ExecStart=\/opt/): The file is there, but `ExecStart=` with the full path is missing.
~ if exists(/etc/systemd/system/tide-watch.service) && !has(/etc/systemd/system/tide-watch.service, /Restart=always/): Nearly. Add `Restart=always` under `[Service]`.
~ if exists(/etc/systemd/system/tide-watch.service) && !has(/etc/systemd/system/tide-watch.service, /WantedBy=multi-user\.target/): Nearly. `[Install]` needs `WantedBy=multi-user.target`, or it cannot be enabled.
~ cmd /^nano .*systemd/: That folder belongs to root. Open the file with `sudo nano`.
## run > Write a unit file
systemd keeps its own copy of all unit files. `daemon-reload` makes it read them again. After that, `enable --now` starts your service and also plans it for every boot.
? First let systemd read your new file. Then start and enable it with one command.
? `sudo systemctl daemon-reload` comes first. Then `enable` with the option that also starts it.
? `sudo systemctl daemon-reload`, then `sudo systemctl enable --now tide-watch`. Check with `systemctl status tide-watch`.
! sudo systemctl daemon-reload
! sudo systemctl enable --now tide-watch
~ if active(tide-watch) && !enabled(tide-watch): It runs, but only until the next restart. Enable it too.
~ if enabled(tide-watch) && !active(tide-watch): It will start at boot, but it does not run now. Start it too.
~ if failed(tide-watch): It failed. `systemctl status tide-watch` shows why. Check the path and the user in your file.
## kill > Write a unit file
`Restart=always` means that systemd brings the program back, whatever happens. The only way to believe that is to try it.
? Find its process first: `pgrep -a tide-watch`, or read the Main PID in the status.
? End it the hard way, with signal 9. `pkill -9` works by name, and it needs `sudo`.
? Type `sudo pkill -9 tide-watch`, wait a second, then type `systemctl status tide-watch`. The PID is new.
! sudo pkill -9 tide-watch
~ cmd /^p?kill .*(tide|\d)/: It belongs to another user, so you need `sudo`.
~ cmd /systemctl stop tide/: A normal stop is not a crash, so it stays down. Start it again, then kill its process.
~ if !active(tide-watch): It is not running at the moment. Start it with `sudo systemctl start tide-watch`.
## drop > Change a unit safely
This unit came with a package. If you change the original, the next update overwrites your work. `systemctl edit` makes a small extra file, and only the lines in it are different.
? Use `sudo systemctl edit harbour-sync`. It opens an editor. Write between the comments.
? A drop-in needs the heading as well. So two lines: `[Service]` and then the setting.
? `sudo systemctl edit harbour-sync`, write `[Service]` and below it `RestartSec=30`, then Ctrl+O, Enter, Ctrl+X. `systemctl cat harbour-sync` shows both files.
~ if exists(/etc/systemd/system/harbour-sync.service.d/override.conf) && !has(/etc/systemd/system/harbour-sync.service.d/override.conf, /\[Service\]/): The heading `[Service]` is missing above your line.
~ cmd /nano .*\/usr\/lib\/systemd/: That is the original file. Leave it alone, and use `sudo systemctl edit harbour-sync`.
~ cmd /^systemctl edit/: This changes the system, so it needs `sudo`.
