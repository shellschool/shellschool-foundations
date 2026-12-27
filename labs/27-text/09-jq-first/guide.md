# Find your way
## pretty > A path to every value
Programs do not care about line breaks, so they leave them out. A dot is the filter that changes nothing, and jq prints the result with one entry per line. This is what you do first with every JSON file.
? The filter for "everything" is one single character.
? It is a dot, with a space before the name of the file.
? `jq . inventory.json`
! jq . inventory.json
~ cmd /^cat inventory/: Everything in one line. Let jq print it: `jq . inventory.json`.
~ cmd /^jq inventory\.json/: jq takes the first word as the filter. Put a dot before the name of the file.
~ cmd /^jq -c/: `-c` does the opposite: everything in one line. Leave it out.
## path > A path to every value
To write a filter, you need the path to the value. In the JSON Explorer, you open the boxes one by one, and it writes the path for you. Notice the number in it: arrays count from 0, so `[3]` is the fourth server.
? Open the JSON Explorer on the desktop. Click on `servers`, then look into the entries.
? db01 is number 3. Click on `3`, then on `disk`, then on `used_gb`.
? Above the tree it now says `.servers[3].disk.used_gb`. The button **Use as filter** runs it.
~ if jt-path ~ /size_gb/: That is the size of the disk. Click on `used_gb`, one line lower.
~ if jt-path ~ /^\.servers\[[0-24-9]\]\.disk\.used_gb/: This belongs to another server. db01 is number 3.
## len > A pipe inside of jq
Do not count by hand. `.servers` is the array, and `length` tells you how many entries it has. The pipe between them stands inside of the quotes, because it belongs to jq and not to the shell.
? Which word gives the number of entries?
? `.servers | length`, in single quotes.
? `jq '.servers | length' inventory.json` prints **6**.
~ cmd /^jq length|^jq '\.? ?\|? ?length'/: That counts the keys of the whole object. Go into `.servers` first.
~ cmd /^jq \.servers \| length/: Without quotes, the shell looks for a program called length. Put the filter in single quotes.
## names > Output
`[]` without a number means "every entry". The names come out one by one. For a list that other tools can read, you do not want the quotes, so use `-r`.
? `.servers[]` gives every server. What comes behind it?
? `.servers[].name`, and the option for raw text.
? `jq -r '.servers[].name' inventory.json > ~/servers.txt`
! jq -r '.servers[].name' inventory.json > ~/servers.txt
~ if has(/home/learner/servers.txt, /"/): The names still have quotes. Add `-r`.
~ cmd /\.servers\.name/: `servers` is a list, and a list has no name. Go through all entries, with `[]`.
# Choose
## port > Choose with select
`select` lets only some servers through. `.ports` is an array, and `index(5900)` looks for the number in it. A kiosk in the lobby with an open remote control is not a good idea.
? Go through all servers, and choose with `select( )`.
? The test is `.ports | index(5900)`. The number has no quotes.
? `jq -r '.servers[] | select(.ports | index(5900)) | .name' inventory.json` prints **kiosk-3**.
~ cmd /index\("5900"\)/: In this file, ports are numbers. Leave out the quotes.
~ cmd /\.ports == 5900/: `.ports` is a whole list, not one number. Look inside of it, with `index(5900)`.
## tags > Choose with select
Tags are labels that people put on servers. If they are right, they answer the most important question after an incident within a second: where are the data of our customers?
? The same as with the ports, only with a text.
? A text needs double quotes: `index("customer-data")`.
? `jq -r '.servers[] | select(.tags | index("customer-data")) | .name' inventory.json` prints **2** names.
~ cmd /index\(customer-data\)/: Without quotes, jq looks for a function called customer. Write `"customer-data"`.
## hosts > Output
With `\( )`, you put values into a text of your own. So jq can write any format: a list, a command, a line of a configuration.
? Build one text for each server, with two values in it.
? `"\(.ip) \(.name)"` with a space in the middle.
? `jq -r '.servers[] | "\(.ip) \(.name)"' inventory.json > ~/hosts.txt`
! jq -r '.servers[] | "\(.ip) \(.name)"' inventory.json > ~/hosts.txt
~ if has(/home/learner/hosts.txt, /^"/): The lines have quotes. Add `-r`.
~ if has(/home/learner/hosts.txt, /^\d[\d.]*\n[a-z]/): Address and name are on separate lines. Put both into one text: `"\(.ip) \(.name)"`.
## broken > Broken JSON
JSON is strict, and a small mistake stops a whole service. jq tells you the line in which it gave up. The reason is often one line higher: a comma promises that something else will come.
? `jq . broken.json`, and read the message.
? Look at the end of line 4. Nothing follows, so there may be no comma.
? Open the file with `nano broken.json` or in the Text Editor, and delete the comma behind `"ops"`. Or `sed -i 's/"ops",/"ops"/' broken.json`.
! jq . broken.json
! sed -i 's/"ops",/"ops"/' broken.json
! jq . broken.json
~ if !has(/home/learner/broken.json, /"owner"/): The line with the owner is gone. It should stay, only without the comma at its end.
~ cmd /^jq .*broken\.json/: The message names line 5. The comma that causes it stands at the end of line 4.
# The audit log
## failed > One event per line
This file is a long row of objects, one per line. jq runs the filter for each of them. `-c` keeps every result in one line, so that `wc -l` counts events and not lines of nice output.
? Choose the events with `ok` equal to false.
? `select(.ok == false)`. With `-c`, each event is one line.
? `jq -c 'select(.ok == false)' cloud.json | wc -l` prints **20**.
~ cmd /^jq 'select\(\.ok == false\)' cloud\.json \| wc/: Without `-c`, each event takes many lines. Then `wc -l` counts too much.
~ cmd /== "false"/: `false` in quotes is a text. Leave out the quotes.
## top > One event per line
jq takes out the value, and the chain from lab 5 counts it. This is how you get to know an unknown log: which kinds of events are there, and which ones are rare? The rare ones are often more interesting.
? Print only `.action`, without quotes.
? Then `sort | uniq -c | sort -rn`.
? `jq -r .action cloud.json | sort | uniq -c | sort -rn | head` begins with **storage.ListObjects**. Look at the end of the list as well.
~ cmd /^jq \.action/: Now count them: `| sort | uniq -c | sort -rn`.
## who > Reading an audit log
A service account belongs to a program. This one normally works from inside, from 10.20.4.25. The same account from an address outside means that somebody has its key.
? The address stands in `source_ip`. The name is one level deeper, in `user`.
? `select(.source_ip == "198.51.100.201") | .user.name`
? `jq -r 'select(.source_ip == "198.51.100.201") | .user.name' cloud.json | sort -u` prints **svc-deploy**.
~ ans marcus: That was on the gateway. In the cloud, the stranger uses another account.
~ cmd /\.user' cloud|\| \.user$/: That is the whole object. The name is in `.user.name`.
## made > Reading an audit log
An intruder does not want to depend on a stolen key. So they create an account of their own, with a harmless name. If you only change the stolen key, they are still inside.
? Choose the event with this action, and look at all of it.
? `jq 'select(.action == "iam.CreateUser")' cloud.json`. The details stand in `request`.
? The new account is called **support-tmp**. Three events later, it is an administrator.
~ ans svc-deploy: That is the account that did it. Which one was created?
~ cmd /^grep CreateUser/: Found. Now read it more easily: `jq 'select(.action == "iam.CreateUser")' cloud.json`.
## save > One event per line
Keep the evidence, and keep it as JSON. With `-c`, each event stays in one line, so that you and others can go on working with it. In the next lab, you turn it into a report.
? The same `select` as before, but the whole event.
? `-c` prints one event per line. Then `> ~/stranger.json`.
? `jq -c 'select(.source_ip == "198.51.100.201")' cloud.json > ~/stranger.json`
! jq -c 'select(.source_ip == "198.51.100.201")' cloud.json > ~/stranger.json
~ if has(/home/learner/stranger.json, /^\{\n/): One event takes many lines here. Add `-c`.
~ if has(/home/learner/stranger.json, /"10\.20\./): Events from inside are in there as well. Choose by `source_ip`, not by the account.
