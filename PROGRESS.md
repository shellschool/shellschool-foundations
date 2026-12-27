# Module 27, Text and data wrangling: progress

## Done
- core: src/core/regex.js (POSIX + Perl patterns, DFA, limits), sed.js, awk.js, jq.js (loaded at first use), tz.js (time zones, date -d), commands-text.js rewritten (grep, sort, uniq, cut, tr, paste, comm, column, head, tail, cat, wc, nl, fold), commands-data.js (join, split, shuf, iconv, od, expand, numfmt, dos2unix, zgrep). All compared with the real tools
- kit src/kits/text: csvkit programs, Regex Tester, JSON Explorer, Timeline Viewer, data.js with the files of the labs
- labs: all 16, each with lesson, guide, 3 rabbit holes, quiz, by-hand steps
- tests/mods/27-text.test.mjs: 795 known answers of the real tools, limits, changed lines (27-text.cases.json)

## State, 27 December
- all 16 labs played at desktop and phone, 49 rabbit holes opened, 0 failed
- people have US and UK names (names.py of the coordinator, plus the customers and visitors in data.js)

## Plan: 16 labs
01 unknown-data, 02 regex-first, 03 regex-groups, 04 grep, 05 count, 06 sed, 07 awk-fields, 08 awk-programs, 09 jq-first, 10 jq-shape, 11 csv, 12 time, 13 timeline, 14 big-files, 15 masking, 16 case

## How to work
- accept: [AUTO] and {{check-id}} in guide.md were filled with the output of "verify"
- node tests/mods/headless.mjs 27-text  plays everything without a browser (after node scripts/build.mjs --dev)
- the browser tests need the built docs/, so revert docs only after them

## Known
- jq prints 1.10 as 1.1 and 1e3 as 1000 (the real 1.7 keeps the way a number was written). The data avoids such numbers
