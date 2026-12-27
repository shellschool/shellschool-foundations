# Who is still here?
## who > Compare two lists
Lily keeps the list of people, Harbour ID keeps the list of accounts. Nobody has ever put the two next to each other.
? `cat hr/people.csv` and `sudo hidctl names on`. A last day before today means: gone.
? `comm -12 <(awk -F, 'NR>1 && $5!="" && $5<"2026-11-18" {print $1}' hr/people.csv | sort) <(sudo hidctl names on)`
? They are **Dylan and Ruth**.
~ ans /owen/: Look at the date of Owen. He is still here until the end of the year.
~ ans /^dylan$/: That is one. Somebody else had her last day on Friday.
~ ans /breakglass|labelprint/: These are not people. They come later.
## used > Close every way
An old account that sleeps is a risk. An old account that was used is an incident. The log knows the difference.
? `grep user=dylan /var/log/harbour-id/auth.log`
? Look at the last line. The event has a name that ends in `opened`.
? He opened the **customer list**.
## off > Close every way
The first step is the one that hurts him most, because Dylan is signed in at this moment. `off` ends the sessions, too.
? `sudo hidctl sessions` shows who is inside.
? `sudo hidctl off dylan`, and the same for ruth.
! sudo hidctl off dylan
! sudo hidctl off ruth
~ if user(owen, off == true): Owen works here until 31 December. Switch him on again: `sudo hidctl on owen`.
~ if user(dylan, must == true) && !user(dylan, off == true): A cancelled password can be made new with a link. A leaver needs `off`.
# Every other way
## linux > Close every way
Harbour ID is not the only place that knows him. This server has its own accounts. Lock the password, and set the end of the account to a day in the past.
? `sudo passwd -S dylan` shows the state. `usermod` has `-L` for lock and `-e` for the end.
? `sudo usermod -L -e 1 dylan`
! sudo usermod -L -e 1 dylan
~ if locked(dylan) && !has(/etc/shadow, /^dylan:(?:[^:]*:){6}\d+:/m): The password is locked. With a key he can still come in. Set the end as well: `sudo usermod -e 1 dylan`
~ cmd /userdel/: Do not delete him yet. His files would belong to a number, and you still need the traces.
## key > Close every way
The line in this file says: whoever has the other half of the key may come in as Dylan. The other half is on his computer at home.
? `sudo cat /home/dylan/.ssh/authorized_keys`
? `sudo rm /home/dylan/.ssh/authorized_keys`
! sudo rm /home/dylan/.ssh/authorized_keys
## cron > Close every way
Jobs run without anybody signing in. So they go on when the person is gone.
? `crontab` can show the jobs of another user, with `-u`.
? `sudo crontab -l -u dylan`. The file stands behind `-T`.
? It sends **customers.csv**.
~ ans /files\.example/: That is where it goes. Which file goes there?
## stop > Close every way
Every night at half past two, the customer list left the house. Keep a note of the line for the report, then remove it.
? `crontab` has `-r` for remove.
? `sudo crontab -r -u dylan`
! sudo crontab -r -u dylan
~ if account(dylan) && has(/var/spool/cron/crontabs/dylan, /^#.*curl/): A line with `#` in front does not run. Good, but the clean way is to remove it.
## files > Close every way
Dylan did honest work here, too. The berth plan is needed tomorrow. Find what is his, and hand it over.
? `sudo find /srv -user dylan`
? `find` can run a command for everything that it finds: `-exec chown martin {} +`
? `sudo find /srv -user dylan -exec chown martin {} +`
! sudo find /srv -user dylan -exec chown martin {} +
~ if !owner(/srv/yard/customers.csv, paige): The customer list belonged to Paige, not to Dylan. Give it back: `sudo chown paige /srv/yard/customers.csv`
# Join and move
## join > Three moments
A first day without an account is a day of looking at a wall. The role `staff` is enough. She asks for more when she needs more.
? `sudo hidctl --help` shows how to add an account.
? `sudo hidctl add holly "Holly Dean"`
! sudo hidctl add holly "Holly Dean"
~ if user(holly, role == admin): Holly works in the yard. She does not need to rule the sign-in service: `sudo hidctl role holly staff`
## glass > Privileged access
The emergency account has no face. But it came from an address, and a person used the same address four minutes earlier.
? `grep breakglass /var/log/harbour-id/auth.log`, and look at `ip=`.
? `grep 'ip=10.20.4.71' /var/log/harbour-id/auth.log | tail`
? It was the computer of **Jason**.
~ ans /paige/: Paige is the owner of the account, and she keeps the safe. From which address did the sign-in come?
~ ans /10\.20/: That is the address. Whose is it? Search the log for it.
## mover > Privileged access
Jason used to work in IT. When he moved, his role went. He gave it back to himself yesterday. Take the role, and also the way in which he got it.
? `sudo hidctl role jason staff`
? `sudo hidctl new-password breakglass`. Paige puts the new one into the safe.
! sudo hidctl role jason staff
! sudo hidctl new-password breakglass
~ if user(jason, role == staff) && !user(breakglass, must == true): The role is gone. He still knows the password of the emergency account, and can do it again tonight.
~ if user(jason, off == true): Jason still works here, only in another team. Switch him on again: `sudo hidctl on jason`
## lend > Privileged access
The work needs one hour. The right should live just as long.
? `sudo hidctl --help`. Look at `lend`.
? `sudo hidctl lend martin admin 60 "new certificate"`
! sudo hidctl lend martin admin 60 "new certificate"
~ if user(martin, role == admin) && !logLike(/event=role-lent user=martin/): Now he is an administrator until somebody remembers. Set him to `staff`, and use `lend`.
~ if logLike(/event=role-lent user=martin/): He got more than an hour. Set him back with `sudo hidctl role martin staff`, and lend it for 60 minutes or less.
## ends > Privileged access
The best rule is the one that nobody has to remember. At the end of the hour the service itself takes the role back, and writes a line about it. You only look.
? `labclock +2h` moves the clock of the lab.
? Then `sudo hidctl show martin`, and look for `role-returned` in the log.
! labclock +2h
! sudo hidctl show martin
! tail -2 /var/log/harbour-id/auth.log
# Once more
## again > Accounts without a person
A small account is left. Its owner is gone, and so is its printer. After that, run the comparison a second time. The emergency account will still be in it, and that is right: it has an owner and a purpose.
? `cat hr/machines.csv`, then `sudo hidctl off labelprint`.
? The two lists and `comm -23` stand in the lesson, under "Compare two lists".
? `comm -23 <(sudo hidctl names on) <(awk -F, 'NR>1 && ($5=="" || $5>="2026-11-18") {print $1}' hr/people.csv | sort)`
! sudo hidctl off labelprint
! comm -23 <(sudo hidctl names on) <(awk -F, 'NR>1 && ($5=="" || $5>="2026-11-18") {print $1}' hr/people.csv | sort)
~ if user(labelprint, off == true) && !printed(/^breakglass\s*$/): The account is off. Now compare the lists once more. Only one name should come out.
~ if user(breakglass, off == true): On the worst day of the year, this account is the only way in. Switch it on again: `sudo hidctl on breakglass`
