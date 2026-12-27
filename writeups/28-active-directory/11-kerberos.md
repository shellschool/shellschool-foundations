# Signing in with Kerberos and NTLM

You type your password once in the morning, and all servers believe you. Look at the tickets that make this possible, find the old way next to it, and read both in the log of the domain controller.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/28-active-directory/11-kerberos) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## In Lily's pocket

### 1. On WS-12, as Lily: how many Kerberos tickets are in the cache?

Windows keeps the tickets in memory and shows them only if you ask. Lily has done nothing yet except signing in.

- In the Remote Desktop window: `klist`
- The first line says how many tickets are cached.

**Answer:** `2`

### 2. Ticket #0 is the ticket for getting tickets. What is the name of its **Server**, before the slash?

The name of the first ticket looks strange. krbtgt is a real account of the domain. Nobody signs in with it. Its key seals all TGTs, so it is the best guarded secret of a domain.

- Look at the block `#0>`, line Server.
- The part before the slash.

**Answer:** `krbtgt`

### 3. How many hours is this ticket valid, from start to end?

If somebody steals this ticket, he can be Lily for the rest of the day. That is why the time is limited, and why it helps to sign out.

- Compare Start Time and End Time of ticket #0.
- The clock uses 24 hours here.

**Answer:** `10`

## A ticket for a server

### 4. Open the share `\\files01\Shipping` from WS-12, and get a ticket for the file server that way

Lily only wants to see a folder. In the background, WS-12 shows its TGT to the domain controller and gets a ticket for `cifs/files01`. CIFS is an old name for Windows file shares.

```
[ws12] dir \\files01\Shipping
[ws12] klist
```

### 5. On DC01: which **Event ID** says that a service ticket was requested?

The domain controller writes down each ticket that it gives out. This makes its log so valuable: you see who went to which server, and when.

- Go to PowerShell (Admin) or Event Viewer on DC01, log **Security**.
- The table in the lesson lists the events. 4768 is the TGT. The service ticket is the next number.

**Answer:** `4769`

### 6. Open the newest of these events. What is its **Ticket Encryption Type**?

This number says how the ticket is encrypted. AES is what you want to see. If one account suddenly asks for many tickets with the old RC4, somebody may want to guess passwords at home. More about this in lab 16.

- Show the whole event: `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4769} -MaxEvents 1 | Format-List`
- Look at the end, below Additional Information.

**Answer:** `0x12`

## The old way

### 7. On WS-12: open the same share with the **address** of the server instead of its name, `10.20.4.17`

The server is the same, the folder is the same. Only the way you write it is different. An address is not a name, and Kerberos needs a name.

```
[ws12] dir \\10.20.4.17\Shipping
[ws12] klist
```

### 8. No new ticket appeared, because Windows used NTLM. Which Event ID did DC01 write this time?

The user did not notice anything, but her laptop has just used a method from the nineties. In a real network, many scripts and mapped drives do this all day, only because somebody wrote an address.

- On DC01, look at the newest event of the log Security.
- `Get-WinEvent -LogName Security -MaxEvents 1`

**Answer:** `4776`

## Reading failures

### 9. Somebody typed wrong passwords this morning: event 4771. Which **Failure Code** does it have?

A failed sign-in is normal. People mistype. The code tells you the reason, and the reason tells you whether to worry.

- In Event Viewer: Security, **Filter Current Log...**, 4771.
- `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4771} -MaxEvents 1 | Format-List`

**Answer:** `0x18`

### 10. From which computer address did these attempts come?

Four wrong passwords within half a minute for one account, all from one computer. If it is Paige's own laptop, it was probably Paige before her coffee.

- The same event, below Network Information.
- IPv4 addresses are written in the IPv6 form, with `::ffff:` in front.

**Answer:** `10.20.4.114`

### 11. The database on SQL01 has the service name `MSSQLSvc/sql01.harbourline.lab:1433`. Which account does it belong to?

When somebody wants a ticket for the database, the domain controller must know whose key to use. It finds the account through this name.

- The tool is `setspn`. The option for searching is `-Q`.
- `setspn -Q MSSQLSvc/*`

**Answer:** `svc-sql`

## Out of time

### 12. Sign Lily out on WS-12 and try to sign in again, password `Tide-Table-2026!`. The message says there is a difference between client and server. A difference of what?

Lily's password is right, her account is fine, the network works. Still she cannot get in. Read such messages slowly. They usually say what is wrong.

- Click **Sign out** in the blue bar, then sign in as `lily.bright`.
- The message begins with: There is a ...

**Answer:** `time`

### 13. Sign in as the local administrator `WS-12\mary`, password `shellschool`, and set the clock right

Nobody from the domain can sign in here now, so you need the local administrator again. In the domain, clocks normally follow the domain controller. On this laptop the battery of the clock is probably empty.

```
[ws12] w32tm /resync
```
