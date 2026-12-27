# Big files: pieces and compression

A film of 24 kB would be nothing in the office. On a ship it breaks off in the middle, every time. Load it in pieces, save bytes with compression, and prove that nothing is damaged.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/14-http/10-transfer) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Only what you need

### 1. How large is `https://depot.harbourline.lab/film.bin`? Find out **without** loading it

On an expensive line, you ask first. A `HEAD` request brings the headers of the file, and not one byte of the film. The size is written there.

- The option is `-I`.
- `curl -I https://depot.harbourline.lab/film.bin`. The size is the length of the content.

**Answer:** `24014`

### 2. Which header says that you may ask for parts of this file?

Look at the same answer again. The server offers something that Martin needs. Without this header you could still try, but you would not know what happens.

- It is a header with a value of only one word: `bytes`.
- Its name begins with `accept`.

**Answer:** `accept-ranges`

### 3. Load only the bytes 0 to 11. What do they say?

Now take a small piece from the beginning. Many kinds of files have a mark there that tells what they are. Counting starts at 0, so 0 to 11 are twelve bytes.

- curl has the option `-r` for a range.
- `curl -r 0-11 https://depot.harbourline.lab/film.bin`

**Answer:** `HARBOUR-FILM`

### 4. Load only the **last** 14 bytes. Which word comes after `THE-END:`?

A minus in front means: count from the end. With a log of ten gigabytes this is very useful, because the newest lines are at the end.

- The range is `-14`. In front of the minus stands nothing.
- `curl -r -14 https://depot.harbourline.lab/film.bin`

**Answer:** `tern`

## The broken download

### 5. Play the broken line: save only the bytes 0 to 9999 as `~/film.bin`

You are Martin, and the line drops after 10000 bytes. We do it on purpose, with a range. Afterwards there is a file on your disk that looks like the film, but is only the beginning.

```
cd
curl -r 0-9999 -o film.bin https://depot.harbourline.lab/film.bin
```

### 6. Now continue where it stopped, without loading the first 10000 bytes again

curl can look how much you have, and ask only for the rest. That saves almost half of the way here. With a file of four gigabytes, it saves the whole evening.

```
curl -C - -O https://depot.harbourline.lab/film.bin
```

### 7. Is the file complete and correct? Load `film.bin.sha256` as well, and check it with `sha256sum -c`

The size is right now, but is the content right as well? Somebody on the server has written down a fingerprint. Your computer calculates it again from your file, and compares.

```
curl -O https://depot.harbourline.lab/film.bin.sha256
sha256sum -c film.bin.sha256
```

### 8. Ask for the bytes from 90000 on. There are none. Which status do you get?

The film has 24014 bytes, so there is no number 90000. A good server does not send something else instead. It says no, and it tells you how large the file really is.

- `-r 90000-` means from there to the end.
- `curl -i -r 90000- https://depot.harbourline.lab/film.bin`

**Answer:** `416`

## Smaller and without end

### 9. Load `/shipments.csv` with `--compressed`. Which header of the answer says how it was packed?

The table is text with much repetition. Ask for a packed version. curl unpacks it for you, so you only notice it in the headers. `-v` shows them all, those you send and those you get.

- `curl -v --compressed https://depot.harbourline.lab/shipments.csv -o /dev/null`
- In the lines with `<`, look for the word `gzip`.

**Answer:** `content-encoding`

### 10. Compare the bytes on the line with and without `--compressed`. How many times smaller is it? A whole number is enough

Martin pays by the kilobyte. Count what really travels. `size_download` counts the bytes on the line, before curl unpacks them. Then divide the larger number by the smaller one.

- `curl -s -o /dev/null -w '%{size_download}\n' https://depot.harbourline.lab/shipments.csv`
- Then the same with `--compressed`. About 53700 and about 7400.

**Answer:** `7`

### 11. `/live` has no `Content-Length`, because nobody knows the end yet. Ask with `--http1.1`. Which value has the header `Transfer-Encoding`?

A crane reports every box that it lifts. When the answer begins, nobody knows how many there will be. HTTP/1.1 has a way to send something whose size is unknown.

- Use `--http1.1`, because the newer versions do it in another way. And add `-i`.
- `curl -i --http1.1 https://depot.harbourline.lab/live`

**Answer:** `chunked`

### 12. Look at the pieces with `--raw`. Every piece begins with its size. How many bytes has the first piece, as a normal number?

Normally curl puts the pieces together for you. With `--raw` you see them as they arrive. A size stands alone on a line, and the next piece may begin in the middle of a word.

- `curl --raw --http1.1 https://depot.harbourline.lab/live`. The first line is `18`.
- This number counts with 16 instead of 10: 1 x 16 + 8.

**Answer:** `24`

## The other way

### 13. The other way round: upload `~/Documents/berth-plan.txt` with `curl -T` into the folder `/inbox/`

Martin also has to send something. `-T` uploads a file with PUT. If the address ends with a slash, curl puts the name of the file behind it. So the server knows what to call it.

```
curl -i -T ~/Documents/berth-plan.txt https://depot.harbourline.lab/inbox/
```
