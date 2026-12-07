---
title: "Docker Healthchecks Were Eating My Server"
pubDatetime: 2026-12-06T00:00:00Z
type: til
tags:
  - docker
  - self-hosting
  - linux
  - performance
description: On a small self-hosted server, fast container healthchecks were burning more CPU than some of the apps. Here's what I found and the tuning I applied.
---

My self-hosted server (4 vCPU, 8 GB RAM, about 15 containers under Coolify) felt sluggish. The load average sat near 4, which is a full machine on 4 cores. Disk I/O and CPU steal were both near zero, but `vmstat` showed something odd: **20–45% of CPU time was going to the kernel**, not the apps.

## The culprit: healthchecks

Docker's own background processes, `dockerd` and `containerd`, had used about 27 hours of CPU in a week, which is a lot for programs that just manage containers. Something was keeping them busy. Listing each container's healthcheck interval showed what:

```bash
for c in $(docker ps -q); do
  docker inspect -f '{{.Name}} {{.Config.Healthcheck.Interval}}' "$c"
done
```

Most containers checked every **4–10 seconds**, which works out to roughly 100 checks a minute. Each check is a `docker exec`: runc sets up a new process inside the container's namespaces, runs it and cleans up. Some checks were `node -e "fetch(...)"`, which boots a whole Node runtime every 10 seconds just to call `/health`.

## The fix

Check less often once the container is running, but keep startup fast:

```yaml
healthcheck:
  test: ["CMD-SHELL", "pg_isready -U app"]
  interval: 30s        # was 5s
  retries: 3
  start_period: 100s   # failures here don't count…
  start_interval: 2s   # …and it polls fast while booting (Docker 25+)
```

`start_interval` is the important part. Without it, a longer interval also slows every `depends_on: service_healthy` chain during a deploy. With it, deploys stay as fast as before.

## Host tuning while I was there

```bash
# /etc/sysctl.d/99-perf.conf
net.core.default_qdisc = fq
net.ipv4.tcp_congestion_control = bbr
net.ipv4.tcp_slow_start_after_idle = 0
vm.vfs_cache_pressure = 50
```

I also disabled services a cloud VM doesn't need: `ModemManager`, `multipathd`, `udisks2` and `fwupd`.

## Result

In a quick sample after the change, idle CPU went from single digits to about 55–60%. Nothing about the apps themselves changed.

**TIL:** a healthcheck is a process spawn, not a free ping. On a small box, `interval: 5s` × 15 containers adds up fast.
