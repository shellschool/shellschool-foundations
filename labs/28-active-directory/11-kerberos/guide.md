# In Lily's pocket
## count > Tickets
Windows keeps the tickets in memory and shows them only if you ask. Lily has done nothing yet except signing in.
? In the Remote Desktop window: `klist`
? The first line says how many tickets are cached.
? There are **2**: one for getting tickets, and one for the laptop itself.
! [ws12] klist
~ if klist && smb: You have already opened a share, so there are more now. In the morning there were 2.
## tgt > Step by step
The name of the first ticket looks strange. krbtgt is a real account of the domain. Nobody signs in with it. Its key seals all TGTs, so it is the best guarded secret of a domain.
? Look at the block `#0>`, line Server.
? The part before the slash.
? It is **krbtgt**.
! [ws12] klist tgt
~ ans lily.bright: That is the client, the owner of the ticket. Look at the line Server.
## life > Tickets
If somebody steals this ticket, he can be Lily for the rest of the day. That is why the time is limited, and why it helps to sign out.
? Compare Start Time and End Time of ticket #0.
? The clock uses 24 hours here.
? It is valid for **10** hours.
~ ans 168: That is 7 days, the Renew Time. The End Time comes earlier.
# A ticket for a server
## share > Step by step
Lily only wants to see a folder. In the background, WS-12 shows its TGT to the domain controller and gets a ticket for `cifs/files01`. CIFS is an old name for Windows file shares.
? `dir \\files01\Shipping`
? Then look at `klist` again: there is one more.
! [ws12] dir \\files01\Shipping
! [ws12] klist
~ cmd /dir \\\\10\./i: This is the address. For a ticket, use the name: `dir \\files01\Shipping`.
## event > What the log says
The domain controller writes down each ticket that it gives out. This makes its log so valuable: you see who went to which server, and when.
? Go to PowerShell (Admin) or Event Viewer on DC01, log **Security**.
? The table in the lesson lists the events. 4768 is the TGT. The service ticket is the next number.
? It is **4769**.
! Get-WinEvent -LogName Security -MaxEvents 5
~ ans 4768: That is the sign-in, the TGT. The ticket for a service has the next number.
~ ans 4624: This one is written by the server on which somebody signs in. The question is about the ticket.
## etype > What the log says
This number says how the ticket is encrypted. AES is what you want to see. If one account suddenly asks for many tickets with the old RC4, somebody may want to guess passwords at home. More about this in lab 16.
? Show the whole event: `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4769} -MaxEvents 1 | Format-List`
? Look at the end, below Additional Information.
? It is **0x12**, AES-256.
! Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4769} -MaxEvents 1 | Format-List
~ ans 0x0: That is the Failure Code. 0x0 means success.
# The old way
## ip > The old way: NTLM
The server is the same, the folder is the same. Only the way you write it is different. An address is not a name, and Kerberos needs a name.
? `dir \\10.20.4.17\Shipping`
? Then `klist`: no new ticket.
! [ws12] dir \\10.20.4.17\Shipping
! [ws12] klist
## ntlm > What the log says
The user did not notice anything, but her laptop has just used a method from the nineties. In a real network, many scripts and mapped drives do this all day, only because somebody wrote an address.
? On DC01, look at the newest event of the log Security.
? `Get-WinEvent -LogName Security -MaxEvents 1`
? It is **4776**: the computer attempted to validate the credentials for an account.
! Get-WinEvent -LogName Security -MaxEvents 1 | Format-List
~ ans 4769: That was the ticket before. Look at the newest event, after you used the address.
# Reading failures
## code > What the log says
A failed sign-in is normal. People mistype. The code tells you the reason, and the reason tells you whether to worry.
? In Event Viewer: Security, **Filter Current Log...**, 4771.
? `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4771} -MaxEvents 1 | Format-List`
? It is **0x18**: wrong password.
! Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4771} -MaxEvents 1 | Format-List
~ ans 0x40810010: These are the Ticket Options. Look one line below.
~ ans 2: That is the Pre-Authentication Type.
## from > What the log says
Four wrong passwords within half a minute for one account, all from one computer. If it is Paige's own laptop, it was probably Paige before her coffee.
? The same event, below Network Information.
? IPv4 addresses are written in the IPv6 form, with `::ffff:` in front.
? It is **10.20.4.114**. `nslookup 10.20.4.114` tells you the name: WS-14, her laptop.
! nslookup 10.20.4.114
~ ans 10.20.4.112: That is WS-12. Read the event 4771.
## spn > Names of services
When somebody wants a ticket for the database, the domain controller must know whose key to use. It finds the account through this name.
? The tool is `setspn`. The option for searching is `-Q`.
? `setspn -Q MSSQLSvc/*`
? It belongs to **svc-sql**.
! setspn -Q MSSQLSvc/*
~ ans sql01: That is the server. The service runs under an account of its own.
# Out of time
## skew > The clock
Lily's password is right, her account is fine, the network works. Still she cannot get in. Read such messages slowly. They usually say what is wrong.
? Click **Sign out** in the blue bar, then sign in as `lily.bright`.
? The message begins with: There is a ...
? The difference is one of **time** (and date). The clock of WS-12 is 11 minutes wrong.
~ ans password: Then the message would be: The user name or password is incorrect. Read this one again.
## clock > The clock
Nobody from the domain can sign in here now, so you need the local administrator again. In the domain, clocks normally follow the domain controller. On this laptop the battery of the clock is probably empty.
? Sign in as `WS-12\mary` with the password `shellschool`.
? You can measure the difference first: `w32tm /stripchart /computer:dc01`
? `w32tm /resync`
! [ws12] w32tm /resync
~ if wsuser(mary) && !wsclock(): You are in. Now `w32tm /resync`.
