# Entra ID and the hybrid company

## What you'll learn
- What Entra ID is, and what it is not
- How accounts get from the domain into the cloud
- The three ways in which a device can belong to a company
- What Conditional Access does, and two policies that every company needs

## A second directory
Mail, chat and files of many companies are in the cloud today. The cloud needs to know the people, too. Microsoft's directory for this is **Microsoft Entra ID**. Until 2023 its name was Azure Active Directory, and you still see this name in many places.

| | Active Directory | Entra ID |
|---|---|---|
| Lives | On your domain controllers | At Microsoft |
| Made for | Windows computers in one network | Web applications, from everywhere |
| Speaks | Kerberos, NTLM, LDAP | OAuth 2.0, OpenID Connect, SAML |
| Structure | Forest, domain, OU | One flat **tenant** |
| Rules for computers | Group Policy | Another service, Intune |
| Most powerful role | Domain Admins, Enterprise Admins | Global Administrator |

So Entra ID is not a domain controller in the cloud. It does another job.

Most companies have both. This is called **hybrid**.

## How accounts get there
A program called **Microsoft Entra Connect Sync** runs on a server in the company. Every **30 minutes** it reads the changes in Active Directory and writes them into Entra ID. (There is a smaller, newer one with the name Cloud Sync.)

```
Active Directory  --- names, groups, hash of the hash --->  Entra ID
   (the source)                                             (the copy)
```
- The domain is the **source**. Synced users are changed there, not in the cloud.
- You choose which OUs are synced. Administration accounts and service accounts stay at home.
- With **password hash sync**, people have the same password in both worlds. What is sent is not the password and not the hash, but a hash of the hash.

```
Get-ADSyncScheduler                      # the plan
Start-ADSyncSyncCycle -PolicyType Delta  # only the changes, now
```
In this lab the program runs on DC01. In a real company it has its own server. This server may read all password hashes of the domain. So it is **as valuable as a domain controller**, and must be protected in the same way.

## The right name
In the cloud, people sign in with their **user principal name**. The domain part must be a name that the company really owns and has proved to Microsoft (a **verified domain**).

`harbourline.lab` exists only inside. Entra ID cannot accept it, so it gives these users an address of the first domain of the tenant. On the real internet this one ends with `onmicrosoft.com`. In this lab it is `harbourline.onmicrosoft.example`.

The repair:

1. Add the public name as an alternative **UPN suffix**. In **Active Directory Domains and Trusts**, right-click the topmost line, **Properties**. Or: `Set-ADForest harbourline.lab -UPNSuffixes @{Add="harbourline.example"}`
2. Give it to the users: `Set-ADUser lily.bright -UserPrincipalName lily.bright@harbourline.example`
3. Wait for the sync, or start it.

The old way of signing in at the computers, `HARBOURLINE\lily.bright`, does not change.

## Devices
| Join type | Means | Typical |
|---|---|---|
| **Entra registered** | A private device, known to the company | Your own telephone |
| **Entra joined** | Belongs only to the cloud | Laptop without a domain |
| **Entra hybrid joined** | Member of the domain and known in the cloud | Laptop in a company with both |

`dsregcmd /status` shows it on the computer: `AzureAdJoined` and `DomainJoined`. The line `AzureAdPrt` tells you whether the user has a **primary refresh token**. This is the TGT of the cloud: with it, the browser signs in by itself.

## The door is on the internet
You can reach a domain controller only from inside. The sign-in page of the cloud can be reached by everybody. So a password alone is not enough.

**Conditional Access** is a set of rules in the form: **if** these people use this application under these conditions, **then** ask for this.

Two policies that every company needs:

| Policy | Why |
|---|---|
| **Block legacy authentication** | Old protocols such as IMAP, POP and SMTP with a password cannot ask for a second factor. Attackers use them for exactly this reason |
| **Require multifactor authentication for all users and all resources** | A stolen password alone becomes nearly worthless |

Microsoft's own mail service has refused passwords over IMAP and POP for years. The first policy closes the same door for everything else in the tenant.

The words "all resources" matter. A policy that names only the office portal protects only the office portal. An attacker with a password tries one application after the other, until one of them does not ask for more.

Good habits:
- Begin with **Report-only**. The log then shows whom the policy would hit.
- **Exclude one or two emergency accounts** (Microsoft calls them break glass accounts). They exist only in the cloud, have a hardware key, and lie in a safe. An alarm rings when somebody uses them.
- Better than a code or a tap on the phone: **passkeys** and security keys, because they cannot be given away to a false website.

## Administrators of the cloud
A **Global Administrator** can do everything in the tenant. If this person is a synced account, then whoever breaks into the domain also gets the cloud. And the other way round. So:

- Cloud administrators get separate accounts that exist **only in the cloud**.
- Fewer than five Global Administrators. For most work there are smaller roles, such as User Administrator.

## Read the sign-in logs
Each sign-in has a line: who, when, from where, with which client, with how many factors, and which policies were checked. Double-click a line to see all of it. Look for: unknown places, old clients, one factor only, and a success after many failures.

## Walkthrough
1. Devices: Microsoft Entra hybrid joined
2. Users: 2 with On-premises sync No
3. Users, Lily: lily.bright@harbourline.onmicrosoft.example
4. `Set-ADForest harbourline.lab -UPNSuffixes @{Add="harbourline.example"}`
5. `Set-ADUser lily.bright -UserPrincipalName lily.bright@harbourline.example`
6. `Get-ADSyncScheduler`: 30 minutes
7. `Start-ADSyncSyncCycle -PolicyType Delta`
8. `Disable-ADAccount tyler.reed`, then sync again
9. Sign-in logs: Shift Planner
10. Conditional Access: New policy, all users, legacy clients, Block access, On
11. New policy, all users without emergency1, all resources, Require multifactor authentication, On
12. Users, Jason Cole: remove Global Administrator

## Further reading
- [What is hybrid identity with Microsoft Entra ID?](https://learn.microsoft.com/en-us/entra/identity/hybrid/whatis-hybrid-identity)
- [Block legacy authentication with Conditional Access](https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-block-legacy-authentication)
- [Manage emergency access accounts](https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/security-emergency-access)
