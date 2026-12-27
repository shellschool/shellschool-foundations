# A page is a file
## file > The web root
Behind some addresses there is only a file. The web server adds the path of the address to a folder on the disk. The settings tell you which folder that is.
? `cat /etc/nginx/sites-available/moorings`, and look for `about.html`.
? The directive `root` names the folder. Add the path of the address to it.
? `/srv/www/moorings` and `/about.html` make **/srv/www/moorings/about.html**.
~ ans /srv/www/moorings: That is the folder. Add the name of the file.
~ ans about.html: The name is right. Which folder does `root` say?
## hours > Two kinds of answers
To change a static page, you change the file. There is no program, no database and no restart. The next visitor gets the new text.
? The file belongs to `deploy`, so you need `sudo` to change it.
? `sudo nano /srv/www/moorings/about.html`, replace 17:00 by 18:00, save. Then ask for the page with `curl`.
? `sudo sed -i 's/17:00/18:00/' /srv/www/moorings/about.html`, then `curl https://moorings.harbourline.lab/about.html`
! sudo sed -i 's/17:00/18:00/' /srv/www/moorings/about.html
! curl -s https://moorings.harbourline.lab/about.html
~ if has(/srv/www/moorings/about.html, /18:00/): The file is right. Now ask for the page, with `curl` or in Tidebrowser.
~ cmd /^sed\b/: The file belongs to `deploy`. Put `sudo` in front.
## made > Two kinds of answers
There is no file for the start page. The application makes it at each request, and writes down when it did so. That is how you catch it.
? `curl -s https://moorings.harbourline.lab/ | tail -8`, and again some seconds later.
? Compare the two answers. The time is different.
? The line begins with **Made at**.
~ prog curl
## list > The web root
What happens if somebody asks for a folder and not for a file? The server could show a list of all files in it. A careful server does not.
? The address of a folder ends with a slash.
? `curl -I https://moorings.harbourline.lab/static/`
? The status is **403**, Forbidden. nginx found no `index.html`, and it may not show a list.
~ ans 404: Check the address: `/static/`, with a slash at the end.
# One more page
## page > The web root
Now a page for Lily. A few lines of HTML are enough. It belongs into the same folder as the page about Moorings.
? You need `sudo` to write there. Use the editor in the terminal, or `sudo tee`.
? `sudo nano /srv/www/moorings/holidays.html`, and write a heading and a line with `25 December`.
? `echo '<h1>Holidays</h1><p>We are closed on 25 December.</p>' | sudo tee /srv/www/moorings/holidays.html`
! echo '<h1>Holidays</h1><p>We are closed on 25 December and on 1 January.</p>' | sudo tee /srv/www/moorings/holidays.html
~ cmd /^echo .*>\s*\/srv/: The `>` is done by your own shell, without the rights of sudo. Use `| sudo tee FILE`.
~ if exists(/srv/www/moorings/holidays.html): The file is there. It must contain the date exactly so: `25 December`.
## lost > File first, then the application
The file is there, and still you get 404. The settings have one rule for `/about.html`, one for `/static/`, and one for everything else. Where did your request go?
? Ask for the page, then look who was in the chain.
? `curl -I https://moorings.harbourline.lab/holidays.html`, then open the newest trace in Wake, or read `journalctl -u moorings -n 2`.
? nginx passed the question on to **moorings**, and the application knows no such page.
~ ans nginx: nginx received it. But look at the trace: it passed the request on.
~ cmd /curl .*holidays/: 404. Now look into `journalctl -u moorings -n 2`. Do you find the request there?
## try > File first, then the application
You could write one more rule for this file, and one for each new page. It is better to change the order: first look for a file, and ask the application only when there is none.
? The lesson shows the two blocks. They replace the block `location / { ... }`.
? In `location /` stand `root` and `try_files $uri @app;`. The four proxy lines move to `location @app`. Then `sudo nginx -t` and `sudo systemctl reload nginx`.
? The quick way: put `root` and `try_files` into `location /`, close it, and open `location @app {` above `proxy_pass`. `Show answer` has it as one command.
! sudo sed -i 's#^    location / {#    location / {\n        root /srv/www/moorings;\n        try_files $uri @app;\n    }\n\n    location @app {#' /etc/nginx/sites-available/moorings
! sudo nginx -t && sudo systemctl reload nginx
! curl https://moorings.harbourline.lab/holidays.html
~ if nginx-test == bad: `sudo nginx -t` found a mistake and names the line. Count the brackets, and look for a missing semicolon.
~ if has(/etc/nginx/sites-available/moorings, /try_files\s+\$uri\s+@app/): The line is there. Test with `sudo nginx -t`, reload nginx, then ask for `/holidays.html`.
~ prog nginx
## both > File first, then the application
After each change you test two things: that the new thing works, and that the old things still work. There is no file for `/`, so nginx must jump to `@app`.
? Ask for the start page.
? `curl -I https://moorings.harbourline.lab/`
! curl -I https://moorings.harbourline.lab/
~ if rawLike(/ \/ [\s\S]*=>\nHTTP\/\S+ 403/): 403 means that nginx looked for an index file. Write `$uri` and not `$uri/` in `try_files`.
~ if rawLike(/ \/ [\s\S]*=>\nHTTP\/\S+ 404/): Is there a block `location @app` with `proxy_pass` in it?
# Too much in the folder
## leak > The web root
Before your change, only some files of this folder could be read. Now all of them can. So look at what lies there. Somebody left a note for himself.
? List the folder: `ls -la /srv/www/moorings`
? One file does not belong to a website. Ask for it like a stranger would: `curl https://moorings.harbourline.lab/todo-martin.txt`
? The PIN is **4471**.
~ prog ls
## clean > The web root
A file that visitors must not see does not belong into the web root. Hiding the link is not enough, because there was no link. Move it away, and then check from outside.
? Move it to a folder outside of `/srv/www`, or delete it.
? `sudo rm /srv/www/moorings/todo-martin.txt`, then ask for it with `curl` once more.
? In real life, Martin also needs a new PIN. You do not know who has read the note.
! sudo rm /srv/www/moorings/todo-martin.txt
! curl -I https://moorings.harbourline.lab/todo-martin.txt
~ if gone(/srv/www/moorings/todo-martin.txt): It is gone. Now prove it: ask for the address, and see the 404.
~ cmd /^(rm|mv)\b/: The file belongs to `deploy`. Put `sudo` in front.
# From data to a file
## build > A page that is built, not made
The list of sailings changes only a few times a day. So why make it again for each visitor? This script asks the database once, and writes the answer into a file.
? Read it first: `cat ~/build-board.sh`
? Then run it: `./build-board.sh`
? Then `curl https://moorings.harbourline.lab/board.html`
! ./build-board.sh
! curl -s https://moorings.harbourline.lab/board.html
~ if exists(/srv/www/moorings/board.html): The file is written. Now open `/board.html`.
## late > A page that is built, not made
A ship is late, and the desk writes it into the database. Every page that is made from the database knows it from this moment on. You change exactly one row, so do not forget the `WHERE`.
? `psql harbour` opens the client. The command is `UPDATE`.
? `UPDATE sailings SET status = 'delayed' WHERE id = 3;`
! psql harbour -c "UPDATE sailings SET status = 'delayed' WHERE id = 3"
~ if sql(SELECT count(*) > 3 FROM sailings WHERE status = 'delayed'): Too many ships are late now. The `WHERE id = 3` was missing. Press Reset, or set the others back to `on time`.
~ prog psql
## stale > A page that is built, not made
Here is the price for the speed. The database has changed, but nobody told the file. Look at both pages next to each other.
? `curl -s https://moorings.harbourline.lab/board.html`
? Look at the line with number 3, the ship Gannet.
? The file still says **on time**.
~ ans delayed: That is what the database and the start page say. Look at `/board.html`. If it says delayed, you have built it again already. What did it say before?
## again > A page that is built, not made
A built page is correct until the data changes. Usually a timer builds it again every few minutes, or the program that changes the data starts the script. Today you are the timer.
? What made the file in the first place?
? `./build-board.sh`
! ./build-board.sh
~ if !sql(SELECT status = 'delayed' FROM sailings WHERE id = 3): In the database, sailing 3 is not delayed any more. Look at the task before the last one.
