# Only what you need
## size > Ask before you load
On an expensive line, you ask first. A `HEAD` request brings the headers of the file, and not one byte of the film. The size is written there.
? The option is `-I`.
? `curl -I https://depot.harbourline.lab/film.bin`. The size is the length of the content.
? `content-length` says **24014** bytes.
~ prog curl
## ranges > Ask before you load
Look at the same answer again. The server offers something that Marble needs. Without this header you could still try, but you would not know what happens.
? It is a header with a value of only one word: `bytes`.
? Its name begins with `accept`.
? The header is **accept-ranges**.
~ ans range: That is what **you** send. How does the server offer it?
~ ans bytes: That is the value. What is the name of the header?
## start > Only a part
Now take a small piece from the beginning. Many kinds of files have a mark there that tells what they are. Counting starts at 0, so 0 to 11 are twelve bytes.
? curl has the option `-r` for a range.
? `curl -r 0-11 https://depot.harbourline.lab/film.bin`
? The first bytes are **HARBOUR-FILM**.
~ ans HARBOUR-FIL: That is one too few. The last number is included.
~ prog curl
## tail > Only a part
A minus in front means: count from the end. With a log of ten gigabytes this is very useful, because the newest lines are at the end.
? The range is `-14`. In front of the minus stands nothing.
? `curl -r -14 https://depot.harbourline.lab/film.bin`
? The file ends with `THE-END: tern`, so the word is **tern**.
~ cmd /-r 14/: Without a minus in front, the server does not know what you mean. Write `-r -14`.
# The broken download
## half > Continue a download
You are Marble, and the line drops after 10000 bytes. We do it on purpose, with a range. Afterwards there is a file on your disk that looks like the film, but is only the beginning.
? A range from 0 to 9999, and `-o` for the name of the file.
? Work in your home folder. `ls -l` shows the size afterwards.
? `curl -r 0-9999 -o film.bin https://depot.harbourline.lab/film.bin`
! cd
! curl -r 0-9999 -o film.bin https://depot.harbourline.lab/film.bin
~ if rawLike(/range: ?bytes=0-10000/i): That is one byte too many. The numbers begin with 0, so 10000 bytes are 0 to 9999.
~ prog curl
## resume > Continue a download
curl can look how much you have, and ask only for the rest. That saves almost half of the way here. With a file of four gigabytes, it saves the whole evening.
? The option is a capital `-C`. A single minus after it means: find out yourself.
? Use `-O` or `-o film.bin`, so that curl finds the file.
? `curl -C - -O https://depot.harbourline.lab/film.bin`
! curl -C - -O https://depot.harbourline.lab/film.bin
~ cmd /curl .*-C -[A-Za-z]/: There is a space after the minus: `-C - -O`.
~ prog curl
## sum > Is it complete?
The size is right now, but is the content right as well? Somebody on the server has written down a fingerprint. Your computer calculates it again from your file, and compares.
? The fingerprint is at the same address, with `.sha256` at the end. Save it in the same folder.
? `sha256sum -c` reads the file with the fingerprint, and looks for the film by itself.
? `curl -O https://depot.harbourline.lab/film.bin.sha256`, then `sha256sum -c film.bin.sha256`
! curl -O https://depot.harbourline.lab/film.bin.sha256
! sha256sum -c film.bin.sha256
~ if said(/sha256sum/, /FAILED/): Your copy is not complete. Continue the download with `curl -C - -O https://depot.harbourline.lab/film.bin`.
~ prog sha256sum
## beyond > Only a part
The film has 24014 bytes, so there is no number 90000. A good server does not send something else instead. It says no, and it tells you how large the file really is.
? `-r 90000-` means from there to the end.
? `curl -i -r 90000- https://depot.harbourline.lab/film.bin`
? The status is **416** Range Not Satisfiable.
~ ans 404: The file exists. Only the part does not. Look at the first line with `-i`.
# Smaller and without end
## gz > Compression
The table is text with much repetition. Ask for a packed version. curl unpacks it for you, so you only notice it in the headers. `-v` shows them all, those you send and those you get.
? `curl -v --compressed https://depot.harbourline.lab/shipments.csv -o /dev/null`
? In the lines with `<`, look for the word `gzip`.
? The header is **content-encoding**.
~ ans accept-encoding: That is your wish, in the lines with `>`. What does the server answer?
~ ans gzip: That is the value. The question is about the name of the header.
## ratio > Compression
Marble pays by the kilobyte. Count what really travels. `size_download` counts the bytes on the line, before curl unpacks them. Then divide the larger number by the smaller one.
? `curl -s -o /dev/null -w '%{size_download}\n' https://depot.harbourline.lab/shipments.csv`
? Then the same with `--compressed`. About 53700 and about 7400.
? 53700 divided by 7400 is a bit more than **7**.
~ ans 8: Almost. It is 7 and a little more. Without rounding up, please.
## chunked > When the end is unknown
A crane reports every box that it lifts. When the answer begins, nobody knows how many there will be. HTTP/1.1 has a way to send something whose size is unknown.
? Use `--http1.1`, because the newer versions do it in another way. And add `-i`.
? `curl -i --http1.1 https://depot.harbourline.lab/live`
? The value is **chunked**.
~ ans gzip: That would be a compression. Read the header `Transfer-Encoding`.
~ if sentLike(/\/live 200/): Do you see no such header? Then it was HTTP/2. Add `--http1.1`.
## hex > When the end is unknown
Normally curl puts the pieces together for you. With `--raw` you see them as they arrive. A size stands alone on a line, and the next piece may begin in the middle of a word.
? `curl --raw --http1.1 https://depot.harbourline.lab/live`. The first line is `18`.
? This number counts with 16 instead of 10: 1 x 16 + 8.
? The first piece has **24** bytes. The shell can calculate it, too: `echo $((0x18))`.
~ ans 18: These are the right digits, but they are hexadecimal. The 1 stands for 16.
~ ans 6: There are six reports. But how large is the first piece?
# The other way
## put > Sending a file
Marble also has to send something. `-T` uploads a file with PUT. If the address ends with a slash, curl puts the name of the file behind it. So the server knows what to call it.
? `-T`, then the file, then the address with the slash at the end.
? `curl -i -T ~/Documents/berth-plan.txt https://depot.harbourline.lab/inbox/`
! curl -i -T ~/Documents/berth-plan.txt https://depot.harbourline.lab/inbox/
~ if sentLike(/ PUT \S+\/inbox 404/): The slash at the end is missing: `/inbox/`.
~ prog curl
