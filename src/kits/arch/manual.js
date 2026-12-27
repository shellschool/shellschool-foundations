export default String.raw`
#Network
barrel|copy files to and from the object storage|barrel command [parameters]|ls~list your buckets;ls barrel://BUCKET/PREFIX~list the objects whose key begins like this;cp SOURCE TARGET~copy a file. One of the two begins with barrel://;rm barrel://BUCKET/KEY~delete an object;presign barrel://BUCKET/KEY --expires-in SECONDS~make a link that works for this time;policy get BUCKET~who may read without a key?;policy set BUCKET private~nobody. Other values: public-read (everybody who knows the key), public-list (everybody, and they see the list)|barrel cp report.txt barrel://papers/2026/report.txt~Store a file;barrel presign barrel://papers/2026/report.txt --expires-in 600~A link for ten minutes
`;
