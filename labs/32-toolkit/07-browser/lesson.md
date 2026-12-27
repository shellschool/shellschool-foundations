# A browser for testing

Your browser knows more about you than your diary: it is signed in to your mail, your bank and the systems of three clients. If you test with the same browser, everything mixes. The cookie of one client is sent in the test of another, a private tab ends up in a report, and an extension reads along. So the browser gets the same treatment as the lab: separate rooms.

## What you'll learn

- How profiles keep clients and private life apart
- How to send exactly one profile through a proxy
- What you allow when you trust the authority of a proxy
- How to judge an extension before you install it

## Profiles: a room for each client

A **profile** is a complete browser of its own: cookies, history, saved passwords, extensions, settings and trusted certificates. In Firefox the page is called `about:profiles`, and Chrome has it behind the round picture in the corner. Tidebrowser Profiles in this lab shows the same things.

| | Private window | Profile | Virtual machine |
|---|---|---|---|
| Own cookies | yes, until you close it | yes, they stay | yes |
| Own extensions and settings | no | **yes** | yes |
| Own trusted certificates | no | yes in Firefox. Chrome and Edge can use the store of the system for all profiles | yes |
| Good for | a quick look | one client | one client with sensitive data |

A good habit: a profile `northpier` for the client, with another colour, so that you see at once where you are. At the end of the job you delete it.

In a testing profile, switch off:

- **saving passwords**. They belong into a password manager (lab 10)
- **technical data and crash reports** to the maker of the browser. They can contain addresses of the client
- automatic sign-in to a browser account that would copy the history into a cloud

## The proxy

You know the intercepting proxy from module 14. Here, the question is how to connect it properly. A proxy listens on your own computer, at an address like `127.0.0.1` and a port. Sluice uses port **8118**, others often use 8080.

Set the proxy **in the profile**, not for the whole system. Otherwise your updates, your chat and your mail also run through it, and land in the history that you later hand over as evidence.

If the port is wrong, or the proxy is not running, no page loads: "The proxy server is refusing connections."

## The certificate of the proxy

With https, a proxy sees only noise. To read it, the proxy stands in the middle and shows the browser a certificate that it has made itself, signed by its own **authority** (CA). Your browser does not know this authority, so it warns. That is exactly right.

You can now import the authority. Know what you do: **whoever has the secret key of an authority that you trust can pretend to be any website to you.** Your bank as well. So:

1. Import it only into the profile for testing.
2. Use the authority that the proxy has made **on your computer**. Never import one that somebody has sent you.
3. Do not copy it to colleagues. Everybody makes his own.
4. Remove it when the job is done. The deleted profile takes it along.
5. Do not get used to clicking warnings away. With a proper setup there are none, and each new one means something.

Programs can use the proxy, too:

```bash
curl -x http://127.0.0.1:8118 --cacert ~/sluice-ca.crt https://stage.northpier.example/
```

`-x` names the proxy. `--cacert` trusts this authority for one single command. `-k` would switch every check off, and that is a bad habit.

## What the proxy sees, and the scope

A page loads parts from everywhere: fonts, scripts, counters. In the history of the proxy, foreign hosts appear, although you never typed their names. They are **not in your scope**. All proxies can be told which hosts belong to the test, and hide or block the rest. Set that up first. It is the guard of lab 1 for your browser.

The history also shows what the server tells about itself. A header like `X-Powered-By: Quayside 2.1.4` is for nobody but you.

## Extensions

An extension is a program that runs inside your browser. Its **permissions** say how much it can see:

| Permission | What it means |
|---|---|
| Access the page in the current tab, only when you click | small, good |
| Access your data for all websites | reads and changes **everything**, also in your mail |
| Read all cookies | can take over every session |
| Exchange messages with programs other than the browser | can leave the browser |

Before you install one, ask:

- Do I need it at all? Many things are in the DevTools already.
- Who made it, since when, and is the source open?
- Has it been **sold**? Popular extensions are bought by firms that then add advertising or spying. The next automatic update brings it to all users.
- Does the permission fit the purpose? A finder of discounts does not need your history.

In a testing profile, two or three extensions are enough. Extensions are updated by themselves, and each one is a part of your toolkit: write it into the inventory.

## Walkthrough

1. Choose `default` in Tidebrowser Profiles and read the number of cookies.
2. Create `northpier`, and press "Launch profile in the browser".
3. General: two switches off.
4. Network settings: manual, `127.0.0.1`, port `8118`, OK.
5. Open the test system, and read the warning.
6. Certificates: import `~/sluice-ca.crt`.
7. Load the page again.
8. Sluice, History: open the row of the start page, and read the answer.
9. Look at the other hosts in the history.
10. `curl -x ... --cacert ...`
11. Extensions of `northpier`: only Header Lamp.
12. Profile `default`: remove Coupon Finder and the authority.
13. Launch `default`, and remove `northpier`.

## Further reading

- [Firefox: Profile Manager](https://support.mozilla.org/en-US/kb/profile-manager-create-remove-switch-firefox-profiles)
- [Firefox: extension permissions explained](https://support.mozilla.org/en-US/kb/permission-request-messages-firefox-extensions)
- [OWASP Web Security Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- [MITRE ATT&CK T1176, Software Extensions](https://attack.mitre.org/techniques/T1176/)
