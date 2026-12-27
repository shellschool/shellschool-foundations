# Your own signature
## sign > Sign and verify with openssl
False notices from "the IT team" are a favourite of attackers. A **signature** lets everybody check that this one is yours. You sign with the private key, which only you have.
? openssl hashes and signs in one step: `openssl dgst -sha256`, with the option `-sign`.
? It needs the private key after `-sign`, a file for the result after `-out`, and the notice at the end.
? `openssl dgst -sha256 -sign my.pem -out notice.sig notice.txt`
! openssl dgst -sha256 -sign my.pem -out notice.sig notice.txt
~ cmd /-sign my\.pub/: With the public key nobody can sign. Take `my.pem`.
~ if exists(/home/learner/sign/notice.sig): There is a signature, but it does not fit `notice.txt` and your key. Did the notice change after signing?
~ prog openssl
## verify > Sign and verify with openssl
Now change your chair. You are a reader, and you have the notice, the signature and the public key. No secret is needed. That is the beauty of it: everybody can check.
? The option is `-verify`, with the public key.
? The signature goes after `-signature`, the notice comes at the end.
? `openssl dgst -sha256 -verify my.pub -signature notice.sig notice.txt`. It answers "Verified OK".
! openssl dgst -sha256 -verify my.pub -signature notice.sig notice.txt
~ cmd /-verify my\.pem/: This is the private key, which a reader does not have. Take `my.pub`.
## fake > How it works
Somebody wants the network to go off at another time, and changes one number. The signature stays the same, because they cannot make a new one. Look at what the reader sees.
? First make the changed copy. `sed 's/18:00/08:00/' notice.txt > fake.txt` does it, or use `nano`.
? Then the same check as before, with `fake.txt` at the end.
? `openssl dgst -sha256 -verify my.pub -signature notice.sig fake.txt` says "Verification failure".
! sed 's/18:00/08:00/' notice.txt > fake.txt
! openssl dgst -sha256 -verify my.pub -signature notice.sig fake.txt
~ if exists(/home/learner/sign/fake.txt) && !differs(/home/learner/sign/fake.txt, /home/learner/sign/notice.txt): The copy is still equal. Change something in it.
# Who made it?
## update > Sign and verify with openssl
Lens's problem. All three files could be the update. The maker signed only one of them, and Harbourline has had the public key of the maker for a year. So you do not have to guess.
? Go into the folder `update`, and check each file with `maker.pub` and `update.sig`.
? `openssl dgst -sha256 -verify maker.pub -signature update.sig a.run`, then b.run and c.run
? Only **b.run** gives "Verified OK". Delete the others before noon.
! for f in a b c; do echo $f; openssl dgst -sha256 -verify update/maker.pub -signature update/update.sig update/$f.run; done
~ ans a.run: Check again. The signature does not fit this one.
~ ans c.run: Check again. The signature does not fit this one.
## who > Sign and verify with openssl
A confession without a name, but with a signature. A signature fits only one key. So you try the public keys of the three suspects. **Ed25519** hashes by itself, therefore the command is a different one.
? The command is in the lesson, under "Ed25519". Use it with each of the three keys.
? `openssl pkeyutl -verify -pubin -inkey letter/lens.pub -rawin -in letter/letter.txt -sigfile letter/letter.sig`
? It was **marble**: "Signature Verified Successfully".
! for p in lens marble prism; do echo $p; openssl pkeyutl -verify -pubin -inkey letter/$p.pub -rawin -in letter/letter.txt -sigfile letter/letter.sig; done
~ cmd /pkeyutl -verify (?!.*-rawin).*letter/: Add `-rawin`, because Ed25519 needs the whole message and not a hash.
~ ans lens: With her key, the check fails.
~ ans prism: With her key, the check fails.
# Software from the internet
## import > Check software with gpg
Many projects sign with **gpg**. It collects public keys on a key ring. Before you can check a signature, you need the key of the one who signed.
? The option is called `--import`.
? `gpg --import gantry/release-key.asc`
? gpg says: public key "Gantry Release Team" imported.
! gpg --import gantry/release-key.asc
~ prog gpg
## fpr > When do you trust a key?
You have a key with a nice name. Anybody could have made it. The **fingerprint** is what counts, and you compare it with a second source. Compare all of it in real life. Here, the end is enough as an answer.
? `gpg --fingerprint` shows it for every key on your ring.
? Then `cat gantry/website.txt`. All ten groups must be the same.
? They are the same, and the last group is **7A00**.
! gpg --fingerprint gantry; cat gantry/website.txt
~ ans 6c07: That is the beginning. What are the last four?
## good > Check software with gpg
Now check version 7.1. First comes the signature, then the file. gpg gives two answers: whether the file fits the key, and what it thinks about the key.
? The option is `--verify`.
? `gpg --verify gantry/gantry-7.1.tar.gz.asc gantry/gantry-7.1.tar.gz`
? "Good signature" is what you want to see. The warning below is about the key. You will deal with it soon.
! gpg --verify gantry/gantry-7.1.tar.gz.asc gantry/gantry-7.1.tar.gz
~ cmd /--verify \S+\.tar\.gz \S+\.asc/: The other way round: first the signature `.asc`, then the file.
~ if gpg.verify == nokey: gpg does not have the key. Import it first.
## bad > Check software with gpg
And the newest version, which somebody put on the server two days ago. The name is right, the signature file is genuine. Read what gpg says about the two together.
? The same command, with 7.2 in both names.
? `gpg --verify gantry/gantry-7.2.tar.gz.asc gantry/gantry-7.2.tar.gz`
? gpg reports a **BAD** signature. Somebody changed the file. Do not open it, and tell the security team.
! gpg --verify gantry/gantry-7.2.tar.gz.asc gantry/gantry-7.2.tar.gz
~ ans good: That was 7.1. Look at 7.2.
## own > When do you trust a key?
To tell gpg what you believe, you need a key of your own. It has a name, an address and a passphrase. The passphrase protects the private key if somebody steals the file.
? `gpg --full-generate-key` asks you everything step by step. A shorter way is `--quick-generate-key`.
? Give name and address in one text: `"Pixel Learner <pixel@harbourline.lab>"`.
? `gpg --quick-generate-key "Pixel Learner <pixel@harbourline.lab>"`. Confirm, and choose a passphrase.
! gpg --quick-generate-key "Pixel Learner <pixel@harbourline.lab>"
~ cmd /gen(erate)?-key (?!.*harbourline)/: The address must end in `harbourline.lab`.
## trust > When do you trust a key?
You compared the fingerprint with the website. So you may say: this key is genuine. You sign it with your own key, only for this computer. gpg remembers it, and stops warning you.
? The option is `--lsign-key`. The l stands for local.
? `gpg --lsign-key release@gantry.example`, then answer `y`.
? Verify 7.1 once more afterwards. The warning is gone.
! gpg --lsign-key release@gantry.example
~ cmd /--sign-key/: That is the public version, which others would see as well. Use `--lsign-key`.
~ if !gpg.key: You need your own key first: `gpg --quick-generate-key`.
# Pass it on
## clear > Readable and signed
The crane team will read your statement in an email. They should see the words at once, and the signature below. This is a **clear-signed** text. You have probably seen such messages from security teams.
? The option is `--clear-sign`.
? `gpg --clear-sign statement.txt`, with the passphrase of your key
? The result is `statement.txt.asc`. Look at it with `cat`.
! gpg --clear-sign statement.txt
~ cmd /--detach-sign|gpg -b/: That puts the signature into its own file. For one readable file, use `--clear-sign`.
## chain > One signature for many files
Two large images, and only one signature. It belongs to the list of checksums. First you prove that the list is genuine, then the list proves the images. If you skip the first step, the second one is worth nothing.
? Go to `iso`. The first command is `gpg --verify SHA256SUMS.asc SHA256SUMS`.
? If it says "Good signature", go on with `sha256sum -c SHA256SUMS`.
? `cd iso`, `gpg --verify SHA256SUMS.asc SHA256SUMS`, `sha256sum -c SHA256SUMS`
! cd iso
! gpg --verify SHA256SUMS.asc SHA256SUMS
! sha256sum -c SHA256SUMS
! cd ..
~ if gpg.good:/home/learner/sign/iso/SHA256SUMS: The list is genuine. Now check the images with it: `sha256sum -c SHA256SUMS`.
