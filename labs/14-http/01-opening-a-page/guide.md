# Open the shop
## open > From the address to the first byte
A browser is a **client**: a program that asks a **server** for things. You give it an address, and it does the rest. `https` means that the connection is encrypted.
? The start page of Tidebrowser shows the shop. You can also type the address.
? Click into the address bar, type `shop.harbourline.lab`, and press Enter. For https, write it in front.
? Type `https://shop.harbourline.lab/` into the address bar and press Enter.
~ if tide.url == http://shop.harbourline.lab/: Almost. This is http, without encryption. Write `https://` in front of the name.
~ if tide.error == dns: The browser knows no such name. Check the spelling: shop, a dot, harbourline, a dot, lab.
## tools > The DevTools
Behind every page there is a list of messages. The **DevTools** show them. Every browser has them, and people who build or test websites use them all day long.
? Look at the right end of the address bar.
? Press the button `DevTools`, or the key F12.
~ if app(terminal): The terminal is for later. The DevTools belong to the window of Tidebrowser: press F12 there.
# Read the list
## count > One page, many requests
You asked for one address, but the browser asked for much more. The HTML names a style sheet, a script and pictures, and each of them is a request of its own. The line at the bottom of the list counts them.
? Look at the bottom of the panel Network.
? If the list is empty, reload the page while the DevTools are open. If a filter is on, choose `All`.
? It says **9** requests: the page, a style sheet, a script, five pictures, and one question that the script asks.
~ ans 5: These are only the pictures. Count everything, or read the line at the bottom.
~ ans 8: Almost. One request starts later than the others, because a script sends it.
## kind > One page, many requests
The browser cannot know which pictures it needs before it has read the page. So one request always comes first, alone, and all the others wait for it.
? Look at the first line of the list, and at the column `Type`.
? On a narrow window, some columns are hidden. Make the window wider, or click the line.
? The type of the first request is **document**. That is the HTML of the page.
~ ans script: Scripts come later. Which line stands at the very top?
~ ans image: Pictures come later. Which line stands at the very top?
## missing > Missing files
Every file has its own **status**. 200 means "here it is". 404 means "I do not have that". The browser does not complain loudly, so nobody notices until a customer writes.
? One line in the list is red.
? Type `status:404` into the filter of the panel Network.
? The missing picture is **flags.svg**. Somebody deleted or renamed the file on the server.
~ ans ship.svg: That one is there. Look for the status 404.
~ ans 404: That is its status. Which file is it?
## heavy > Reading the waterfall
The customer has a slow line. There, the size of the files counts. Size means the number of bytes that travel over the network. The page itself is often small, and one picture is larger than all the rest together.
? The list can sort itself.
? Click the title `Size` once for the smallest first, and again for the largest first.
? The largest file is **ship.svg**, more than 15 kB even after packing. The other pictures have less than 1 kB each.
~ ans app.css: The style sheet is not the first one. Sort by size: click the title twice.
# Look into one request
## head > The DevTools
A click on a line opens the details. The server sends some information about itself and about the file before the content. These lines are called **headers**, and you will learn many of them in this module.
? Click the first line, the document. The tab `Headers` opens.
? Look under `Response headers` for the name `Server`.
? It says **nginx/1.24.0 (Ubuntu)**. nginx is one of the most used web servers in the world.
~ ans tidebrowser: That is the client. Look at the response headers, not at the request headers.
~ ans 10.20.4.20: That is its address. Which program runs there?
## timing > Reading the waterfall
Where does the time go? The tab **Timing** cuts one request into its phases: finding the address, connecting, waiting, receiving. This tells you what to repair.
? Click a request, then look at the tabs of the details.
? The tab is the last one, `Timing`. If you do not see it, move the row of tabs sideways.
~ if dev.tab == headers: You are in the details already. Now choose the tab `Timing`.
## dns > From the address to the first byte
A name is made for people. The network needs a number, so the first step is always a question to **DNS**. You can ask it yourself, without a browser.
? Open the terminal. You know the command from the modules about Linux and networks.
? `dig` asks DNS. With `+short`, it prints only the answer.
? `dig +short shop.harbourline.lab` says **10.20.4.20**. In the DevTools you find it too, under `Server`.
~ ans 443: That is the port. The address has four numbers.
~ ans 10.20.4.17: That is your own computer. Ask for the name of the shop.
# See it like the customer
## slow > Reading the waterfall
Your browser has kept a copy of most files, so they appear at once. A new customer has no copies, and on a ship every message goes up to a satellite and back. The DevTools can show you both. Look which bars grow.
? In the bar over the list, there is a box `No cache`, and a menu with `Office line`.
? Tick `No cache`, choose `Slow satellite`, then reload the page with F5 or the round arrow.
~ if tide.line == slow: That is the slow line, but most files came out of the cache. Tick `No cache` and reload.
~ if dev.line == slow: The slow line is chosen. Now reload the page, so that everything is fetched again.
~ if dev.line == off: Now the browser is offline. Choose `Slow satellite`.
## source > The source and the living page
What you see is not always what the server sent. `View page source` shows the original text, before any script has touched it. Look for the sentence about the high tide there.
? Open the menu with the three dots at the right end of the bar, and choose `View page source`.
? In the page it says "High tide 14:52". In the source, look for the line with `id="today"`.
? The source says **Asking the harbour...**. A script replaces it a moment later.
~ ans High tide 14:52, 6 ships in port: That is the text on the screen. The source has another text in the same place.
## news > The source and the living page
The time of the high tide is not in the HTML, so it came later, with another request. A script sent it. In the list, such a request has the type **fetch**, because `fetch` is the name of the command in the script.
? Go back to the tab of the shop. Choose the filter `Fetch/XHR` in the panel Network.
? Click the only line, and read its address. You can also find it in the file `app.js`.
? The address is **/api/today**. The answer is a small piece of data, and the script puts it into the page.
~ ans app.js: This is the script that asks. What does it ask for?
