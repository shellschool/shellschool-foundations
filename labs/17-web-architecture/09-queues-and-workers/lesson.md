# Queues and background jobs

## What you'll learn
- Which work a visitor should wait for, and which work can be done later
- How a queue and a worker fit together
- What happens to jobs that fail
- What to watch, so that a silent queue does not become a problem

## Do not let people wait
A customer books. Moorings writes the booking into the database (2 milliseconds), makes a PDF (1400), sends a mail (900), and only then says "thank you". For the customer nothing happens for more than two seconds. Many press the button a second time.

He does not need the PDF to go on. So Moorings can say "thank you, the confirmation comes by mail", and do the rest afterwards.

| Needed for the answer: do it now | Not needed: do it later |
|---|---|
| check the password | send mails |
| store the booking | make PDFs, resize pictures |
| read what the page shows | reports, exports, backups |
| check if there is space on the ship | tell other systems about it |

Work that is done while the visitor waits is **synchronous**. Work that is done later is **asynchronous**.

There is a second reason. A process that makes PDFs cannot serve anybody else in the meantime. Ten bookings at the same time could stop the portal.

## Queue and worker
```
visitor --> application --> [ job 41 | job 42 | job 43 ] --> worker --> PDF, mail
             "thank you"              queue
```

- The application puts a **job** into the **queue**. A job is a small note: *send the confirmation for booking 7*. That takes a millisecond.
- A **worker** is another program. It takes one job after the other out of the queue, and does it.
- If there is too much to do, you start more workers. The application does not notice.

Both sides know only the queue. The worker may stop, crash or be updated, and the portal goes on. The jobs wait. This is called **decoupling**.

A queue can be many things:

| Kind | Examples |
|---|---|
| a table in the database | the way of Moorings. Simple, and enough for many companies |
| a fast store in memory | Redis, with libraries such as Celery, Sidekiq or RQ |
| a **message broker** | RabbitMQ, Kafka, or the queue service of a cloud |

In a table, several workers must not take the same job. PostgreSQL has `SELECT ... FOR UPDATE SKIP LOCKED` for this: take the next row that nobody else holds.

## The life of a job
In Moorings, the table `jobs` has these columns:

| Column | Meaning |
|---|---|
| `kind`, `target` | what to do, and for which booking or report |
| `status` | `waiting`, `running`, `done` or `failed` |
| `attempts` | how often a worker has tried |
| `last_error` | why it did not work the last time |
| `created_at`, `finished_at` | when it came, and when it was done |

```
SELECT id, kind, target, status, attempts, last_error FROM jobs ORDER BY id;
```

## When a job fails
Some failures go away by themselves: the mail server was busy, the network was gone for a second. So a worker **tries again**, usually with a growing pause. Others never go away: a booking that does not exist will not exist tomorrow either. Such a job is called a **poison message**. If the worker tried it for ever, it would never get to the others.

So after some attempts the job is put aside. Many systems have a separate queue for this, the **dead letter queue**. In Moorings the job gets the status `failed`. Then a person has to look: read the error, repair the cause, and put the job back.

One more rule. A worker can crash in the worst moment: the mail is out, but the job is not marked as done. After the restart it will be done again. Almost all queues promise **at least once**, and not *exactly once*. So write jobs in such a way that doing them twice does no harm. You know this from the API lab: idempotent.

## Who watches the queue?
A queue hides problems. If the worker is off, the portal looks healthy. Nobody sees an error, and customers wait for mails that never come. So measure two numbers, and raise an alarm:

- how many jobs are waiting
- how old the oldest one is

The first one stands at `/metrics` of Moorings. You will learn more about such numbers in the lab about logs.

A queue is also a place that attackers think about. If one cheap request starts one minute of work, a thousand requests start a thousand minutes. So limit who can start expensive jobs, and how many.

## Walkthrough
1. In the browser: sign in, click a sailing, fill in the form. Or with `curl -b jar.txt -d 'sailing_id=5&cargo=pine&weight_kg=300' .../bookings`
2. Compare the bars. The names of the steps stand behind `moorings`.
3. `psql harbour -c "SELECT status, count(*) FROM jobs GROUP BY status"`
4. `min(created_at)`, or sort by this column.
5. `sudo systemctl start moorings-worker`, then `journalctl -u moorings-worker -f`. `Ctrl+C` ends it.
6. `enable` and `start` are two different things.
7. `SELECT * FROM jobs WHERE status = 'failed';`
8. One `UPDATE` with three columns, and with `WHERE id = ...`.
9. Change the setting, restart `moorings`. The worker can go on.
10. The same booking as before. Compare the trace.
11. `curl -i https://moorings.harbourline.lab/report`
12. Stop the worker, book, and look into the table.
13. `curl https://moorings.harbourline.lab/metrics`
14. Start the worker, and look into the table once more.

## Further reading
- [PostgreSQL: SELECT ... SKIP LOCKED](https://www.postgresql.org/docs/16/sql-select.html#SQL-FOR-UPDATE-SHARE)
- [RabbitMQ: Work queues](https://www.rabbitmq.com/tutorials/tutorial-two-python)
- [Enterprise Integration Patterns: Dead Letter Channel](https://www.enterpriseintegrationpatterns.com/patterns/messaging/DeadLetterChannel.html)
