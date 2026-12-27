# The long wait
## book > Do not let people wait
Stand in the place of the customer first. You can do it in the browser: sign in, click sailing 5, fill in the form. Or you use the terminal, where you also see the time.
? In Tidebrowser: open `https://moorings.harbourline.lab/login`. After the sign-in, go to `Sailings` and click number 5.
? In the terminal: `curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://moorings.harbourline.lab/login`
? Then `curl -s -b jar.txt -d 'sailing_id=5&cargo=pine&weight_kg=300' -w '%{time_total}\n' https://moorings.harbourline.lab/bookings`
! curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://moorings.harbourline.lab/login
! curl -s -b jar.txt -d 'sailing_id=5&cargo=pine&weight_kg=300' -w '%{time_total}\n' https://moorings.harbourline.lab/bookings
~ if rawLike(/^POST \/bookings [\s\S]*=>\nHTTP\/\S+ 303/): You are not signed in. Sign in first, and send the cookie with `-b jar.txt`.
~ if rawLike(/^POST \/bookings [\s\S]*=>\nHTTP\/\S+ 422/): A value is missing or wrong. The page says which one.
~ prog curl
## long > Do not let people wait
More than two seconds for one click. The trace shows where they went. The database needed almost nothing. So more memory or a faster database would not help at all.
? Open the trace of `POST /bookings` in Wake.
? Two long bars belong to steps inside of Moorings. Compare their times.
? The longest step is to **make the PDF**.
~ ans send the mail: This is the second longest. Compare the two numbers.
~ ans postgresql: Its bars are tiny. Look at the long ones.
# The forgotten queue
## table > The life of a job
Martin has built a queue already. It is a table, and the tests of the last days are still in it. A queue with waiting jobs and nobody who works on them is a common sight.
? `psql harbour -c "SELECT id, kind, target, status FROM jobs"`
? Count only those with the status `waiting`.
? There are **8**.
~ prog psql
## since > Who watches the queue?
The number alone does not tell whether something is wrong. Eight jobs can be normal on a busy morning. The age of the oldest job tells much more.
? The column is `created_at`.
? `psql harbour -c "SELECT min(created_at) FROM jobs WHERE status = 'waiting'"`
? The oldest one came on the **16**th of November. Today is the 18th. So nobody has worked for two days.
~ ans 18: That is today. Look for the oldest job.
~ ans 17: There is an older one.
## worker > Queue and worker
The worker is a program of its own, with its own unit. It takes the jobs out of the table, one after the other. Start it, and watch it work.
? `sudo systemctl start moorings-worker`
? `journalctl -u moorings-worker`, some seconds later. Or ask the table again.
? Repeat `psql harbour -c "SELECT status, count(*) FROM jobs GROUP BY status"` until nothing is waiting.
! sudo systemctl start moorings-worker
! sleep 3
! journalctl -u moorings-worker --no-pager
! psql harbour -c "SELECT status, count(*) FROM jobs GROUP BY status"
~ if appup(moorings-worker): The worker is running. Give it a moment, then look at its log with `journalctl -u moorings-worker`.
~ prog systemctl
## enable > Queue and worker
Why was it off? Probably web01 was restarted, and nobody had told the system to start the worker, too. You had the same problem in lab 3.
? `systemctl is-enabled moorings-worker` says `disabled`.
? `sudo systemctl enable moorings-worker`
! sudo systemctl enable moorings-worker
~ prog systemctl
# The job that never works
## failed > When a job fails
Seven jobs are done. One is not, and the worker has put it aside so that the others could go on. The table knows what happened.
? `psql harbour -c "SELECT * FROM jobs WHERE status = 'failed'"`
? Look at the column `attempts`.
? The worker tried it **3** times, and then gave up.
~ ans 1: That is the number of failed jobs. How often was this one tried?
~ prog psql
## repair > When a job fails
The error says: there is no booking `broken-17`. Trying again would never help. Lily knows the right number: booking 6. Correct the job, and give it back to the worker.
? One `UPDATE` can change several columns: `SET target = '6', status = ..., attempts = ...`
? `psql harbour -c "UPDATE jobs SET target = '6', status = 'waiting', attempts = 0 WHERE status = 'failed'"`
? Then wait a moment. The worker finds it by itself.
! psql harbour -c "UPDATE jobs SET target = '6', status = 'waiting', attempts = 0 WHERE status = 'failed'"
! sleep 2
! psql harbour -c "SELECT id, target, status, attempts FROM jobs ORDER BY id"
~ if sql(SELECT count(*) > 1 FROM jobs WHERE status = 'failed'): There are more failed jobs than before. Did your UPDATE change all rows? You need a `WHERE`.
~ if sql(SELECT count(*) = 1 FROM jobs WHERE target = '6' AND status = 'waiting'): It is in the queue again. Is the worker running? Give it a moment.
~ prog psql
# Use it
## switch > Queue and worker
The queue works, the worker works. Only the portal still does everything by itself. One setting changes that.
? The setting is `JOBS` in `/etc/moorings/moorings.env`.
? `sudo sed -i 's/^JOBS=.*/JOBS=queue/' /etc/moorings/moorings.env`, then `sudo systemctl restart moorings`
! sudo sed -i 's/^JOBS=.*/JOBS=queue/' /etc/moorings/moorings.env
! sudo systemctl restart moorings
~ if has(/etc/moorings/moorings.env, /^JOBS=queue/m) && !runs(JOBS == queue): The file is right. Restart `moorings`, so that it reads the setting.
~ prog systemctl
## fast > Do not let people wait
Stand in the place of the customer once more. The booking is the same, the feeling is not. In Wake you find two traces now: the short one of the customer, and the long one of the worker.
? The same booking as in the first task, with 200 kg.
? `curl -s -b jar.txt -d 'sailing_id=5&cargo=pine&weight_kg=200' -w '%{time_total}\n' https://moorings.harbourline.lab/bookings`
! curl -s -b jar.txt -d 'sailing_id=5&cargo=pine&weight_kg=200' -w '%{time_total}\n' https://moorings.harbourline.lab/bookings
~ if sinceRawLike(switch, /^POST \/bookings [\s\S]*=>\nHTTP\/\S+ 303/): You are not signed in any more. Sign in again.
~ prog curl
## report > Do not let people wait
In lab 3 you gave the report 120 seconds, and the visitor had to wait more than a minute. That was a plaster. Now you see the real cure.
? Ask for the page as you did in lab 3.
? `curl -i https://moorings.harbourline.lab/report`
! curl -i https://moorings.harbourline.lab/report
~ if sinceTraceLike(switch, /\/report 504/): Still 504. Does the application use the queue? Look at `JOBS`, and restart it.
~ prog curl
# Who notices?
## apart > Queue and worker
Now the test for the decoupling. Without the worker, the portal must go on as if nothing had happened. That is good for the customers, and it is dangerous for you.
? `sudo systemctl stop moorings-worker`, then book again, or ask for `/report`.
? `psql harbour -c "SELECT id, kind, status FROM jobs ORDER BY id DESC LIMIT 3"`
? The new job is **waiting**.
~ ans done: Then the worker was still running. Stop it first, then make a new job.
## watch > Who watches the queue?
The customer got a friendly page, and the mail never comes. Someone has to count the waiting jobs, day and night. A monitoring system does it, and it reads the numbers from a page like this one.
? `curl https://moorings.harbourline.lab/metrics`
? Look for a line about jobs. Lines with `#` are explanations.
? The number is called **jobs_waiting**.
~ prog curl
## end > Queue and worker
Leave everything as you would like to find it: the worker is running, and nothing waits.
? `sudo systemctl start moorings-worker`
? Wait a moment, then count the waiting jobs again.
! sudo systemctl start moorings-worker
! sleep 2
! psql harbour -c "SELECT status, count(*) FROM jobs GROUP BY status"
~ if appup(moorings-worker): It is running. Give it a moment to empty the queue.
~ prog systemctl
