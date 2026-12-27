# A room for the client
## count > Profiles: a room for each client
Before you build something new, look at what you carry with you. Every cookie is an open session somewhere, and each of them could get into a test or a screenshot.
? Open **Tidebrowser Profiles**. On the left stands the profile `default`.
? The tab General shows a line with the cookies and the sites they belong to.
? There are **4**: mail, bank, a shop, and one of the client.
~ ans 0: Look at the profile `default`, not at a new one.
## new > Profiles: a room for each client
A new profile is an empty browser. It knows nothing about you, and the client gets nothing to see.
? The button on the left creates a profile. Give it the name `northpier`, in small letters.
? Creating is not yet using. The button "Launch profile in the browser" switches to it.
? Create, type `northpier`, press Create, then press **Launch profile in the browser**.
~ if profile(northpier) && !(profile.on == northpier): It exists. Now launch it.
## calm > Profiles: a room for each client
Browsers want to be helpful. In a test, that help becomes a leak: a saved password of the client, or an address in a crash report.
? Choose `northpier` on the left, tab General.
? There are three switches. Two of them are named in the task.
? Switch off "Ask to save logins and passwords" and "Send technical data to the maker of the browser".
~ if profileLike(default, /passwords=off/): You have changed the profile `default`. That is not wrong, but the task is about `northpier`.
~ if profileLike(northpier, /passwords=off .*telemetry=on/) || profileLike(northpier, /passwords=on .*telemetry=off/): One of the two is still on.
# The proxy
## proxy > The proxy
The proxy is set in this profile only. Your other profile, the updates and the chat go on without it.
? Tab Network settings, then "Manual proxy configuration".
? Open Sluice, tab Settings: it listens on 127.0.0.1, and the port stands next to it.
? HTTP proxy `127.0.0.1`, port `8118`, then OK.
~ if profileLike(northpier, /proxy=127\.0\.0\.1:8080/): 8080 is the port of many other proxies. Sluice uses 8118, as its settings say.
~ if profileLike(default, /\(works\)/): That was the profile `default`. Now your private mail runs through the proxy. Set it back to "No proxy", and choose `northpier`.
~ if profileLike(northpier, /proxy=:/): The fields are still empty. Fill them in, and press OK.
## warn > The certificate of the proxy
Your browser protects you from somebody who stands between you and the website. This time, that somebody is you. Read the warning as if you did not know it.
? Open Tidebrowser. The link to the test system is on the start page, or type the address.
? The warning says who has signed the certificate.
? It was signed by the **Sluice Interception CA**.
~ ans Lighthouse Root CA X1: That one signs the real certificate. With the proxy in between, you see another one.
~ ans stage.northpier.example: That is the name on the certificate. Who has signed it?
## ca > The certificate of the proxy
Whoever has the key of a trusted authority can pretend to be any website to you. For a profile that sees only one test system, that is fine. For the profile with your bank it is not.
? Tab Certificates in the profile `northpier`.
? The file lies in your home folder: `~/sluice-ca.crt`.
? Type `~/sluice-ca.crt` into the field and press **Import**.
~ if profileLike(northpier, /trust=\[\]/): Choose the profile `northpier` on the left first, then the tab Certificates.
## load > The certificate of the proxy
Now everything is connected: the browser trusts the proxy, the proxy talks to the server, and you can read along.
? Go to Tidebrowser and load the page again.
? If you closed the window, launch the profile once more. The address is `https://stage.northpier.example/`.
? Press the round arrow, or type `https://stage.northpier.example/` and press Enter.
~ if tide.proxy == off: Sluice is not connected to the browser any more. Look at the network settings of the profile.
## soft > What the proxy sees, and the scope
In the history, you see what the browser never shows. Servers like to tell which program they run, and that is useful for you and for everybody who wants to attack them.
? Sluice, tab History. Click the row with the start page of stage.northpier.example.
? The answer begins with headers. Look for `X-Powered-By`.
? It says **Quayside 2.1.4**.
! curl -sk -I https://stage.northpier.example/
~ ans nginx/1.24.0 (Ubuntu): That is the line `Server`. Look for `X-Powered-By`.
## foreign > What the proxy sees, and the scope
You typed one address, and the browser asked two hosts. That is normal for websites, and it is a trap for testers: this host has not agreed to anything.
? Compare the names of the hosts in the history.
? One of them delivers a script that counts visitors.
? It is **stats.other-firm.example**.
~ ans stage.northpier.example: That is the test system itself. There is another one.
## curl > The proxy
What `curl` does can also go through the proxy. Then all your requests stand in one history, no matter which program made them.
? `-x` names the proxy, and `--cacert` the authority that this one command shall trust.
? The proxy is `http://127.0.0.1:8118`, the file is `~/sluice-ca.crt`.
? `curl -x http://127.0.0.1:8118 --cacert ~/sluice-ca.crt https://stage.northpier.example/robots.txt`
! curl -x http://127.0.0.1:8118 --cacert ~/sluice-ca.crt https://stage.northpier.example/robots.txt
~ cmd /curl .*-k/: `-k` switches all checks off. It works, but one day you will use it where a warning would have saved you. Take `--cacert ~/sluice-ca.crt`.
~ cmd /curl .*-x (?!.*--cacert)/: The proxy works, but curl does not trust its certificate. Add `--cacert ~/sluice-ca.crt`.
~ cmd /curl --cacert \S+ https/: Now add the proxy: `-x http://127.0.0.1:8118`.
# Clean up
## ext > Extensions
Four extensions, and their permissions tell you what they could do. The name and the number of stars tell you nothing.
? Choose `northpier`, tab Extensions. Read the lists below each name.
? The right one has a single permission, and only for the page on which you click.
? Switch on **Header Lamp**, and nothing else.
~ if profileLike(northpier, /addons=\[.*helper/): "ALL IN ONE" may read every page, every cookie, and talk to other programs. It was made last Saturday by nobody you know. Remove it.
~ if profileLike(northpier, /addons=\[.*blocker/): A good extension for private use, but it reads all pages and changes what you see. In a test, you want to see the page as it is.
~ if profileLike(northpier, /addons=\[.*coupon/): A finder of discounts has no place in a test.
~ if profileLike(default, /addons=\[.*headers/): You have added it to `default`. Choose `northpier` on the left.
## old > Extensions
Somebody has imported the authority of the proxy into the everyday profile, "only for a moment". And an extension that was sold to a new owner reads every page there, the bank included.
? Choose the profile `default`. Look at the tabs Certificates and Extensions.
? In Certificates, press "Delete or distrust". In Extensions, switch the bad one off.
? Remove **Sluice Interception CA** and **Coupon Finder**. Quiet Pages may stay.
~ if profileLike(default, /trust=\[\]/) && profileLike(default, /coupon/): The authority is gone. Now the extension that sells what it sees: read the lines under the names.
~ if profileLike(default, /trust=\[S/) && !profileLike(default, /coupon/): The extension is gone. Now the tab Certificates.
## end > Profiles: a room for each client
One click, and the cookies, the history, the certificate and the settings of this job are gone. Try that with one browser for everything.
? A profile in use cannot be removed. Launch another one first.
? Choose `default`, press Launch. Then choose `northpier`, tab General, and press **Remove**.
? `default`: Launch profile in the browser. `northpier`: Remove.
~ if profile.on == default && profile(northpier): `default` is in use again. Now choose `northpier` and remove it.
~ if profile.on == northpier: `northpier` is still in use. Launch `default` first.
