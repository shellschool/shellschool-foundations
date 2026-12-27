# A next-generation firewall

## What you'll learn
- Why a port number says little today
- To allow applications and people, not numbers and addresses
- How a firewall opens encrypted traffic, and what is wrong with that
- What security profiles do
- To answer the question "who has sent what to where?" from a log

## Ports are only a habit
Thirty years ago, a port was almost a name: 25 was mail, 80 was the web. Today nearly everything uses **port 443**: web pages, films, messengers, cloud storage, and also programs that want to hide.

A classic firewall looks at five things: two addresses, two ports, one protocol. For it, a web page and a stolen list of customers are the same, as long as both go to port 443.

A **next-generation firewall**, NGFW for short, also asks:

| Question | Name | Example |
|---|---|---|
| Which program is talking? | **application** identification | `ssh` on port 443 is still `ssh` |
| Who sits at the computer? | **user** identification | `paige`, group `dispatch` |
| What is inside? | content inspection | a file with malware |
| What kind of page is it? | **URL category** | news, bank, phishing |

The product in this lab is called Seawall. It is invented, but the words and the windows are similar on the real ones. If you can use one, you find your way in the others.

## Start with the log
Do not begin with rules. First look at what really happens. The **dashboard** shows sums: which application, which user, which rule. One click leads to the single sessions.

The **traffic log** has one line for each session, written at its end. The filter is a small language:

```
( app eq ssh )
( user.src eq paige ) and ( action neq allow )
( addr.src in 10.20.4.0/24 ) and ( port.dst eq 443 )
```

`eq` means equal, `neq` means not equal, `in` tests a network. You can also click a value in the table, and the filter grows.

A value of its own is **unknown-tcp**: there was data, but it looks like nothing that the firewall knows. That is either a self-written program of your company, or something that you want to know more about.

## Applications in rules
The first packets of a session show only addresses and ports. The firewall lets them pass if a rule **could** fit. As soon as it recognises the application, it asks the rules again. If no rule fits any more, the session is cut. So you may see that a connection opens and dies one moment later.

In the rule you name the applications, and as service you choose **application-default**. It means: this application, and only on its usual port. SSH on port 443 fails, and a web server on port 4444 fails, too.

Two names that you will often need:

| Application | What it is |
|---|---|
| `web-browsing` | web pages that the firewall can read |
| `ssl` | encrypted, and nothing more is known. Most https pages |

If the firewall recognises a service by the name of its server, it gets its own name, such as `shipsync`. Then `ssl` does not fit any more. After the change of a rule, somebody will miss something. That is normal: look at the log, find the name of the application, ask whether it is needed, and write a rule for it.

## People in rules
Addresses change, people move to a new desk. The firewall asks the sign-in server which person sits at which address. Then the rule says `dispatch` and not `10.20.4.22`. A new colleague gets into the group, and all rules fit at once.

Machines have no user. A printer or a camera that talks to the internet deserves a rule of its own, or none.

## Looking into encrypted traffic
TLS hides the content, also from the firewall. It sees the name of the server, the time and the amount of data. That is often enough to recognise the service. It is not enough to tell whether somebody **fetches** a file or **sends** one.

With **TLS inspection**, the firewall stands in the middle:

```
browser  <== TLS 1 ==>  firewall  <== TLS 2 ==>  server
                     reads and checks
```

For the browser, the firewall issues a certificate with the name of the server. This works only if the computer trusts the **certificate authority** of the firewall. In a company, the administrators install it on all computers.

This is a strong tool, and it has a price:

- It breaks privacy. Banks, doctors and the like are **excluded**. In many countries you must also ask the works council and tell the people.
- The firewall now knows all passwords that pass through. It must be guarded very well.
- Some programs accept only the certificate of their own maker, and refuse to work. This is called **certificate pinning**.
- It costs a lot of computing power.

The decryption rules are read from top to bottom, too. So the exceptions stand **above** the general rule.

There is also **QUIC**, a newer way to carry web pages over UDP port 443. Many firewalls cannot open it. Companies often block it, and the browsers go back to TCP without complaint.

## Security profiles
An allowed session can still be harmful. A **profile** is a list of checks for allowed traffic, and you attach it to a rule:

- **Antivirus** compares files with known malware
- **URL filtering** blocks categories of pages
- **File blocking** stops kinds of files, such as programs
- **Intrusion prevention** looks for known attacks. Lab 15 is about this

What a profile stops, stands in the **threat log**. A profile can only check what the firewall can read. Without decryption, most malware passes unseen.

## What it cannot do
An NGFW is not a magic wall. It guesses the application, and guesses can be wrong. It does not see laptops that work at home without the tunnel. And it has the same weakness as every firewall: a rule "any to any, allow" makes all the technology useless.

## Walkthrough
1. Dashboard, card "Applications by data": the first line is `tidebox`.
2. Click `tidebox`. The sessions with around 58 MB belong to `owen`. Lily's are small.
3. Filter `( port.dst eq 443 ) and ( app eq ssh )`: the user is `jason`.
4. Filter `( app eq unknown-tcp )`: the source is `10.20.4.66`, and there is no user.
5. `Policies`, `Security`, double click `office-web`: applications `web-browsing` and `ssl`, service `application-default`. `OK`, `Commit`.
6. Filter `( user.src eq paige ) and ( action neq allow )`: application `shipsync`.
7. `Add`: name `booking`, from `inside`, user `dispatch`, to `outside`, application `shipsync`, service `application-default`. `Commit`.
8. `Add`: name `agency`, from `inside`, user `lily`, to `outside`, application `tidebox-download`. `Commit`.
9. Filter `( user.src eq lily ) and ( action neq allow )`, click a line: "yes, the content was not visible".
10. `Policies`, `Decryption`, `Add`: source zone `inside`, action `Decrypt`. `Commit`.
11. `Add` again: categories `finance` and `health`, action `Do not decrypt`. Select it, `Move up`, `Commit`.
12. `Objects`, `Profiles`: tick the two boxes. Then set the profile `standard` in `office-web` and `agency`, `Commit`.
13. `Monitor`, `Threat`: `Paperclip.A`.
14. `admin-ssh`: remove the source address, add the user `admins`. `Commit`.

## Further reading
- [NIST SP 800-41: Guidelines on Firewalls and Firewall Policy](https://csrc.nist.gov/pubs/sp/800/41/r1/final)
- [RFC 8446: TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446)
- [NIST SP 1800-37: Addressing Visibility Challenges with TLS 1.3](https://www.nccoe.nist.gov/addressing-visibility-challenges-tls-13)
- [RFC 9000: QUIC](https://www.rfc-editor.org/rfc/rfc9000)
