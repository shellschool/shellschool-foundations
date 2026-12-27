# Look, do not touch
## seal > Evidence first
You will open, decode and decrypt things today. Afterwards, somebody may ask whether you changed the evidence. So make its fingerprint before you do anything else. It takes ten seconds and has saved many cases.
? You know the command from lab 4. All four files are in the folder `stick`.
? `sha256sum stick/*` shows four lines. Write them into a file.
? `sha256sum stick/* > stick.sha256`
! sha256sum stick/* > stick.sha256
~ if exists(/home/learner/case/stick.sha256): The list is there, but it does not have exactly the four files of the stick. Use `sha256sum stick/* > stick.sha256`.
~ cmd /^cd stick/: Write the list outside of the stick, or you change the evidence. Go back with `cd ..`.
## mail > Ask the right questions
The email that started it all. The text is in Base64, as the header says. That is normal for emails and no trick. Read it as Zesty did. What would you have noticed?
? `cat mail/message.eml`. The text begins after the empty line, in line 10.
? `tail -n +10 mail/message.eml | base64 -d`
? The bank account has changed, and the **signing key** is new as well. How convenient.
! tail -n +10 mail/message.eml | base64 -d
~ ans invoice: The invoice is only the reason. What else is new, which helps the attacker with the check?
~ cmd /base64 -d mail\/message\.eml/: The headers are not Base64. Cut them off: `tail -n +10 mail/message.eml | base64 -d`.
# The signature
## real > Valid is not the same as trusted
Two invoices with the same number, and only the account is different. Each one has a signature. Take the key that Harbourline has used for two years, and check both.
? `openssl dgst -sha256 -verify` needs the public key, the signature and the file, as in lab 12.
? `openssl dgst -sha256 -verify keys/finance.pub -signature invoices/invoice-a.sig invoices/invoice-a.txt`, and the same with b.
? Only **invoice-a.txt** gives Verified OK.
! for i in a b; do openssl dgst -sha256 -verify keys/finance.pub -signature invoices/invoice-$i.sig invoices/invoice-$i.txt; done
~ ans invoice-b.txt: Check again, with `keys/finance.pub`. This one fails.
## key > Valid is not the same as trusted
Now do what Tidewater did, and check invoice b with the new key. "Verified OK". So their check was not wrong. Their key was. The printed handbook shows the only fingerprint that counts.
? A fingerprint is the hash of the key in the DER form. You did this in lab 10.
? `openssl pkey -pubin -in keys/finance-new.pub -outform DER | sha256sum`, and the same with finance.pub. Then `cat keys/handbook.txt`.
? The old key fits the handbook. The new one does not, so it is false.
! cat keys/handbook.txt
! openssl pkey -pubin -in keys/finance.pub -outform DER | sha256sum
! openssl pkey -pubin -in keys/finance-new.pub -outform DER | sha256sum
~ cmd /^sha256sum keys\//: That is the hash of the text file. The handbook has the hash of the DER form: `openssl pkey -pubin -in FILE -outform DER | sha256sum`.
# The night of 16 November
## tags > Logs that were changed
How did the attacker know the details of invoice 2291? Somebody must have read it. The logs should say who. But first find out whether you can believe the logs.
? The tags are in `logs/tags.txt`, the key is in `logs/hmac.key`.
? `openssl dgst -sha256 -hmac "$(cat logs/hmac.key)" logs/*.log` calculates all three. Compare.
? The tag of **login.log** does not fit.
! cat logs/tags.txt; openssl dgst -sha256 -hmac "$(cat logs/hmac.key)" logs/login.log logs/mail.log logs/door.log
~ ans mail.log: Compare again. This one is unchanged.
~ ans door.log: Compare again. This one is unchanged.
~ cmd /^sha256sum logs/: These are plain hashes. The log server used an HMAC, with the key in `logs/hmac.key`.
## account > Logs that were changed
The log server has its own copy, and nobody could delete anything there. What was so important that it had to disappear?
? The tool for differences between two files is `diff`.
? `diff logs/login.log logs/log-server/login.log`
? Four lines are missing, all about **blu**, in the middle of the night, from a foreign address.
! diff logs/login.log logs/log-server/login.log
~ ans lens: She is in both files. Who is only in the copy?
~ ans prism: She is in both files. Who is only in the copy?
## crack > Ask the right questions
The log shows one wrong try, and then the right password. So the attacker did not guess for hours. The password must have been very easy to guess, or known from somewhere else. The ticket allows you to test it.
? `john` with a word list and the rules, as in lab 5. The list is `/usr/share/john/password.lst`.
? `john --wordlist=/usr/share/john/password.lst --rules accounts/users.txt`
? blu had **Lighthouse7**. A word from every list, a capital, a digit.
! john --wordlist=/usr/share/john/password.lst --rules accounts/users.txt
~ ans lighthouse: Nearly. The rules changed it a little. Look at the output again.
~ cmd /^john --wordlist\S* accounts/: The plain word list does not find it. Add `--rules`.
# The stick
## hidden > Ask the right questions
Four files: a list, a picture, a font and a song. Names prove nothing. One of them begins with the eight letters that you saw in lab 7. Files made by `openssl enc` always do.
? Let `file stick/*` look at them, or read the first bytes yourself.
? `head -c 8 stick/song.mp3`
? **song.mp3** begins with "Salted__".
! file stick/*
~ ans font.dat: It looks like noise too, but it does not begin with "Salted__".
~ ans harbour.png: That is a real picture.
## open > Ask the right questions
Now read `todo.txt`. The owner of the stick was lazy, and used a password that you have already found. Attackers make the same mistakes as everybody else.
? "Same password as the blu account".
? `openssl enc -d -aes-256-cbc -pbkdf2 -in stick/song.mp3`, and then the password Lighthouse7.
? The plan says: next is **Northgate**, on 19 November. That is tomorrow. Call them now.
! openssl enc -d -aes-256-cbc -pbkdf2 -in stick/song.mp3 -pass pass:Lighthouse7
~ ans tidewater: That one is done already. Who comes next?
~ cmd /^openssl enc -d (?!.*-pbkdf2).*song/: Try it with `-pbkdf2`.
## server > Valid is not the same as trusted
The plan names a server. It has a certificate from a real authority, and browsers show a padlock. The certificate also tells you when the attacker prepared this. Every public certificate leaves such a trace.
? Fetch it with `openssl s_client -connect billing-harbourline.example:443`, and read the dates with `openssl x509`.
? `openssl s_client -connect billing-harbourline.example:443 </dev/null 2>/dev/null | openssl x509 -noout -dates`. Or use the Certificate Viewer.
? It was issued on **15 Nov** 2026, one day before the email.
! openssl s_client -connect billing-harbourline.example:443 </dev/null 2>/dev/null | openssl x509 -noout -dates
~ ans 13 feb: That is the end. When does it begin?
# Close the doors
## warn > After the analysis
Harbourline must warn its customers. But why should they believe this message more than the last one? Because it is signed with the key of the security team, whose fingerprint is in the handbook as well.
? Sign it as you did in lab 12, with `keys/security.pem`.
? `openssl dgst -sha256 -sign keys/security.pem -out warning.sig warning.txt`
? Check it yourself before you send it: `openssl dgst -sha256 -verify keys/security.pub -signature warning.sig warning.txt`.
! openssl dgst -sha256 -sign keys/security.pem -out warning.sig warning.txt
! openssl dgst -sha256 -verify keys/security.pub -signature warning.sig warning.txt
~ if exists(/home/learner/case/warning.sig): The signature does not fit. Is it made with `security.pem`, over `warning.txt`?
## reset > After the analysis
Blu did nothing evil, she only had a bad password. Give her a random one, from the generator of the system. Tell it to her on the phone. The server gets only the hash, and a slow one.
? First the password: `openssl rand -base64 18` prints 24 random characters.
? Then hash it, as in lab 5: `echo -n "THE-PASSWORD" | argon2 "$(openssl rand -hex 8)" -id -t 3 -m 16 -e`.
? Write the result into the file, with `> accounts/blu.new` at the end.
! p=$(openssl rand -base64 18); echo "For Blu, on the phone: $p"; echo -n "$p" | argon2 "$(openssl rand -hex 8)" -id -t 3 -m 16 -e > accounts/blu.new
~ if has(/home/learner/case/accounts/blu.new, /Encoded:/): This is the long output. Add `-e`, so that only the hash is stored.
~ if has(/home/learner/case/accounts/blu.new, /\$argon2i\$/): That is Argon2i. Add `-id`.
## rep > After the analysis
Now write it down. Miso needs facts that she can read out. Every answer is somewhere in your terminal. If you are not sure, go back and look. A guess in a report is worse than a gap.
? Open **Incident Report** on the desktop. It checks each field and tells you where to look again.
? The address is in the deleted lines of the log. The next victim is in the plan.
? invoice-a.txt, the key came in the same email, blu, 198.51.100.77, a word list with a small change, login.log, Northgate, only control of the name, check the key on another way and use a second factor.
~ if app(report) && !report.ok: Fields with a red border do not fit the evidence. The text under each one says where to look.
