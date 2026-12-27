# Module 07, progress
Labs planned: 01-virtual-machines, 02-snapshots, 03-vm-networks, 04-inside-a-container, 05-running-containers, 06-images, 07-dockerfile, 08-volumes, 09-container-networks, 10-compose, 11-container-security, 12-cloud-basics, 13-cloud-servers, 14-storage-and-access, 15-cloud-mistakes, 16-case-file.
Kits: containers (docker 29.9.3, compose 5.7.1, compared with the real program in this workspace: start dockerd with its own --data-root and socket, busybox-static as base image, Container Map, hullscan, lsns, nsenter, unshare), vmm ("Slipway VM Manager", invented), cloud ("Skerry Cloud", invented, command `skerry`).
## Done
- cloud kit complete: policy.js (JSON policies), engine.js (state, call() is the only door: rights, audit log, action), ops.js (all operations), cli.js + query.js (command, JMESPath), console.js (window), index.js (options and conditions, read its top)
- docs/ must exist when playing: build first, clean only before the commit
- containers kit complete (Kubernetes left out on purpose, it is not in the brief)
## State
- all 16 labs written, each played at desktop size; node test: 210 tasks, fuzz about 18400 inputs (tests/mods/07-fuzz.mjs)
- quiz: the right option is the longest in 19% of 81 questions
- last step: whole module at four sizes, pictures. Play from a copy of the folder if a run is using docs/
## Decisions
- docs/ is rebuilt by scripts/build.mjs, never commit it: commit with explicit paths (labs src tests PROGRESS.md)
- hullscan uses real advisories, checked on the Debian tracker and the Snyk page of alpine:3.12.8. It says that it is a sample database
## New rule of the owner (26 December): "Like the original"
Real tools must match in commands, output, errors, layout, menus, shortcuts. Invented ones are built like the common ones.
- docker/compose: headers with counts and times, prompts of sh and bash as in the real images, hello-world text (MIT)
- Slipway: like the well-known desktop managers. Menu bar, toolbar New/Add/Settings/Discard/Start, Details/Snapshots/Logs, settings dialog with pages (General, System, Storage, Network, Shared Folders...), VM in an own window, right-click menu, snapshot tree with Current State. Command `slipway` with the grammar of VBoxManage (list vms, showvminfo, createvm, modifyvm, startvm, controlvm, snapshot, clonevm, unregistervm)
- Skerry Cloud: services menu, region selector, resource lists, JSON policy editor; command `skerry SERVICE OPERATION --option` with JSON output, --query, --output, --profile, like the big providers
