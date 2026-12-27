# Static files and dynamic pages

## What you'll learn
- The difference between a static file and a dynamic page, and how to see it from outside
- What the web root is, and why nothing private may lie in it
- How nginx decides between a file and the application
- How a static page is built from data, and when it is out of date

## Two kinds of answers
A **static** answer lies finished on the disk. The web server opens the file and sends it. Everybody gets the same bytes.

A **dynamic** answer is made by a program at the moment when somebody asks. It can be different for each visitor and for each second.

| | Static | Dynamic |
|---|---|---|
| Comes from | a file | a program, often with a database |
| Same for everybody | yes | no |
| Speed | very fast | depends on the program and the data |
| Needs | only a web server | web server, application, database, updates for all of them |
| Changes when | somebody changes the file | the data changes |
| Attack surface | small: the web server and the file | larger: every field that the program reads |
| Good for | texts, pictures, style sheets, downloads, manuals | accounts, search, prices, bookings |

**Attack surface** means: all the places where somebody could try something. A file does not read what a visitor types, so there is little to try.

Most real sites are a mix. The page comes from a program, the style sheet and the pictures are files.

A page can also *look* alive although it is a file: a script in it runs in the browser, and asks an API for data. The file is still static. You know such scripts from the module about HTML and JavaScript.

## How to see it from outside
```
$ curl -I https://moorings.harbourline.lab/about.html
content-type: text/html
last-modified: Sat, 19 Sep 2026 09:14:06 GMT
etag: "6aae525e-284"
accept-ranges: bytes
```

The web server takes the time of the file and writes it into `Last-Modified`. A program knows no such time, so the header is usually missing. More hints:

- Ask twice. A dynamic page often contains a time, a number or a name that changes.
- `Accept-Ranges: bytes` means that you may ask for a piece. This is typical for files.
- A `Set-Cookie` header comes from a program.

These are hints and no proof. A program can send any header it likes.

## The web root
The folder from which a web server gives out files is called the **web root** or document root. In nginx, the directive `root` names it. The path of the address is added at the end:

```
location /static/ {
    root /srv/www/moorings;
}
```

`/static/app.css` becomes `/srv/www/moorings/static/app.css`.

There is one iron rule: **everything in the web root is public**. It does not matter that no page links to it. Robots try thousands of well-known names every day: `backup.zip`, `.env`, `.git/config`, `old/`, `database.sql`. So keep these things out:

| Found in many web roots | Why it is bad |
|---|---|
| Copies such as `config.php.bak` or `page.html~` | the web server sends the copy as plain text, with all passwords in it |
| `.git` | the complete history of the source code |
| Notes, exports, backups | names, prices, customers |
| `.env` | the secrets of the application |

What about a folder without a file name, such as `/static/`? nginx looks for `index.html`. If there is none, it answers **403 Forbidden**, unless somebody switched on `autoindex`, which shows a list of all files. A list is useful for downloads, and a gift for everybody who looks for mistakes.

## File first, then the application
Moorings started with one rule for each file:

```
location = /about.html {
    root /srv/www/moorings;
}
```

A new page would need a new rule each time. The usual way is **try_files**: look for a file, and if there is none, do something else.

```
    location / {
        root /srv/www/moorings;
        try_files $uri @app;
    }

    location @app {
        proxy_pass http://moorings_app;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
```

- `$uri` is the path that the visitor asked for.
- `@app` is a **named location**. No visitor can ask for it directly. It is only a place to jump to.
- `proxy_pass` hands the request to the application. More about it in the next lab.

As always with nginx: `sudo nginx -t` tests the settings, `sudo systemctl reload nginx` loads them. Changed *files* need no reload. nginx opens them again at each request.

## A page that is built, not made
There is a third way. A program makes the page **once**, writes it into a file, and the web server gives out the file. A tool that does this for a whole site is called a **static site generator** (Hugo, Jekyll and Eleventy are well-known ones). It takes texts and templates, and writes finished HTML.

| Way | The program runs | Data is as old as |
|---|---|---|
| dynamic page | at each request | this moment |
| built page | when something changed, or once an hour | the last build |

A built page is as fast and as safe as a file. The price: after a change somebody has to build it again. This is the first example of a question that will follow you through this module: **how old may an answer be?**

A **CMS** (content management system, such as WordPress) is an application with a window for writing texts. It makes the pages from a database. That is comfortable for the people who write. But a CMS with its many extensions needs updates each month, and old ones are attacked by robots every day. Some teams use a CMS only inside the house, and publish static files.

## Walkthrough
1. Read the settings of nginx. `root` plus the path gives the file.
2. Change the file with `sudo nano` or `sudo sed`. Then use `curl`.
3. `curl -s https://moorings.harbourline.lab/ | tail`, twice.
4. Ask for `/static/`, with the slash at the end.
5. Write the page with an editor, or with `echo ... | sudo tee FILE`.
6. Look at the newest trace. Who stands in the row?
7. Replace the block `location /` by the two blocks from this lesson. Test, reload, ask.
8. Ask for `/` again.
9. `ls -la /srv/www/moorings`.
10. Move or delete the note, then ask for it again.
11. `./build-board.sh`, then `/board.html`.
12. `psql harbour`, then `UPDATE sailings SET status = 'delayed' WHERE id = 3;`
13. Read `/board.html` again.
14. Run the script once more.

## Further reading
- [nginx: Serving static content](https://docs.nginx.com/nginx/admin-guide/web-server/serving-static-content/)
- [nginx: try_files](https://nginx.org/en/docs/http/ngx_http_core_module.html#try_files)
- [CWE-552: Files or directories accessible to external parties](https://cwe.mitre.org/data/definitions/552.html)
