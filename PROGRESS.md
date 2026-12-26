# Module 07, progress
Labs planned: 01-virtual-machines, 02-snapshots, 03-vm-networks, 04-inside-a-container, 05-running-containers, 06-images, 07-dockerfile, 08-volumes, 09-container-networks, 10-compose, 11-container-security, 12-cloud-basics, 13-cloud-servers, 14-storage-and-access, 15-cloud-mistakes, 16-case-file.
Kits: containers (docker 28.3.2, Container Map, hullscan, lsns, nsenter, unshare), vmm ("Slipway VM Manager", invented), cloud ("Skerry Cloud", invented, command `skerry`).
## Done
- containers kit complete (Kubernetes left out on purpose, it is not in the brief)
## Decisions
- docs/ is rebuilt by scripts/build.mjs, never commit it: commit with explicit paths (labs src tests PROGRESS.md)
- hullscan uses real advisories, checked on the Debian tracker and the Snyk page of alpine:3.12.8. It says that it is a sample database
