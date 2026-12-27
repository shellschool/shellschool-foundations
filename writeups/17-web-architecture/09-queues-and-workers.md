# Queues and background jobs

Customers wait two seconds after each booking, because the portal makes a PDF first. Move slow work into a queue, wake up a worker that nobody started, and deal with a job that can never succeed.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/17-web-architecture/09-queues-and-workers) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The long wait

### 1. Make a booking like a customer: sign in as `nora`, and book 300 kg of pine on sailing 5

Stand in the place of the customer first. You can do it in the browser: sign in, click sailing 5, fill in the form. Or you use the terminal, where you also see the time.

```
curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://moorings.harbourline.lab/login
curl -s -b jar.txt -d 'sailing_id=5&cargo=pine&weight_kg=300' -w '%{time_total}\n' https://moorings.harbourline.lab/bookings
```

### 2. Open the trace of `POST /bookings` in Wake. Which step inside of Moorings took the most time?

More than two seconds for one click. The trace shows where they went. The database needed almost nothing. So more memory or a faster database would not help at all.

- Open the trace of `POST /bookings` in Wake.
- Two long bars belong to steps inside of Moorings. Compare their times.

**Answer:** `make the PDF`

## The forgotten queue

### 3. Martin's queue is a table in the database: `jobs`. How many jobs are `waiting` in it?

Martin has built a queue already. It is a table, and the tests of the last days are still in it. A queue with waiting jobs and nobody who works on them is a common sight.

- `psql harbour -c "SELECT id, kind, target, status FROM jobs"`
- Count only those with the status `waiting`.

**Answer:** `8`

### 4. On which day in November was the oldest of them put into the queue?

The number alone does not tell whether something is wrong. Eight jobs can be normal on a busy morning. The age of the oldest job tells much more.

- The column is `created_at`.
- `psql harbour -c "SELECT min(created_at) FROM jobs WHERE status = 'waiting'"`

**Answer:** `16`

### 5. Nobody works on them. The worker is a service of its own: `moorings-worker`. Start it, and look at its log until the queue is empty

The worker is a program of its own, with its own unit. It takes the jobs out of the table, one after the other. Start it, and watch it work.

```
sudo systemctl start moorings-worker
sleep 3
journalctl -u moorings-worker --no-pager
psql harbour -c "SELECT status, count(*) FROM jobs GROUP BY status"
```

### 6. Make sure that it also starts after the next restart of web01

Why was it off? Probably web01 was restarted, and nobody had told the system to start the worker, too. You had the same problem in lab 3.

```
sudo systemctl enable moorings-worker
```

## The job that never works

### 7. One job failed for good. Read its `last_error` in the table. How many `attempts` did the worker make?

Seven jobs are done. One is not, and the worker has put it aside so that the others could go on. The table knows what happened.

- `psql harbour -c "SELECT * FROM jobs WHERE status = 'failed'"`
- Look at the column `attempts`.

**Answer:** `3`

### 8. The `target` of this job should have been booking `6`. Correct it, and put the job back into the queue: `status` is `waiting`, `attempts` is 0

The error says: there is no booking `broken-17`. Trying again would never help. Lily knows the right number: booking 6. Correct the job, and give it back to the worker.

```
psql harbour -c "UPDATE jobs SET target = '6', status = 'waiting', attempts = 0 WHERE status = 'failed'"
sleep 2
psql harbour -c "SELECT id, target, status, attempts FROM jobs ORDER BY id"
```

## Use it

### 9. Now let Moorings use the queue: `JOBS=queue`, and restart the application

The queue works, the worker works. Only the portal still does everything by itself. One setting changes that.

```
sudo sed -i 's/^JOBS=.*/JOBS=queue/' /etc/moorings/moorings.env
sudo systemctl restart moorings
```

### 10. Book once more, 200 kg of pine on sailing 5. The customer must not wait for the PDF

Stand in the place of the customer once more. The booking is the same, the feeling is not. In Wake you find two traces now: the short one of the customer, and the long one of the worker.

```
curl -s -b jar.txt -d 'sailing_id=5&cargo=pine&weight_kg=200' -w '%{time_total}\n' https://moorings.harbourline.lab/bookings
```

### 11. Do you remember `/report`, which ran into a 504? Ask for it again

In lab 3 you gave the report 120 seconds, and the visitor had to wait more than a minute. That was a plaster. Now you see the real cure.

```
curl -i https://moorings.harbourline.lab/report
```

## Who notices?

### 12. Stop the worker, then book again. The portal does not notice. Which status does the new job have now?

Now the test for the decoupling. Without the worker, the portal must go on as if nothing had happened. That is good for the customers, and it is dangerous for you.

- `sudo systemctl stop moorings-worker`, then book again, or ask for `/report`.
- `psql harbour -c "SELECT id, kind, status FROM jobs ORDER BY id DESC LIMIT 3"`

**Answer:** `waiting`

### 13. Nobody would see that. The page `/metrics` has a number for it. What is the name of this number?

The customer got a friendly page, and the mail never comes. Someone has to count the waiting jobs, day and night. A monitoring system does it, and it reads the numbers from a page like this one.

- `curl https://moorings.harbourline.lab/metrics`
- Look for a line about jobs. Lines with `#` are explanations.

**Answer:** `jobs_waiting`

### 14. Start the worker again, and leave an empty queue

Leave everything as you would like to find it: the worker is running, and nothing waits.

```
sudo systemctl start moorings-worker
sleep 2
psql harbour -c "SELECT status, count(*) FROM jobs GROUP BY status"
```
