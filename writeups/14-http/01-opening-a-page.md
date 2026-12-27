# What happens when you open a page

You type an address and a page appears. Look behind it with the developer tools, and find out why the shop is slow and which picture is missing.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/14-http/01-opening-a-page) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Open the shop

### 1. Open `https://shop.harbourline.lab/` in Tidebrowser

A browser is a **client**: a program that asks a **server** for things. You give it an address, and it does the rest. `https` means that the connection is encrypted.

- Type `https://shop.harbourline.lab/` into the address bar and press Enter.

### 2. Open the **DevTools** of the browser

Behind every page there is a list of messages. The **DevTools** show them. Every browser has them, and people who build or test websites use them all day long.

- Press the button `DevTools`, or the key F12.

## Read the list

### 3. How many requests did this one page need?

You asked for one address, but the browser asked for much more. The HTML names a style sheet, a script and pictures, and each of them is a request of its own. The line at the bottom of the list counts them.

- Look at the bottom of the panel Network.
- If the list is empty, reload the page while the DevTools are open. If a filter is on, choose `All`.

**Answer:** `9`

### 4. What does the browser fetch first? Look at the column `Type` in the first line

The browser cannot know which pictures it needs before it has read the page. So one request always comes first, alone, and all the others wait for it.

- Look at the first line of the list, and at the column `Type`.
- On a narrow window, some columns are hidden. Make the window wider, or click the line.

**Answer:** `document`

### 5. One picture is missing. What is its file name?

Every file has its own **status**. 200 means "here it is". 404 means "I do not have that". The browser does not complain loudly, so nobody notices until a customer writes.

- One line in the list is red.
- Type `status:404` into the filter of the panel Network.

**Answer:** `flags.svg`

### 6. Which file is the largest one?

The customer has a slow line. There, the size of the files counts. Size means the number of bytes that travel over the network. The page itself is often small, and one picture is larger than all the rest together.

- The list can sort itself.
- Click the title `Size` once for the smallest first, and again for the largest first.

**Answer:** `ship.svg`

## Look into one request

### 7. Click the first request. Which program answers as the server?

A click on a line opens the details. The server sends some information about itself and about the file before the content. These lines are called **headers**, and you will learn many of them in this module.

- Click the first line, the document. The tab `Headers` opens.
- Look under `Response headers` for the name `Server`.

**Answer:** `nginx/1.24.0 (Ubuntu)`

### 8. Open the tab `Timing` of a request

Where does the time go? The tab **Timing** cuts one request into its phases: finding the address, connecting, waiting, receiving. This tells you what to repair.

- The tab is the last one, `Timing`.
- If you do not see it, move the row of tabs sideways.

### 9. Before anything else, the browser needs an address. Which IP address has `shop.harbourline.lab`?

A name is made for people. The network needs a number, so the first step is always a question to **DNS**. You can ask it yourself, without a browser.

- Open the terminal. You know the command from the modules about Linux and networks.
- `dig` asks DNS. With `+short`, it prints only the answer.

**Answer:** `10.20.4.20`

## See it like the customer

### 10. Look at the shop like a new customer on the ship: tick `No cache`, choose the line `Slow satellite`, and reload

Your browser has kept a copy of most files, so they appear at once. A new customer has no copies, and on a ship every message goes up to a satellite and back. The DevTools can show you both. Look which bars grow.

- Tick `No cache`, choose `Slow satellite`, then reload the page with F5 or the round arrow.

### 11. The page shows the time of the high tide. Which text stands in that place in the **source** that the server sent?

What you see is not always what the server sent. `View page source` shows the original text, before any script has touched it. Look for the sentence about the high tide there.

- Open the menu with the three dots at the right end of the bar, and choose `View page source`.
- In the page it says "High tide 14:52". In the source, look for the line with `id="today"`.

**Answer:** `Asking the harbour...`

### 12. Which request brings the time of the high tide? Give its address without the name of the server

The time of the high tide is not in the HTML, so it came later, with another request. A script sent it. In the list, such a request has the type **fetch**, because `fetch` is the name of the command in the script.

- Go back to the tab of the shop. Choose the filter `Fetch/XHR` in the panel Network.
- Click the only line, and read its address. You can also find it in the file `app.js`.

**Answer:** `/api/today`
