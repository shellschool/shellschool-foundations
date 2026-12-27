# A thing and its app: the TideTag

## What you'll learn
- What changes when a part of your system is in foreign hands
- Three weak points of devices: shared keys, open updates, long lives
- What an app may leave on a telephone
- Threats for people, and the basic rules for connected products

## In whose hands?
Until now, everything important stood in a locked room. A product is different. It is sold, carried away, opened, lost and forgotten.

| Part | Where it lives | Who can touch it |
|---|---|---|
| Tag | On a container, on a lorry, in a harbour | Everybody who walks by |
| Gateway | On a mast in the harbour | Us, and whoever climbs up |
| App, and what it stores | In the pocket of a customer | The customer, and whoever finds his telephone |
| Service, positions | In a data centre | The supplier |

So the first step is again a line around each place. Look at the boundary around the tag: inside there is only one thing, and it is alone. That is not nice, and it is the truth.

Small connected devices are called **IoT**, the *Internet of Things*: cameras, locks, heating, watches, machines.

## Weak point 1: the same key everywhere
You have opened two tags with a screwdriver, your own ones, and looked for text in their memory. For this there are tools: `strings` shows all readable text in a file, also in a program.

If two devices contain the same key, all of them do. Whoever opens **one** speaks in the name of **all**. This is called a **class break**. The cure: every device gets its own key in the factory. Then a thief has one tag, and the service can block this one.

A password that is the same in all devices is the same mistake. In 2016, a program called **Mirai** walked through the internet with a list of about sixty factory passwords. It took over hundreds of thousands of cameras and routers, and with them it blocked large parts of the internet for hours. Nobody had to find a hole.

## Weak point 2: who may change the program?
A device needs updates. But whoever can give it a program can do everything with it. Look for two things:

- **The way.** `http` without the s means: everybody on the way can read and change it.
- **The check.** Does the device check a **signature** before it writes? The size or a number is no proof. Anybody can make a file of the right size.

With a signature, even the way does not matter so much. A false program is refused, wherever it comes from. In lab 11 you sign and check files yourself.

## Weak point 3: a long life
A telephone is used for three to five years, a lock for fifteen. Who sends updates in year five? Compare two numbers in every offer: **how long does the thing live, and how long does the maker repair it?** What lies between them is time without protection.

And some mistakes stay for ever. If 5,000 delivered tags accept every update without a check, then you cannot be sure to reach them with a better one. Somebody else may be faster.

## The app in the pocket
An app is a program on a computer that belongs to somebody else. So the rules are those of the browser:

- **The service decides.** What the app hides, somebody can still ask for. Each request needs the check: does this belong to this customer?
- **No secrets in the app.** Everybody can unpack an app and read it.
- **Little on the telephone.** A sign-in token opens the account like a password. It belongs into the protected store of the system: **Keystore** on Android, **Keychain** on iPhones. It does not belong into a normal file, and not into a backup.

On Android, a file called the **manifest** tells what an app wants and may do. `android:allowBackup="true"` means that its files go into the backup of the telephone. `usesCleartextTraffic="false"` is good: no connections without encryption. A list of testable requirements for apps is the **OWASP MASVS**.

## Denial of service for a battery
A device can also be put out of action without breaking it. A tag that sleeps lasts for years. If somebody keeps it awake, it is dead after days. For small devices, the letter D often means: energy, memory, radio.

## Threats for people
STRIDE asks what can happen to the system. Ask one question more: **what does the system do to people?** A tag on a container also shows where the driver sleeps, when he takes a break, and when he is ill. Nobody wanted this. It follows from the data.

Whoever wants to do this in an orderly way uses **LINDDUN**, seven letters for privacy, made for the same drawings. The best answers are always the same: collect less, less exactly, and delete earlier. Module 19 tells about the rights of people over their data.

## The basic rules
In Europe, a standard describes the least that a connected product for homes should do: **ETSI EN 303 645**, with 13 groups of rules. The first three are: no password that is the same in all devices, a public contact for reports of holes, and updates. In the United Kingdom, the law has demanded three things of consumer products since 29 April 2024: no such passwords, a contact for reports, and a clear statement for how long there will be updates. In the European Union, the **Cyber Resilience Act** demands much more from December 2027 on.

`baseline.csv` in this lab puts the 13 groups into our own short words. They are a good list of questions for every supplier, also for things that are not for homes.

## Walkthrough
1. Boundary `On the container` with the tag.
2. Boundary `Phone of the customer` with App and Phone storage.
3. Boundary `Cloud of Norlight` with Service and Positions.
4. `diff strings-0417.txt strings-0988.txt` shows only the number. The key **9f3c71aa04be55d2** is the same.
5. The key: Tag, Spoofing.
6. "size ok, writing": only the **size**.
7. The update: `Update server > Tag`, Tampering.
8. **allowBackup** is `true`.
9. Token: Phone storage, Information disclosure. Battery: Tag, Denial of service. Containers of others: Service, Elevation of privilege.
10. The driver: Positions, Information disclosure.
11. Six measures. For the driver: delete the exact positions after 30 days.
12. `grep -c ',no$' baseline.csv`: **8**.
13. Six years of battery, two years of updates: **4** years without.

## Further reading
- [UK government: the product security regime for connected products](https://www.gov.uk/government/publications/the-uk-product-security-and-telecommunications-infrastructure-product-security-regime)
- [Android: Security recommendations for backups](https://developer.android.com/privacy-and-security/risks/backup-best-practices)
- [OWASP Mobile Application Security](https://mas.owasp.org/)
