# The first passkey
## make > Making one
The device makes a new pair of keys, only for this one site and this one account. The public half goes to Harbour ID. The private half stays here, and not even you can see it.
? Sign in with `mary` and `Lantern-Quay-7`, and send a question to the phone. Answer it in the window **Phone**.
? Then `Security`, `Create a passkey`.
? In the window of the browser: `On this computer`.
~ if passkey.refused == id.harbourline.lab: You have cancelled the window. Press `Create a passkey` again.
~ if proof(mary, pwd+push): You are inside. Click `Security` at the top.
## use > Using it
No name, no password, no digits. The passkey knows to which account it belongs. For Mary this is faster than everything before. That is rare: the safer way is also the easier one.
? `Account`, `Sign out`.
? On the sign-in page, press the button `Sign in with a passkey`.
? Choose `mary, this computer`.
~ if passkey.refused == id.harbourline.lab: You have cancelled the window. Try again, and choose mary.
~ if user(mary, keys >= 1): The passkey is ready. Sign out first, and then use the button below the form.
# Look inside
## fresh > Using it
Everything begins with a random value from the server. The device signs it, and so the signature is only good for this one moment. Compare two sign-ins, and you see which part is new.
? `DevTools`, `Network`. Tick `Keep log`, so that the list survives the next page. Then sign out and in twice.
? The row `options`, tab `Response`. It has five fields.
? `rpId` and the others stay the same. The **challenge** is new every time.
~ ans rpid: The name of the site stays the same. Compare the other fields of two sign-ins.
~ ans timeout: It is always 300000. Compare the longest text.
~ ans signature: This is in the answer of the browser. Look at what the server sends: `/passkey/options`.
## origin > Using it
This text is what the device signs. The page did not write it, and it cannot change it: one other letter, and the signature does not fit any more. The address in it is the address that the browser really sees.
? The row `/passkey/login`, tab `Payload`. The value begins with `eyJ`.
? In the terminal: `echo 'eyJ...' | base64 -d`, with the whole value between the quotes.
? The origin is **https://id.harbourline.lab**.
~ ans webauthn.get: This is the type. The origin comes two fields later.
~ cmd /base64(?!.*-d)/: To decode, `base64` needs `-d`.
## stored > Why attacks fail
This is everything that a thief would find in the database. A key that you may publish on your website. It checks signatures, and it cannot make one.
? `sudo hidctl keys mary` shows the key as PEM, the format that you know from certificates.
? Give it to openssl: `sudo hidctl keys mary | openssl pkey -pubin -noout -text`
? `Public-Key: (256 bit)`. So the answer is **256**. It is an elliptic curve, P-256.
~ ans 2048: This would be RSA. Look at the first line of the output of openssl.
~ cmd /openssl pkey(?!.*-pubin)/: It is a public key, so openssl needs `-pubin`.
# The stranger tries
## trap > Why attacks fail
In the last lab, Mary was careful and lost all the same. Now she does not have to be careful. Read the message of the browser: it does not even open the window with the fingerprint.
? Open `https://id-harbourline.example/login`.
? Press `Sign in with a passkey` on this page.
? Below the button stands `SecurityError`. The page asked for a passkey of an address that is not its own.
~ if tide.url ~ /id-harbourline/: You are on the false page. Press the button for the passkey.
## own > Why attacks fail
The page may ask for its own name, of course. Every page may do that. But Mary has never made a passkey for this address, so there is nothing that could be signed. She would have to make a new one, and that one would open only the page of the stranger.
? Stay on the false page. `DevTools`, `Console`.
? Type the line from the task, and press Enter.
? `navigator.credentials.get({ publicKey: { challenge: new Uint8Array(16) } })`. The browser says: no passkey for this site.
~ if passkey.none == id.harbourline.lab: This was the real page. Open the false one first: `https://id-harbourline.example/login`.
## replay > Why attacks fail
The answer was right this morning. The signature fits, the origin fits. But the server has crossed out this challenge after the first use, and it never sends the same one again.
? On the real page, open `DevTools`, `Network`, and tick `Keep log`. Then sign in once with the passkey.
? Right-click the row `/passkey/login`, choose `Type as curl`, and press Enter in the terminal.
? The answer is 401: the challenge is unknown, or was used before.
~ if tide.url ~ /id-harbourline/: You need a recorded answer from the real page. Sign in there with the passkey first.
~ if rawLike(/passkey\/login[\s\S]*=>\nHTTP\/\S+ 400/): The body is not complete. It must be the whole JSON text of the first request.
# When something is lost
## spare > Two kinds, and a lost device
If the only passkey is on the only laptop, a cup of coffee is enough to lock Mary out. The small stick on her key ring is the second one. It works on every computer with a USB port.
? Sign in on the real page, then `Security`.
? `Create a passkey` once more, and this time `On a security key`.
? The table then shows two lines: `This computer` and `Security key`.
~ if user(mary, keys == 1): There is one. Press `Create a passkey`, and choose `On a security key` in the window.
## lost > Two kinds, and a lost device
The laptop is gone, and with it the private key. Nobody can bring it back, and nobody has to. You delete the public half on the server. From then on, the key of the thief is a key without a door.
? `Security`, `Remove This computer`.
? Then `Account`, `Sign out`, `Sign in with a passkey`, and choose the one on this computer.
? The server says: this passkey is not known here. With the security key, you still get in.
~ if user(mary, keys == 1): It is removed. Now sign out, and try the passkey of this computer.
~ if user(mary, keys == 0): Both are gone. Sign in with password and phone, and make a new one on a security key.
## touch > Two kinds, and a lost device
Without this setting, the key signs after a simple touch, no matter whose finger it is. With it, the device first checks who is there. The passkey then stands for two proofs: you have it, and it is you.
? The line is `PASSKEY_USER_VERIFICATION`.
? The value is `"required"`, with quotes. Then restart `harbour-id`.
? `sudo sed -i 's/^PASSKEY_USER_VERIFICATION.*/PASSKEY_USER_VERIFICATION = "required"/' /srv/harbour-id/settings.py`
! sudo sed -i 's/^PASSKEY_USER_VERIFICATION.*/PASSKEY_USER_VERIFICATION = "required"/' /srv/harbour-id/settings.py
! sudo systemctl restart harbour-id
~ if has(/srv/harbour-id/settings.py, /^PASSKEY_USER_VERIFICATION\s*=\s*"required"/m): The file has changed. Restart the service.
~ if has(/srv/harbour-id/settings.py, /^PASSKEY_USER_VERIFICATION\s*=\s*(True|required)/m): The value is a text in quotes: `"required"`.
## only > Why attacks fail
As long as the page still offers codes and pushes, the stranger chooses those. In real life you do this step by step, when everybody has two passkeys. In the lab you may do it at once.
? The list is `MFA_METHODS`. Only one entry stays.
? `MFA_METHODS = ["passkey"]`, then the restart.
? `sudo sed -i 's/^MFA_METHODS.*/MFA_METHODS = ["passkey"]/' /srv/harbour-id/settings.py`
! sudo sed -i 's/^MFA_METHODS.*/MFA_METHODS = ["passkey"]/' /srv/harbour-id/settings.py
! sudo systemctl restart harbour-id
~ if has(/srv/harbour-id/settings.py, /^MFA_METHODS\s*=\s*\["passkey"\]/m): The file is right. Restart the service.
~ if has(/srv/harbour-id/settings.py, /^MFA_METHODS\s*=\s*"passkey"/m): It is a list, so it needs brackets: `["passkey"]`.
## end > Why attacks fail
The stranger has the password again, because Mary was in a hurry again. But this time it ends here. Look at `/panel` afterwards, and enjoy the last line.
? Open `https://id-harbourline.example/login`, and sign in with `mary` and `Lantern-Quay-7`.
? The next page wants a passkey, and the browser will not give it one.
? `https://id-harbourline.example/panel` shows how far he came: the password works, and then he is stopped.
~ if tide.url ~ /id-harbourline.*login/: Type the name and the password of Mary, as she would do it.
~ if in(mary, 203.0.113.66): He got in, so another method still works. Look at `MFA_METHODS`, and restart the service.
