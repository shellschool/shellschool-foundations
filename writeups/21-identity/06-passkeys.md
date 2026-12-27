# A key that knows its door

A passkey answers only to the page that it was made for. Make one, watch the challenge and the signature travel, try to use it on a false page, send an old answer again, and lose a laptop without losing the account.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/21-identity/06-passkeys) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The first passkey

### 1. Sign in as mary with a question to her phone, open `Security`, and create a passkey `On this computer`

The device makes a new pair of keys, only for this one site and this one account. The public half goes to Harbour ID. The private half stays here, and not even you can see it.

- In the window of the browser: `On this computer`.

### 2. Sign out. Then sign in without name and without password: `Sign in with a passkey`

No name, no password, no digits. The passkey knows to which account it belongs. For Mary this is faster than everything before. That is rare: the safer way is also the easier one.

- Choose `mary, this computer`.

## Look inside

### 3. Look at it in `DevTools`, `Network`: the answer to `/passkey/options`. Tick `Keep log`, sign out and in twice, and compare. Which field has a new value every time?

Everything begins with a random value from the server. The device signs it, and so the signature is only good for this one moment. Compare two sign-ins, and you see which part is new.

- `DevTools`, `Network`. Tick `Keep log`, so that the list survives the next page. Then sign out and in twice.
- The row `options`, tab `Response`. It has five fields.

**Answer:** `challenge`

### 4. Now the request `/passkey/login`, tab `Payload`. The browser has written the text in `clientDataJSON` itself. Decode it. Which `origin` stands there?

This text is what the device signs. The page did not write it, and it cannot change it: one other letter, and the signature does not fit any more. The address in it is the address that the browser really sees.

- The row `/passkey/login`, tab `Payload`. The value begins with `eyJ`.
- In the terminal: `echo 'eyJ...' | base64 -d`, with the whole value between the quotes.

**Answer:** `https://id.harbourline.lab`

### 5. What does the server keep? `sudo hidctl keys mary` shows it. How many bits has this public key?

This is everything that a thief would find in the database. A key that you may publish on your website. It checks signatures, and it cannot make one.

- `sudo hidctl keys mary` shows the key as PEM, the format that you know from certificates.
- Give it to openssl: `sudo hidctl keys mary | openssl pkey -pubin -noout -text`

**Answer:** `256`

## The stranger tries

### 6. Open the false page, `https://id-harbourline.example/login`, and press `Sign in with a passkey` there

In the last lab, Mary was careful and lost all the same. Now she does not have to be careful. Read the message of the browser: it does not even open the window with the fingerprint.

- Below the button stands `SecurityError`.
- The page asked for a passkey of an address that is not its own.

### 7. The stranger gets clever and asks for a passkey for his own address. Do it for him in the `Console` of the false page

The page may ask for its own name, of course. Every page may do that. But Mary has never made a passkey for this address, so there is nothing that could be signed. She would have to make a new one, and that one would open only the page of the stranger.

- `navigator.credentials.get({ publicKey: { challenge: new Uint8Array(16) } })`.
- The browser says: no passkey for this site.

### 8. Another idea: the stranger has recorded an answer of Mary, and sends the same one again. Try it: in `Network`, right-click `/passkey/login`, and type it as curl

The answer was right this morning. The signature fits, the origin fits. But the server has crossed out this challenge after the first use, and it never sends the same one again.

- The answer is 401: the challenge is unknown, or was used before.

## When something is lost

### 9. One key is no plan. Create a second passkey for Mary, this time `On a security key`

If the only passkey is on the only laptop, a cup of coffee is enough to lock Mary out. The small stick on her key ring is the second one. It works on every computer with a USB port.

- The table then shows two lines: `This computer` and `Security key`.

### 10. The laptop is stolen. Remove its passkey, `This computer`, on the page `Security`. Then try to sign in with it

The laptop is gone, and with it the private key. Nobody can bring it back, and nobody has to. You delete the public half on the server. From then on, the key of the thief is a key without a door.

- The server says: this passkey is not known here.
- With the security key, you still get in.

### 11. A thief could also steal the security key. The settings do not ask for a fingerprint or a PIN. Change that: verification must be `required`

Without this setting, the key signs after a simple touch, no matter whose finger it is. With it, the device first checks who is there. The passkey then stands for two proofs: you have it, and it is you.

```
sudo sed -i 's/^PASSKEY_USER_VERIFICATION.*/PASSKEY_USER_VERIFICATION = "required"/' /srv/harbour-id/settings.py
sudo systemctl restart harbour-id
```

### 12. Now the last step: only passkeys count as a second proof, no codes and no pushes

As long as the page still offers codes and pushes, the stranger chooses those. In real life you do this step by step, when everybody has two passkeys. In the lab you may do it at once.

```
sudo sed -i 's/^MFA_METHODS.*/MFA_METHODS = ["passkey"]/' /srv/harbour-id/settings.py
sudo systemctl restart harbour-id
```

### 13. Test it with the page in the middle: type the name and the password of Mary into the false page. How far does the stranger get this time?

The stranger has the password again, because Mary was in a hurry again. But this time it ends here. Look at `/panel` afterwards, and enjoy the last line.

- `https://id-harbourline.example/panel` shows how far he came: the password works, and then he is stopped.
