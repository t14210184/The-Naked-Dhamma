#!/usr/bin/env python3
# Offline stand-in for `gh` used only by drill.sh. Reads fixtures from $DRILL_FX, logs every call to $DRILL_FX/gh.log.
# Never touches the network. GH_FAIL=1 simulates an API outage (non-zero exit, no output).
import os, re, sys
fx = os.environ["DRILL_FX"]; a = sys.argv[1:]
open(fx + "/gh.log", "a").write(" ".join(a) + "\n")
if os.environ.get("GH_FAIL") == "1": sys.stderr.write("HTTP 502 (drill outage)\n"); sys.exit(1)
def out(name):
    p = os.path.join(fx, name)
    if not os.path.exists(p): sys.exit(1)
    sys.stdout.write(open(p).read()); sys.exit(0)
method = a[a.index("-X") + 1] if "-X" in a else "GET"
path = next(x for x in a[1:] if not x.startswith("-") and x not in (method,) and "/" in x)
if method in ("PATCH", "POST") or ("-f" in a and re.search(r"/issues$", path)) or "-F" in a:
    if re.search(r"/issues$", path):
        c = os.path.join(fx, "next-issue"); n = int(open(c).read()) if os.path.exists(c) else 900
        open(c, "w").write(str(n + 1)); print(n)
    sys.exit(0)
if "/actions/runs/" in path and "/jobs" in path: out("jobs.json")
if "/actions/runs?" in path: out("runs.json")
m = re.search(r"/actions/jobs/(\d+)$", path)
if m: out("job-%s.tsv" % m.group(1))
if re.search(r"/issues\?state=open", path): out("open-issues")
if re.search(r"/issues\?state=all", path):
    if "--jq" in a and a[a.index("--jq") + 1] == "length":
        sys.stdout.write("0\n"); sys.exit(0)
    sys.stdout.write(""); sys.exit(0)
m = re.search(r"/issues/(\d+)/comments$", path)
if m: out("comments-%s" % m.group(1))
m = re.search(r"/issues/(\d+)$", path)
if m: out("issue-%s" % m.group(1))
m = re.search(r"/pulls/(\d+)$", path)
if m: out("pull-%s" % m.group(1))
sys.exit(1)
