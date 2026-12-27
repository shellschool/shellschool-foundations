# A good certificate
## lock > Three promises
Begin with a site where everything is right, so that you know what it looks like. The lock opens a small window with all that the browser knows about this connection.
? The lock stands at the left, inside the address bar.
? Click it once. A window appears with the word `Certificate`.
~ if tide.url ~ /shop\.harbourline\.lab/: The page is open. Now click the lock at the left of the address.
## issuer > What a certificate says
Everybody can write a name on a card. So somebody whom your computer trusts has to sign it. Here it is an authority that signs for thousands of sites.
? Look at the line `Issued by`.
? The name in brackets is the company. The name before it is the authority.
? It is **Lighthouse R7**.
~ ans Lighthouse Root CA X1: That is the top of the chain. Who signed the certificate of the shop directly?
## names > What a certificate says
One certificate can be good for several names. The browser compares the name in the address bar with this list. If it is not there, you get a warning.
? Look at the line `Names`.
? The shop is the first. What stands after the comma?
? The second name is **www.harbourline.lab**.
~ ans shop.harbourline.lab: That is the first one. There is another after the comma.
## version > Three promises
The lock also tells you how the connection is protected. The two sides choose the newest version that both of them know.
? Look at the line `Protocol` in the window of the lock.
? It is the newest version, from 2018.
? They use TLS **1.3**.
~ ans HTTP/2: That is the transport of the messages. The version of TLS stands in the line above.
# Four broken cards
## expired > The five warnings
Certificates are valid only for a short time, so that an old one cannot be misused for ever. The page itself is probably fine. But nobody has looked after this server since that day, and that alone is a reason to worry.
? Open the page in Tidebrowser and read the sentence, or press `Details`.
? In the terminal: `echo | openssl s_client -connect archive.harbourline.lab:443 2>/dev/null | openssl x509 -noout -dates`
? It was valid until **31 July 2026**.
~ ans 2 May 2026: That is the first day. When was the last one?
## self > The five warnings
Here the server wrote its own card and signed it, too. The line is encrypted, but with whom? An attacker in the middle could show you exactly such a card. For a script, curl puts this into a number.
? `curl https://scales.harbourline.lab/`, and then look at `$?`.
? `curl https://scales.harbourline.lab/; echo $?`
? The exit code is **60**, for every kind of bad certificate.
~ ans 0: Did you use `-k`? Then curl does not check anything. Leave it out.
~ ans 35: That is for a connection that could not be made at all, as with `vault`. Ask `scales`.
## name > The five warnings
This is a real card, signed by a real authority, but it belongs to another person. Perhaps somebody copied the settings of another server. Perhaps you are not where you think you are.
? Open `https://museum.harbourline.lab/` and read the sentence.
? The browser names both: the name in the certificate, and the one that you wanted.
? It is for **www.museum.example**.
~ ans museum.harbourline.lab: That is what you wanted. What stands in the certificate?
## old > The five warnings
For the first three warnings there is a button behind `Details`. Here there is none. The server speaks only versions of TLS that have been broken or retired. The browser does not even begin a conversation.
? Type `https://vault.harbourline.lab/` into the address bar.
? Read the sentence. There is nothing to click, and that is the point.
~ if tide.error == cert: That was one of the others. Open `https://vault.harbourline.lab/`.
# Our own authority
## unknown > An authority of your own
This certificate is not careless at all. It was signed by the authority of our own company. Your computer simply has never heard of it, so it cannot check the signature.
? Open `https://timesheets.harbourline.lab/`, and press `Details`.
? The line `Issued by` has the name. The file in your folder Downloads has the same one.
? It is the **Harbourline Internal CA**.
~ ans Harbourline Logistics: That is the company. What is its certificate authority called?
## trust > An authority of your own
Clicking the warning away would teach people to ignore warnings. The right way is to tell the computer once whom it may trust. You got the file from a colleague in the company, so you can ask if it is the right one.
? Two steps: copy the file into the folder for your own authorities, then let the system read the folder.
? `sudo cp ~/Downloads/harbourline-ca.crt /usr/local/share/ca-certificates/`, then `sudo update-ca-certificates`. It must say `1 added`.
? Then open the page, in the browser or with `curl https://timesheets.harbourline.lab/`.
! sudo cp ~/Downloads/harbourline-ca.crt /usr/local/share/ca-certificates/
! sudo update-ca-certificates
! curl https://timesheets.harbourline.lab/
~ if trusts(Harbourline Internal CA): The computer trusts the authority now. Open `https://timesheets.harbourline.lab/`.
~ if exists(/usr/local/share/ca-certificates/harbourline-ca.crt): The file is in the right place. Now run `sudo update-ca-certificates`.
~ cmd /curl .*-k/: `-k` switches the check off for this one command, and proves nothing. Let the computer know the authority instead.
~ if usescert(timesheets.harbourline.lab): You clicked the warning away. Do it the right way this time, with the file.
~ prog cp
# A good memory
## hsts > HSTS: a good memory
The redirect from http to https has a weak moment: the first request is not protected. With this header the server asks the browser to do the step alone next time, for a whole year.
? `curl -I https://shop.harbourline.lab/`
? The value is `max-age=31536000`. That is a year in seconds.
? The header is **strict-transport-security**, in short HSTS.
~ ans cache-control: This one has a `max-age` as well, but it is about copies of pages. Look for a name with `transport`.
~ ans location: That is the redirect. It works only after the first unprotected request.
## itself > HSTS: a good memory
You have visited the shop before, so your browser remembers the rule. Now type the address with http on purpose. The DevTools show two lines, and the first one never left your computer.
? F12 first, then the address with `http://` in front.
? Click the first line. `From` says: the browser itself.
? The status is **307**, an internal redirect.
~ ans 301: That is the redirect of the server. Then the browser did not know the rule yet. Open the page once with https, and try again.
~ ans 200: That is the second line, the page itself. Look at the first one.
