# Static files and dynamic pages

Some pages lie finished on the disk, others are made anew for each visitor. Build both kinds, mix them on one server, find a file that should never have been there, and turn a page with data into a file.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/17-web-architecture/02-static-and-dynamic) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A page is a file

### 1. The page `/about.html` is a file. Where does it lie? The settings of nginx in `/etc/nginx/sites-available/moorings` know it

Behind some addresses there is only a file. The web server adds the path of the address to a folder on the disk. The settings tell you which folder that is.

- `cat /etc/nginx/sites-available/moorings`, and look for `about.html`.
- The directive `root` names the folder. Add the path of the address to it.

**Answer:** `/srv/www/moorings/about.html`

### 2. Correct the opening hours in this file: the desk closes at `18:00`. Then ask for the page

To change a static page, you change the file. There is no program, no database and no restart. The next visitor gets the new text.

```
sudo sed -i 's/17:00/18:00/' /srv/www/moorings/about.html
curl -s https://moorings.harbourline.lab/about.html
```

### 3. The start page `/` is made anew each time. Ask for it twice. One line near the end changes. What are its first two words?

There is no file for the start page. The application makes it at each request, and writes down when it did so. That is how you catch it.

- `curl -s https://moorings.harbourline.lab/ | tail -8`, and again some seconds later.
- Compare the two answers. The time is different.

**Answer:** `Made at`

### 4. Ask for the folder `/static/` itself. Which status comes back?

What happens if somebody asks for a folder and not for a file? The server could show a list of all files in it. A careful server does not.

- The address of a folder ends with a slash.
- `curl -I https://moorings.harbourline.lab/static/`

**Answer:** `403`

## One more page

### 5. Write the page `/srv/www/moorings/holidays.html` for Lily. It must contain the date `25 December`

Now a page for Lily. A few lines of HTML are enough. It belongs into the same folder as the page about Moorings.

```
echo '<h1>Holidays</h1><p>We are closed on 25 December and on 1 January.</p>' | sudo tee /srv/www/moorings/holidays.html
```

### 6. Ask for `/holidays.html`. It is 404, although the file is there! Who gave this answer: read the trace in Wake, or the journal. Which program looked for the page?

The file is there, and still you get 404. The settings have one rule for `/about.html`, one for `/static/`, and one for everything else. Where did your request go?

- Ask for the page, then look who was in the chain.
- `curl -I https://moorings.harbourline.lab/holidays.html`, then open the newest trace in Wake, or read `journalctl -u moorings -n 2`.

**Answer:** `moorings`

### 7. Change nginx: it shall look for a file first, and ask the application only when there is none. Reload, and get `/holidays.html`

You could write one more rule for this file, and one for each new page. It is better to change the order: first look for a file, and ask the application only when there is none.

```
sudo sed -i 's#^    location / {#    location / {\n        root /srv/www/moorings;\n        try_files $uri @app;\n    }\n\n    location @app {#' /etc/nginx/sites-available/moorings
sudo nginx -t && sudo systemctl reload nginx
curl https://moorings.harbourline.lab/holidays.html
```

### 8. Check that you broke nothing: the start page must still come from the application

After each change you test two things: that the new thing works, and that the old things still work. There is no file for `/`, so nginx must jump to `@app`.

```
curl -I https://moorings.harbourline.lab/
```

## Too much in the folder

### 9. Now **every** file in this folder is public. Look what lies there. Which PIN could a stranger read?

Before your change, only some files of this folder could be read. Now all of them can. So look at what lies there. Somebody left a note for himself.

- List the folder: `ls -la /srv/www/moorings`
- One file does not belong to a website. Ask for it like a stranger would: `curl https://moorings.harbourline.lab/todo-martin.txt`

**Answer:** `4471`

### 10. Take this file out of the web root, and prove that nobody can get it any more

A file that visitors must not see does not belong into the web root. Hiding the link is not enough, because there was no link. Move it away, and then check from outside.

```
sudo rm /srv/www/moorings/todo-martin.txt
curl -I https://moorings.harbourline.lab/todo-martin.txt
```

## From data to a file

### 11. Turn a page with data into a file: run `~/build-board.sh`, and open `/board.html`

The list of sailings changes only a few times a day. So why make it again for each visitor? This script asks the database once, and writes the answer into a file.

```
./build-board.sh
curl -s https://moorings.harbourline.lab/board.html
```

### 12. Sailing 3 is late. In the database `harbour`, set its `status` to `delayed`

A ship is late, and the desk writes it into the database. Every page that is made from the database knows it from this moment on. You change exactly one row, so do not forget the `WHERE`.

```
psql harbour -c "UPDATE sailings SET status = 'delayed' WHERE id = 3"
```

### 13. The start page shows it at once. Which status does `/board.html` show for sailing 3?

Here is the price for the speed. The database has changed, but nobody told the file. Look at both pages next to each other.

- `curl -s https://moorings.harbourline.lab/board.html`
- Look at the line with number 3, the ship Gannet.

**Answer:** `on time`

### 14. Bring `/board.html` up to date

A built page is correct until the data changes. Usually a timer builds it again every few minutes, or the program that changes the data starts the script. Today you are the timer.

```
./build-board.sh
```
