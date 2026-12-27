# Case file: the false invoice

## What you'll learn
- How to use the tools of this module together, on one real question
- How to handle evidence
- Why a valid signature can still be a lie
- How to write a report that others can use

## The case
Read `ticket.txt` first. A customer paid 18,400 to the wrong account. The invoice was signed, and the signature was valid. You have the email, two invoices, some keys, the logs, a copy of a USB stick and the accounts of the file server.

There is no new tool in this lab. The question is which one to use, and in which order.

## Evidence first
Before you open anything, make a **hash** of every piece of evidence. If somebody asks later whether you changed something, you calculate the hashes again and show that they are equal.

```
sha256sum stick/* > stick.sha256
```

In a real case:

- work on a **copy**, never on the original
- write down who had what, and when. This is the **chain of custody**
- write down each command that you use, with the time
- stay within the permission that you have. Here, the ticket allows you to test the accounts

## Ask the right questions
| Question | Tool | Lab |
|---|---|---|
| What does this strange text say? | `base64 -d`, Galley | 1 |
| Was this file changed? | `sha256sum`, HMAC | 4, 6 |
| Is this password weak? | `john --wordlist=LIST --rules` | 5 |
| What kind of file is it really? | `file`, `xxd`, `head -c 8` | 1, 7 |
| Can I open it? | `openssl enc -d` | 7 |
| Who signed it? | `openssl dgst -verify` | 12 |
| Is it the right key? | Fingerprint, `sha256sum` of the DER form | 10, 12 |
| Who runs this server, and since when? | `openssl s_client`, `openssl x509` | 13, 14 |

## Valid is not the same as trusted
A signature check answers one question: does this file fit this public key? It does not answer: whose key is it?

The attacker made a key pair, signed the false invoice, and sent the public key along. The check says `Verified OK`, and it is right. The mistake was made before: a key that comes in the same message as the signature proves nothing.

Compare the fingerprint with a source that the attacker does not control. Here, it is the printed handbook:

```
openssl pkey -pubin -in keys/finance.pub -outform DER | sha256sum
```

The same is true for the padlock of a website. A certificate says that somebody controls a **name**. `billing-harbourline.example` is a name that anybody can buy.

## Logs that were changed
An intruder who becomes powerful enough deletes the lines about himself. So a good system sends each log line to another server at once. That server also makes an **HMAC** of each log. The intruder does not have the key, so he cannot make a new tag for the changed log.

```
openssl dgst -sha256 -hmac "$(cat logs/hmac.key)" logs/*.log
diff logs/login.log logs/log-server/login.log
```

`diff` shows the lines that are different. A `>` stands before lines that are only in the second file.

## After the analysis
Finding out is half of the work. Then you act:

1. **Contain**: close the account, warn the next victim.
2. **Repair**: a new password, stored in the right way, and a second factor.
3. **Tell**: a warning that people can check. Sign it, so that nobody can fake this one too.
4. **Learn**: which small change would have stopped the attack?

A report is short, and says what you know, how you know it, and what you do not know.

## Walkthrough
1. `sha256sum stick/* > stick.sha256`
2. `tail -n +10 mail/message.eml | base64 -d`: a new signing key
3. `openssl dgst -sha256 -verify keys/finance.pub -signature invoices/invoice-a.sig invoices/invoice-a.txt`: OK
4. Compare the fingerprints of both keys with keys/handbook.txt
5. HMAC of the logs, compare with logs/tags.txt: login.log
6. `diff logs/login.log logs/log-server/login.log`: zoe
7. `john --wordlist=/usr/share/john/password.lst --rules accounts/users.txt`: Lighthouse7
8. `file stick/*`: song.mp3
9. `openssl enc -d -aes-256-cbc -pbkdf2 -in stick/song.mp3`: Northgate
10. `openssl s_client -connect billing-harbourline.example:443 </dev/null 2>/dev/null | openssl x509 -noout -dates`: 15 November
11. `openssl dgst -sha256 -sign keys/security.pem -out warning.sig warning.txt`
12. `openssl rand -base64 18`, then argon2 into accounts/zoe.new
13. Fill in the report

## Further reading
- [NIST SP 800-61, incident response](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [NIST SP 800-86, forensics in incident response](https://csrc.nist.gov/pubs/sp/800/86/final)
- [IC3 of the FBI: business email compromise](https://www.ic3.gov/PSA/2024/PSA240911)
