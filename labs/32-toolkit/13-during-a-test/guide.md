# The way out
## rate > Speed
The rules are short, and each line has a reason. Read them completely before every test, also when you know the client well.
? `cat rules.txt`
? Look at the line Speed.
? **30** requests in a second at most. And there is a second half of the sentence that will matter soon.
! cat rules.txt
## home > The right address
You sit at home. For the rest of the world, you have the address of your line at home, and the firewall of the client does not know it.
? Your firm has a small page that only prints your address. `curl -s` reads it.
? `curl -s https://ip.saltmarsh.example`
? It is **203.0.113.87**.
! curl -s https://ip.saltmarsh.example
~ ans 10.30.2.23: That is your address inside of your own network. The world sees another one.
~ ans 198.51.100.40: That is where you want to be. Ask what it is now.
## up > The right address
**WireGuard** builds a tunnel to your firm. The file with the settings is ready, and its name is the name of the tunnel.
? The command is `wg-quick up`, and it needs the rights of root.
? `sudo wg-quick up northpier`
! sudo wg-quick up northpier
~ cmd /^wg-quick/: "must be run as root": put `sudo` in front.
~ cmd /wg-quick up wg0/: The file is called `northpier.conf`, so the tunnel is called `northpier`.
~ if tried(/tidescan/): Not yet. First the tunnel, then the proof, then the scan.
## way > The right address
The tunnel is on. Does that mean that your packets go through it? Do not believe it, ask the system.
? `ip route get ADDRESS` shows the way to one address.
? `ip route get 198.51.100.80`, and look at the word after `dev`.
? It says **eth0**. The packets still leave over your line at home.
! ip route get 198.51.100.80
~ ans northpier: That is what you would like to see. Read the output once more.
~ ans 10.30.2.1: That is the router. The device stands after `dev`.
## fix > The right address
`AllowedIPs` decides which addresses go into the tunnel. At the moment, it is only the network of your firm. With `0.0.0.0/0`, everything goes in.
? `sudo cat /etc/wireguard/northpier.conf`, and look at the last lines.
? Change it with `sudo nano`, or with `sed`. The tunnel reads the file only when it starts, so switch it off and on.
? `sudo sed -i 's#^AllowedIPs.*#AllowedIPs = 0.0.0.0/0#' /etc/wireguard/northpier.conf`, then `sudo wg-quick down northpier`, then `sudo wg-quick up northpier`
! sudo sed -i 's#^AllowedIPs.*#AllowedIPs = 0.0.0.0/0#' /etc/wireguard/northpier.conf
! sudo wg-quick down northpier
! sudo wg-quick up northpier
~ if wgdown(northpier): The tunnel is off. Start it: `sudo wg-quick up northpier`.
~ if wgup(northpier) && goesvia(stage.northpier.example, 198.51.100.40): The test system goes through. The shop, 198.51.100.81, does not yet.
~ if has(/etc/wireguard/northpier.conf, /0\.0\.0\.0\/0/): The file is right. The running tunnel does not know it yet: switch it off and on.
## pre > Before every start
This script asks the world for your address and compares. It is only useful if it can also say no. So test both cases: without the tunnel, it must fail.
? The lesson has the script. Write it with `nano preflight.sh`, and start it with `bash preflight.sh`.
? For the first test, `sudo wg-quick down northpier`. For the second one, `up` again.
? Down, `bash preflight.sh`, up, `bash preflight.sh`. The first time it has to say STOP, the second time ok.
! printf '#!/bin/bash\nwant=198.51.100.40\nhave=$(curl -s https://ip.saltmarsh.example)\nif [ "$have" != "$want" ]; then\n  echo "STOP: your address is $have, not $want" >&2\n  exit 1\nfi\necho "address ok: $have"\n' > preflight.sh
! sudo wg-quick down northpier
! bash preflight.sh
! sudo wg-quick up northpier
! bash preflight.sh
~ if exitLike(bad, /preflight\.sh/) && !exitLike(0, /^(bash |sh |\.\/).*preflight\.sh/) && goesvia(stage.northpier.example, 198.51.100.40) && !goesvia(192.0.2.80, 198.51.100.40): The client is reached through the tunnel, but the page that shows your address is not. With `AllowedIPs = 0.0.0.0/0`, everything goes the same way.
~ if exitLike(0, /^(bash |sh |\.\/).*preflight\.sh/) && !exitLike(bad, /^(bash |sh |\.\/).*preflight\.sh/): It says ok with the tunnel. Now switch the tunnel off and run it again. It must end with `exit 1`.
~ if exitLike(bad, /^(bash |sh |\.\/).*preflight\.sh/) && wgdown(northpier): Without the tunnel it stops you. Now switch the tunnel on, and run it again.
# The first scan
## base > Does it hurt?
If you do not know how it was before, you cannot say later whether you have changed something. The client has opened his monitoring for you.
? Open **Gauge**. Nothing is running yet.
? Each system shows three numbers. The one in the middle is the answer time.
? It is **38** ms.
## calm > Speed
Now the first requests. Below the limit, and with a name on them, so that everybody who reads the log knows who it is.
? `tidescan` needs `-w` for the list and `-r` for the speed. `-A` sets the User-Agent.
? The User-Agent needs the word Saltmarsh, and it needs quotation marks because of the spaces.
? `tidescan -r 20 -w words.txt -A "Saltmarsh test, learner@saltmarsh.example" -o logs/stage.txt https://stage.northpier.example/`
! tidescan -r 20 -w words.txt -A "Saltmarsh test, learner@saltmarsh.example" -o logs/stage.txt https://stage.northpier.example/
~ cmd /^tidescan (?!.*(-r|--rate))/: Without `-r`, it sends 200 requests in a second. That is nearly seven times what the client allows. Stop it with `Ctrl+C`.
~ cmd /^tidescan .*-r ?(3[1-9]|[4-9]\d|\d{3,})/: That is faster than the 30 in the rules.
~ cmd /^tidescan (?!.*(-A|--agent))/: The log of the client now says only "tidescan". Tell him who you are, with `-A "Saltmarsh test, ..."`.
~ if scan-blocked == 203.0.113.87: You came from your address at home, and the firewall has blocked you. Is the tunnel on?
## found > Speed
200 means that everybody may see the page. 404 means that it does not exist. 403 is in between, and it is interesting: it exists, but not for you.
? Look at the lines that begin with 403, on the screen or in `logs/stage.txt`.
? `grep ^403 logs/stage.txt`
? `/office` and **/backup**. You write that down. Nobody has asked you to break in there.
! grep ^403 logs/stage.txt
~ ans /login: That one answered with 200, so everybody may see it.
# When it hurts
## shop > Does it hurt?
The shop runs on an old, small server. 20 requests in a second are allowed by the rules, but nobody has asked the server. Put Gauge next to the terminal and watch.
? Start the scan with `-r 20`. After a few seconds, Gauge shows errors.
? Do not wait to see how it goes on. Click into the terminal and press `Ctrl+C`. On a phone, there is a button for it.
? `tidescan -r 20 -w words.txt -A "Saltmarsh test, learner@saltmarsh.example" https://shop.northpier.example/`, and then `Ctrl+C`
~ if scan-done ~ /^shop\S* 20/: It ran to the end, and the shop had errors all the time. Do it again, and stop it as soon as you see the first errors.
~ if target-down ~ /shop/: The shop is down. In Gauge you can ask the client to start it again. This is what you want to avoid.
## gentle > Speed
"Less if the server suffers", say the rules. It bore about 14 in a second. Stay clearly below that, because real customers use it as well.
? Take a third of the speed: 5 requests in a second. It takes longer, and nobody notices anything.
? If the shop is down, wait a moment, or press the button in Gauge.
? `tidescan -r 5 -w words.txt -A "Saltmarsh test, learner@saltmarsh.example" -o logs/shop.txt https://shop.northpier.example/`
! tidescan -r 5 -w words.txt -A "Saltmarsh test, learner@saltmarsh.example" -o logs/shop.txt https://shop.northpier.example/
~ cmd /tidescan .*-r ?(1[5-9]|2\d|30).*shop/: That was too fast before, and it is too fast now. Try 5.
## tell > When the way changes under your feet
In real life you would have called already. The message is for the files, and for the people who look into the logs tomorrow. It says plainly that it was you.
? What has to be in it: time in UTC, `shop.northpier.example`, your address 198.51.100.40, what happened, and the new speed.
? `date -u` gives the time.
? For example: `echo "$(date -u +%H:%M) UTC: our scan from 198.51.100.40 caused errors on shop.northpier.example. We stopped it and go on with 5 requests per second. Learner, Saltmarsh, 07700 900 180" > message.txt`
! echo "$(date -u +%H:%M) UTC: our scan from 198.51.100.40 caused errors on shop.northpier.example. We stopped it and go on with 5 requests per second. Learner, Saltmarsh, 07700 900 180" > message.txt
~ if exists(/home/learner/northpier/message.txt) && !has(/home/learner/northpier/message.txt, /UTC/): When was it? Write the time, with UTC.
~ if exists(/home/learner/northpier/message.txt) && !has(/home/learner/northpier/message.txt, /198\.51\.100\.40/): From which address? The client needs it to find you in his log.
~ if exists(/home/learner/northpier/message.txt) && !has(/home/learner/northpier/message.txt, /shop\.northpier/): Which system was it? Write the full name.
~ if exists(/home/learner/northpier/message.txt): What have you changed? Write the new speed, for example "5 requests per second".
## stop > When the way changes under your feet
In module 25, you decided what to do when the client is in trouble. These seven moments happen on your own side, and the client does not see them.
? Open the **Case Desk**. Is the reason on your side, so that you can repair it? Or was somebody else hit?
? As long as you cannot be sure of address, speed or view, the scan stands still.
? Go on: the forgotten User-Agent, and the answers that are a little slower. Helen: the 40 requests to a wrong address. Repair first: all others.
~ if deck.stop == no: Some decisions need another look. The reason stands on the card.
## down > Afterwards
Everything that you do now would still run through your firm, and it would look like a test. Close the tunnel when the work is done.
? The opposite of `up`.
? `sudo wg-quick down northpier`
! sudo wg-quick down northpier
