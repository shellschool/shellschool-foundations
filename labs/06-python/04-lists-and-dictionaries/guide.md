# Lists
## srt > Lists
A **list** keeps many values in one variable, in an order. `sorted()` gives you a new, sorted list and leaves the old one alone. That is what you want when you only look at data.
? Start the prompt with the file: `python3 -i inventory.py`. Type `open_ports` to see the list.
? `sorted(open_ports)` begins with the smallest. One more argument turns it round.
? Type `sorted(open_ports, reverse=True)`.
! python3 -i inventory.py
! sorted(open_ports, reverse=True)
~ cmd /^sorted\(open_ports\)\s*$/: Sorted, but the smallest is first. Add `reverse=True`.
~ cmd /^open_ports\.sort\(/: This changes the list itself and shows nothing. Look at it now with `open_ports`, or use `sorted(...)`.
~ cmd /^cat /: Good, now you know the data. Load it into Python: `python3 -i inventory.py`.
## uniq > Sets
The log has 20 lines, but some visitors come often. A **set** keeps every value only once. How many different addresses there are is a question you ask of every log.
? Which of the four collections has no repeats?
? `set(visitors)` throws the repeats away. Then count.
? `len(set(visitors))` gives **8**.
~ ans 20: That is all lines, with the repeats. Make a set of it first.
## comp > A list from a list
Private addresses are your own network, everything else is outside. With a **list comprehension** you pick entries from a list in one line. It reads almost like the sentence "all v in visitors that start with 10."
? The form is `[... for ... in ... if ...]`, in square brackets.
? The condition is a method of text: `v.startswith("10.")`.
? Type `[v for v in visitors if v.startswith("10.")]`.
! [v for v in visitors if v.startswith("10.")]
~ cmd /["']10["']\)/: With the point, please. Without it, 100.64.0.1 and 101.2.3.4 would be yours too.
~ cmd /^for v in visitors/: A loop works too, but then you need `append`. In one line: `[v for v in visitors if ...]`.
~ cmd /^\{v for v/: With braces you get a set, and the repeats are gone. Use square brackets.
## alias > Lists
This surprises everybody once. `b = a` does not copy the list. Both names stick on the same one, so a change through `b` is visible through `a`. If you want a second list, write `a.copy()`.
? Type the three commands at the prompt, then look at `a`.
? You added something to `b`. Is `a` another list?
? `a` is now `[22, 80, 443]`, so it has **3** entries.
~ ans 2: That would be right for a copy. Type the lines and look at `a`.
## extra > Lists
Compare what is open with what may be open: that is the heart of every port scan report. Ports 3389 and 5432 on a web server would be remote desktop and a database, and both should not be open to the world.
? Go through the sorted list and ask for each port whether it is in the other list.
? The question is `if port not in allowed:`. Begin the file with `from inventory import open_ports, allowed`.
? `for port in sorted(open_ports):`, then `if port not in allowed:`, then `print(port)`. Each line is indented further than the one before.
! exit()
! cat > extra.py << 'EOF'
! from inventory import open_ports, allowed
! 
! for port in sorted(open_ports):
!     if port not in allowed:
!         print(port)
! EOF
! python3 extra.py
~ if pyLike(extra.py, /\[443, 22/): Do not copy the data. Get it with `from inventory import open_ports, allowed`, so that the program works tomorrow too.
~ if failed(extra, another server) && !failed(extra, the data of today): It works for today only. Take both lists from inventory.py.
~ if failed(extra): One port per line, the smallest first, and nothing else.
# Dictionaries
## owner > Dictionaries
A **dictionary** has pairs of a key and a value. You ask with the key in square brackets and get the value. It stays fast with a million entries, because Python does not have to search.
? Load the data again: `python3 -i inventory.py`. The key is the name of the server.
? The key is text, so it needs quotes, and it stands in square brackets.
? `owners["web01"]` gives **marcus**.
~ ans ops: ops looks after files01 and backup01. Ask for web01.
## safe > Dictionaries
Square brackets insist: no key, then an error. `get()` is polite: you can say what you want to have in that case. Which one is better? For a typing mistake in your own program, the error. For data from outside, `get()`.
? See the error first: `owners["printer"]`.
? `get` is a method and takes two arguments: the key, and what you want when it is missing.
? Type `owners.get("printer", "nobody")`.
! python3 -i inventory.py
! owners.get("printer", "nobody")
~ cmd /^owners\.get\(["']printer["']\)\s*$/: That gives None, and the prompt shows nothing for None. Name the second value: `"nobody"`.
~ cmd /^owners\[["']printer["']\]\s*$/: A KeyError. That is the reason why there is `get`.
## services > Dictionaries
One strange port, and the whole report is gone. Programs that read data from outside have to expect what nobody expected. You already know the method that does not insist.
? Run it and type `22 9100 80`. The last line of the message shows the key that is missing.
? In line 6, `names[int(port)]` insists. Replace it with `get`.
? `print(port, names.get(int(port), "unknown"))`.
! exit()
! echo 22 9100 80 | python3 services.py
! sed -i 's/names\[int(port)\]/names.get(int(port), "unknown")/' services.py
! echo 22 9100 80 | python3 services.py
~ if pyLike(services.py, /9100:/): Now it knows 9100, but not 9101. Let it answer `unknown` for everything that it does not know.
~ if pyLike(services.py, /names\.get\(port/): The keys of the dictionary are numbers and `port` is text. Keep the `int()`.
~ if pyLike(services.py, /get\(int\(port\)\)/): Without a second argument, `get` gives None. Add `"unknown"`.
## tally > Count things
Who tried most often? With a dictionary you need one pass over the data, however many addresses there are. This pattern, count and then sort by the count, is worth learning by heart.
? Begin with an empty dictionary. In the loop, the number of this address grows by 1.
? `counts[address] = counts.get(address, 0) + 1` works for the first time and for all others.
? Print with `for address in sorted(counts, key=counts.get, reverse=True):` and `print(address, counts[address])`.
! cat > tally.py << 'EOF'
! from inventory import failed
! 
! counts = {}
! for address in failed:
!     counts[address] = counts.get(address, 0) + 1
! 
! for address in sorted(counts, key=counts.get, reverse=True):
!     print(address, counts[address])
! EOF
! python3 tally.py
~ if pyerrLike(/KeyError/) && pyran(tally.py) && failed(tally): The first time, the address is not in the dictionary yet. Use `counts.get(address, 0) + 1`.
~ if pyLike(tally.py, /sorted\(counts\)/): That sorts by the address. For the count, add `key=counts.get, reverse=True`.
~ if failed(tally): One line per address: the address, a space, the number. The highest number comes first.
# Compare and combine
## news > Sets
Yesterday and today are two sets of computers. With a minus sign you get what is only in the first one. A computer that nobody knows is the most interesting line of a morning report.
? Load the data into the prompt. Sets can be subtracted, like numbers.
? The order matters: what is in today, without everything from yesterday?
? `today - yesterday` gives `{'kiosk-9'}`, so the new computer is **kiosk-9**.
~ ans laptop7: That one is gone, not new. Turn the question round: `today - yesterday`.
## drift > Sets
**Drift** means that something moved away from the known state. Put it into a program, and it will tell you every morning. When nothing has changed, the best report is an empty one.
? Two loops: one over the new computers, one over those that are gone.
? `for name in sorted(today - yesterday):` prints the new ones. Turn the two around for the others.
? `print("New:", name)` in the first loop, `print("Gone:", name)` in the second one, over `sorted(yesterday - today)`.
! cat > drift.py << 'EOF'
! from inventory import yesterday, today
! 
! for name in sorted(today - yesterday):
!     print("New:", name)
! for name in sorted(yesterday - today):
!     print("Gone:", name)
! EOF
! python3 drift.py
~ if failed(drift, two new ones) && !failed(drift, today): A set has no order. Put `sorted( )` around it, and print one line for each name.
~ if pyLike(drift.py, /print\(["']New:["'], today - yesterday\)/): That prints the whole set in one line. Use a loop, one line for each name.
## patch > Data inside data
A list of dictionaries is how tables look in Python. Filter it, sort it, print it: with these three steps you answer most questions of an inventory. Old servers without updates are where attackers get in.
? First keep the servers with more than 30 days, in a comprehension. Then sort, then print.
? `late = [s for s in servers if s["days"] > 30]`. For sorting: `key=lambda s: s["days"]` and `reverse=True`.
? After `late.sort(key=lambda s: s["days"], reverse=True)`, print in a loop: `print(f"{s['name']} ({s['owner']}): {s['days']} days")`.
! cat > patch.py << 'EOF'
! from inventory import servers
! 
! late = [s for s in servers if s["days"] > 30]
! late.sort(key=lambda s: s["days"], reverse=True)
! for s in late:
!     print(f"{s['name']} ({s['owner']}): {s['days']} days")
! EOF
! python3 patch.py
~ if failed(patch, exactly 30 days) && !failed(patch, today): More than 30 means `> 30`. A server with 30 days is not on the list yet.
~ if pyerrLike(/'<' not supported between instances of 'dict'/): Python does not know how to compare two dictionaries. Tell it what to compare: `key=lambda s: s["days"]`.
~ if failed(patch): Compare with the example, sign by sign: `backup01 (ops): 162 days`.
