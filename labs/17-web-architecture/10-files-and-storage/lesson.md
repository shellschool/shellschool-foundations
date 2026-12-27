# Files and object storage

## What you'll learn
- Why files of customers do not belong on the disk of an application server
- What an object storage is, and how it differs from a folder
- How to give out one file for a short time, without giving away a key
- How buckets become public by mistake, and how to check yours

## Three kinds of files
| Kind | Example | Where |
|---|---|---|
| Files of the site | style sheet, logo | web server, CDN |
| Files of the program | code, settings | the server, installed with the program |
| **Files of customers** | papers, photos, invoices | not on the application server |

Why not? Think of two copies of Moorings on two computers. Nora sends her paper, and the load balancer gives the request to the first one. The file lies on the disk of the first computer. The next click goes to the second one, and there is no file. You know this illness from the sessions: the copies are not **stateless**.

A common folder in the network (NFS, SMB) is one cure. For large amounts, most applications use an object storage.

## Object storage
An **object storage** is a service that keeps files and gives them out over HTTP. The well-known one is Amazon S3. Its way of speaking became a standard, and many other products use it (MinIO, Ceph, and the clouds of others). In this lab it is called **Barrel**. It is invented, but works in the same way.

| Word | Meaning |
|---|---|
| **Bucket** | a container with a name |
| **Object** | a file with its data about type and size |
| **Key** | the complete name of an object, for example `2026/11/list.pdf` |

There are no real folders. The slash is only a part of the key. An object is written and read as a whole: you cannot change some bytes in the middle. In return, the storage keeps several copies on different disks, and it grows without end.

```
barrel ls                                        all buckets
barrel ls barrel://papers                        the objects in a bucket
barrel cp list.txt barrel://papers/list.txt      store
barrel cp barrel://papers/list.txt .             fetch
barrel rm barrel://papers/list.txt               delete
```

The command reads its access key from `~/.barrel/config`. The application has a key of its own, which may only use the bucket `papers`.

Under the surface it is HTTP: `PUT` stores, `GET` fetches, `DELETE` deletes, and the errors come as XML. Real services sign each request with the key, so that the key itself never travels. In Barrel this part is simpler.

The database keeps only the facts: who owns the file, its name, its size, and its key in the storage. The file itself does not belong into the database.

## Who may read it?
There are three ways to get an object:

1. **With a key.** For programs of your own.
2. **Without anything**, if the bucket is public. Right for logos, wrong for almost everything else.
3. **With a presigned link.** Right for one file and one person.

The policy of a bucket in Barrel:

| Policy | Without a key you can... |
|---|---|
| `private` | do nothing |
| `public-read` | read an object if you know its name |
| `public-list` | see the list of all names, and read everything |

`barrel policy get BUCKET` shows it, and `barrel policy set BUCKET private` closes the door.

A random name is no protection for a public object. Names end up in logs, in mails and in the history of browsers.

## A link with an end
The captain has no account, and he needs one file for ten minutes. A **presigned link** does exactly this:

```
$ barrel presign barrel://papers/0001-packing-list.txt --expires-in 600
https://barrel.harbourline.lab/papers/0001-packing-list.txt?X-Barrel-KeyId=web01-admin
  &X-Barrel-Date=20261118T091406Z&X-Barrel-Expires=600&X-Barrel-Signature=5864ba24...
```

The **signature** is calculated from the path, the time and your secret key. The storage calculates it again. If somebody changes the name or the time, the signature no longer fits. The secret itself is not in the link.

Two things to remember. Whoever has the link can use it, so it works like a key with an end. And there is no way to call back a single link. You can only wait, delete the object, or switch off the key that signed it. So make the time short.

The other way round it works as well: many sites let the browser upload a large file directly into the storage, with a signed link. The application never touches the data.

## How buckets become public
In many reports about lost data, nobody broke anything. A bucket was open. It begins harmlessly: somebody needs to send a file quickly, switches the bucket to public, and forgets it. Scanners try names such as `company-backup` or `company-exports` all day long.

What helps:

- All buckets are private. Exceptions are in a list, with a reason.
- Public files get a bucket of their own, with nothing else in it.
- Delete what is no longer needed. What does not exist cannot leak.
- Look from outside, without a key. That is the only honest test. The large clouds also have a switch that forbids public buckets for the whole account. Leave it on.

## Files from strangers
An upload is a present from somebody whom you do not know. So:

- Limit the size (`client_max_body_size` in nginx).
- Choose the name yourself. A name such as `../../etc/passwd` must not do any harm.
- Check the type, and send the file back with `Content-Disposition: attachment` and `X-Content-Type-Options: nosniff`, so that the browser does not run it.
- Never store it in a place where the web server would execute it.

## Walkthrough
1. Sign in with `curl -c jar.txt`, then a loop with `-w '%{http_code}\n' -o /dev/null`.
2. `ls /srv/moorings/files-1 /srv/moorings/files-2`
3. `barrel ls`
4. `sudo` would not find your key. First copy the files to your home folder with `sudo cp` and `sudo chown`, then `barrel cp`.
5. `UPDATE documents SET place = replace(place, 'disk:', 'barrel:');`
6. The setting `FILES`, then restart both.
7. Upload with `-F file=@name`. The answer names the number. Then fetch `/documents/3` several times.
8. `curl` the address of the object.
9. `barrel presign`. Put the link into single quotes.
10. Change the name inside of the link.
11. `--expires-in 1`, then `sleep 2`.
12. The address of a bucket ends with a slash.
13. `barrel policy set`, then `curl` again.

## Further reading
- [Amazon S3: Blocking public access](https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html)
- [Amazon S3: Sharing objects with presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/ShareObjectPreSignedURL.html)
- [OWASP: File upload cheat sheet](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)
