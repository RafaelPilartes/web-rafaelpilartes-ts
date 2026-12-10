"""Build restore SQL for the new Supabase project from the pg_dumpall backup.

Outputs (in out_dir):
  01_schema.sql  public functions/tables/constraints/indexes/modtime triggers/RLS/policies/grants + storage policies
  02_data.sql    auth.users, auth.identities, public.* rows, storage.buckets (old project ref rewritten)
  03_post.sql    on_auth_user_created trigger (created after data so public.users is not duplicated)
"""
import re, sys, glob, json

root, out_dir, old_ref, new_ref = sys.argv[1:5]
NEW_AUTH_USER_COLS = set(json.loads(sys.argv[5]))       # non-generated columns in new auth.users
NEW_IDENTITY_COLS = set(json.loads(sys.argv[6]))
NEW_BUCKET_COLS = set(json.loads(sys.argv[7]))

dump = open(glob.glob(f"{root}/db_cluster-*.backup")[0], encoding="utf-8").read().replace("\r\n", "\n")
# Only the "postgres" database section (after \connect postgres)
dump = dump[dump.index("\\connect postgres"):]

# ---------- DDL items by pg_dump header ----------
HEADER = re.compile(r"^-- Name: (.*?); Type: (.*?); Schema: (.*?); Owner: .*$", re.M)
items = []
heads = list(HEADER.finditer(dump))
for i, h in enumerate(heads):
    end = heads[i + 1].start() if i + 1 < len(heads) else len(dump)
    body = dump[h.end():end]
    body = re.sub(r"^--.*$", "", body, flags=re.M).strip()
    items.append((h.group(1), h.group(2), h.group(3), body))

schema_parts, post_parts = [], []
for name, typ, sch, body in items:
    if typ == "TABLE DATA" or typ == "SEQUENCE SET":
        continue
    if sch == "public" and typ in {"FUNCTION", "TABLE", "CONSTRAINT", "FK CONSTRAINT", "INDEX", "TRIGGER",
                                   "POLICY", "ROW SECURITY", "ACL", "VIEW", "SEQUENCE", "TYPE", "DEFAULT"}:
        schema_parts.append(f"-- {typ}: {name}\n{body}")
    elif sch == "storage" and typ == "POLICY":
        schema_parts.append(f"-- {typ}: {name}\n{body}")
    elif sch == "auth" and typ == "TRIGGER" and "public." in body:
        post_parts.append(f"-- {typ}: {name}\n{body}")

# FK constraints must come after all tables/PKs; pg_dump order already guarantees it.
open(f"{out_dir}/01_schema.sql", "w").write("\n\n".join(schema_parts) + "\n")
open(f"{out_dir}/03_post.sql", "w").write("\n\n".join(post_parts) + "\n")

# ---------- Data ----------
COPY = re.compile(r"^COPY (\w+)\.(\w+) \((.*?)\) FROM stdin;\n(.*?)^\\\.$", re.S | re.M)
ESC = {"b": "\b", "f": "\f", "n": "\n", "r": "\r", "t": "\t", "v": "\v", "\\": "\\"}


def decode(field):
    if field == "\\N":
        return None
    return re.sub(r"\\(.)", lambda m: ESC.get(m.group(1), m.group(1)), field)


def lit(v):
    if v is None:
        return "NULL"
    v = v.replace(old_ref, new_ref)
    return "'" + v.replace("'", "''") + "'"


blocks = {(m.group(1), m.group(2)): (m.group(3).split(", "), [l for l in m.group(4).split("\n") if l])
          for m in COPY.finditer(dump)}

order = [("auth", "users", NEW_AUTH_USER_COLS), ("auth", "identities", NEW_IDENTITY_COLS),
         ("public", "users", None), ("public", "admin_profiles", None),
         ("public", "technologies", None), ("public", "projects", None), ("public", "project_sections", None),
         ("public", "project_technologies", None), ("public", "services", None), ("public", "qualities", None),
         ("public", "customers", None), ("public", "testimonials", None), ("public", "work_experiences", None),
         ("public", "certificates", None), ("public", "blog_categories", None), ("public", "blog_posts", None),
         ("storage", "buckets", NEW_BUCKET_COLS)]

covered = {(s, t) for s, t, _ in order}
missing = [k for k in blocks if k[0] == "public" and k not in covered]
assert not missing, f"public tables not in load order: {missing}"

stmts, counts = [], {}
for sch, tbl, allowed in order:
    cols, lines = blocks[(sch, tbl)]
    keep = [i for i, c in enumerate(cols) if allowed is None or c in allowed]
    dropped = [c for i, c in enumerate(cols) if i not in keep]
    if dropped:
        print(f"  {sch}.{tbl}: skipping columns not insertable in new project: {dropped}")
    counts[f"{sch}.{tbl}"] = len(lines)
    for line in lines:
        vals = [decode(f) for f in line.split("\t")]
        assert len(vals) == len(cols), (sch, tbl, len(vals), len(cols))
        stmts.append(f"INSERT INTO {sch}.{tbl} ({', '.join(cols[i] for i in keep)}) VALUES "
                     f"({', '.join(lit(vals[i]) for i in keep)});")

open(f"{out_dir}/02_data.sql", "w").write("\n".join(stmts) + "\n")
json.dump(counts, open(f"{out_dir}/expected_counts.json", "w"), indent=1)
print("rows:", counts)
print("old ref occurrences left in data:", sum(s.count(old_ref) for s in stmts))
for f in ("01_schema.sql", "02_data.sql", "03_post.sql"):
    import os
    print(f, os.path.getsize(f"{out_dir}/{f}"), "bytes")
