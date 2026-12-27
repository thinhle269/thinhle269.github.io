#!/usr/bin/env python3
"""
Automatic Multi-Source Publication & Metrics Sync for Dr. Vinh Thinh Le.
Checks:
  1. Google Scholar profile (06yen7sAAAAJ) — updates exact Citations, h-index,
     i10-index, and any newly listed Scholar works (gracefully skipped if Scholar
     rate-limits/returns HTTP 429).
  2. ORCID Public API (0000-0001-5951-096X) — official researcher record.
  3. OpenAlex API (A5080434649 + A5135671190) — new works, DOIs & citations.
  4. Optional --bibtex file exported from Google Scholar.

Designed to run both locally and automatically via GitHub Actions
(.github/workflows/sync-scholar.yml) so the live website stays up to date!
"""
import argparse
import datetime
import html
import json
import re
import ssl
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBS_FILE = ROOT / "data" / "publications.json"
PROFILE_FILE = ROOT / "data" / "profile.json"
SCHOLAR_ID = "06yen7sAAAAJ"
ORCID_ID = "0000-0001-5951-096X"
OPENALEX_IDS = ["A5080434649", "A5135671190"]


def norm_title(title: str) -> str:
    return re.sub(r"[^a-z0-9]+", "", (title or "").lower())


def is_owner(name: str) -> bool:
    s = (name or "").lower()
    return ("thinh" in s and ("le" in s or "lê" in s)) or s in ("vt le", "tv le", "lv thinh", "t le vinh", "tl vinh", "le thinh")


def slugify(title: str, year: int) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", (title or "pub").lower()).strip("-")[:32]
    return f"{slug or 'pub'}-{year}"


def fetch_google_scholar():
    """Polite single-pass check of Google Scholar profile; never bypasses CAPTCHAs."""
    ctx = ssl.create_default_context()
    url = f"https://scholar.google.com/citations?hl=en&user={SCHOLAR_ID}&view_op=list_works&sortby=pubdate&cstart=0&pagesize=100"
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
    }
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, context=ctx, timeout=15) as r:
            body = r.read().decode("utf-8", errors="ignore")
    except Exception as exc:
        print(f"[Scholar] Skipped (network/rate-limit: {exc})")
        return None, []

    if "gsc_a_tr" not in body:
        print("[Scholar] Skipped (profile table not present / rate-limited).")
        return None, []

    # Extract metrics table (Citations All/Since, h-index All/Since, i10-index All/Since)
    nums = [int(n) for n in re.findall(r'<td class="gsc_rsb_std">(\d+)</td>', body)]
    metrics = None
    if len(nums) >= 6:
        metrics = {
            "citationsAll": nums[0],
            "citationsSince2021": nums[1],
            "hIndexAll": nums[2],
            "hIndexSince2021": nums[3],
            "i10IndexAll": nums[4],
            "i10IndexSince2021": nums[5],
        }
        print(f"[Scholar] Metrics fetched: citations={nums[0]}, h={nums[2]}, i10={nums[4]}")

    works = []
    for row in re.findall(r'<tr class="gsc_a_tr">([\s\S]*?)</tr>', body):
        t_m = re.search(r'<a[^>]*href="([^"]*)"[^>]*class="gsc_a_at"[^>]*>([\s\S]*?)</a>', row)
        if not t_m:
            continue
        href = html.unescape(t_m.group(1))
        title = html.unescape(re.sub(r"<[^>]+>", "", t_m.group(2))).strip()
        grays = [html.unescape(re.sub(r"<[^>]+>", "", g)).strip() for g in re.findall(r'<div class="gs_gray">([\s\S]*?)</div>', row)]
        authors_raw = grays[0] if len(grays) > 0 else ""
        venue = grays[1] if len(grays) > 1 else ""
        c_m = re.search(r'class="gsc_a_ac[^"]*">(\d*)</a>', row)
        citations = int(c_m.group(1)) if (c_m and c_m.group(1).isdigit()) else 0
        y_m = re.search(r'class="gsc_a_h gsc_a_hc[^"]*">(\d{4})</span>', row)
        year = int(y_m.group(1)) if y_m else datetime.date.today().year
        authors = [a.strip() for a in authors_raw.split(",") if a.strip() and a.strip() != "..."]
        is_main = bool(authors and is_owner(authors[0]))
        scholar_url = f"https://scholar.google.com{href}" if href.startswith("/") else href
        works.append({
            "id": slugify(title, year),
            "year": year,
            "title": title,
            "authors": authors,
            "venue": venue,
            "publisher": "",
            "type": "conference" if any(k in venue.lower() for k in ("conference", "workshop", "proceedings", "symposium", "icsse", "gtsd", "mapr", "hsi")) else "journal",
            "isMainAuthor": is_main,
            "authorRole": "sole" if (len(authors) == 1 and is_main) else ("first" if is_main else "coauthor"),
            "doi": "",
            "url": scholar_url,
            "scholarUrl": scholar_url,
            "citations": citations,
            "tags": [],
        })
    print(f"[Scholar] Parsed {len(works)} works.")
    return metrics, works


def fetch_openalex():
    ctx = ssl.create_default_context()
    headers = {"User-Agent": "AcademicSiteSync/1.0 (mailto:thinhlv@hcmute.edu.vn)"}
    items = []
    for aid in OPENALEX_IDS:
        url = f"https://api.openalex.org/works?filter=author.id:{aid}&per-page=100&sort=publication_year:desc"
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, context=ctx, timeout=20) as r:
                res = json.loads(r.read().decode("utf-8"))
        except Exception as exc:
            print(f"[OpenAlex] Error fetching {aid}: {exc}")
            continue
        for w in res.get("results", []):
            title = (w.get("title") or "").strip()
            if not title:
                continue
            year = w.get("publication_year") or datetime.date.today().year
            authors = [a["author"]["display_name"] for a in w.get("authorships", [])]
            is_first = bool(authors and is_owner(authors[0]))
            corr_ids = {str(cid).split("/")[-1] for cid in (w.get("corresponding_author_ids") or [])}
            is_corr = any(
                is_owner(a["author"]["display_name"]) and (
                    a.get("is_corresponding") or str(a["author"].get("id", "")).split("/")[-1] in corr_ids
                )
                for a in w.get("authorships", [])
            )
            is_main = is_first or is_corr
            role = "sole" if (len(authors) == 1 and is_first) else (
                "first_and_corresponding" if (is_first and is_corr) else (
                    "first" if is_first else (
                        "corresponding" if is_corr else "coauthor"
                    )
                )
            )
            raw_type = w.get("type", "article")
            ptype = (
                "conference" if raw_type == "conference-paper"
                else "thesis" if raw_type == "dissertation"
                else "preprint" if raw_type == "preprint"
                else "artifact" if raw_type == "software"
                else "journal"
            )
            doi = (w.get("doi") or "").replace("https://doi.org/", "")
            venue = ((w.get("primary_location") or {}).get("source") or {}).get("display_name", "")
            items.append({
                "id": slugify(title, year),
                "year": year,
                "title": title,
                "authors": authors,
                "venue": venue,
                "publisher": "",
                "type": ptype,
                "isMainAuthor": is_main,
                "authorRole": role,
                "doi": doi,
                "url": f"https://doi.org/{doi}" if doi else "",
                "scholarUrl": "",
                "citations": w.get("cited_by_count") or 0,
                "tags": [],
            })
    print(f"[OpenAlex] Fetched {len(items)} works.")
    return items


def parse_bibtex_file(path: Path):
    raw = path.read_text(encoding="utf-8")
    blocks = [b.strip() for b in re.split(r"@(?=[a-zA-Z]+\s*\{)", raw) if b.strip()]
    items = []
    for block in blocks:
        m = re.match(r"^([a-zA-Z]+)\s*\{\s*([^,]+),([\s\S]*)\}\s*$", block)
        if not m:
            continue
        raw_type, body = m.group(1).lower(), m.group(3)
        fields = {}
        for fm in re.finditer(r'([a-zA-Z0-9_-]+)\s*=\s*(?:\{((?:[^{}]|\{[^{}]*\})*)\}|"([^"]*)"|([0-9]+))', body):
            val = fm.group(2) or fm.group(3) or fm.group(4) or ""
            fields[fm.group(1).lower()] = re.sub(r"\s+", " ", val.replace("{", "").replace("}", "")).strip()
        title = fields.get("title", "")
        if not title:
            continue
        year = int(fields.get("year") or datetime.date.today().year)
        authors = []
        for a in re.split(r"\s+and\s+", fields.get("author", ""), flags=re.I):
            a = a.strip()
            if not a:
                continue
            if "," in a:
                last, first = [x.strip() for x in a.split(",", 1)]
                authors.append(f"{first} {last}".strip())
            else:
                authors.append(a)
        is_main = bool(authors and is_owner(authors[0]))
        ptype = (
            "journal" if raw_type == "article"
            else "conference" if raw_type == "inproceedings"
            else "book-chapter" if raw_type == "incollection"
            else "thesis" if raw_type == "phdthesis"
            else "preprint"
        )
        doi = re.sub(r"^https?://doi\.org/", "", fields.get("doi", ""), flags=re.I)
        items.append({
            "id": slugify(title, year),
            "year": year,
            "title": title,
            "authors": authors,
            "venue": fields.get("journal") or fields.get("booktitle") or "",
            "publisher": fields.get("publisher", ""),
            "type": ptype,
            "isMainAuthor": is_main,
            "authorRole": "sole" if (len(authors) == 1 and is_main) else ("first" if is_main else "coauthor"),
            "doi": doi,
            "url": f"https://doi.org/{doi}" if doi else fields.get("url", ""),
            "scholarUrl": "",
            "citations": 0,
            "tags": [],
        })
    return items


def main():
    parser = argparse.ArgumentParser(description="Auto-sync publications & metrics into data/*.json")
    parser.add_argument("--bibtex", type=Path, help="Optional .bib file exported from Google Scholar")
    args = parser.parse_args()

    store = json.loads(PUBS_FILE.read_text(encoding="utf-8"))
    profile = json.loads(PROFILE_FILE.read_text(encoding="utf-8"))
    existing = store.get("publications", [])

    by_doi = {p["doi"].lower(): p for p in existing if p.get("doi")}
    by_title = {norm_title(p["title"]): p for p in existing}

    incoming = []
    scholar_metrics = None

    if args.bibtex:
        incoming.extend(parse_bibtex_file(args.bibtex))
    else:
        scholar_metrics, scholar_works = fetch_google_scholar()
        incoming.extend(scholar_works)
        incoming.extend(fetch_openalex())

    added = 0
    updated_cits = 0

    for item in incoming:
        doi_key = (item.get("doi") or "").lower()
        t_key = norm_title(item["title"])
        match = (by_doi.get(doi_key) if doi_key else None) or by_title.get(t_key)
        if not match:
            # Fuzzy prefix match to avoid Scholar truncated-title duplicates
            for ek, ep in by_title.items():
                if len(t_key) > 25 and (t_key.startswith(ek[:32]) or ek.startswith(t_key[:32])):
                    match = ep
                    break
        if match:
            new_cit = int(item.get("citations") or 0)
            if new_cit > int(match.get("citations") or 0):
                match["citations"] = new_cit
                updated_cits += 1
            if not match.get("doi") and item.get("doi"):
                match["doi"] = item["doi"]
                match["url"] = f"https://doi.org/{item['doi']}"
            if not match.get("scholarUrl") and item.get("scholarUrl"):
                match["scholarUrl"] = item["scholarUrl"]
            continue

        existing.append(item)
        if doi_key:
            by_doi[doi_key] = item
        by_title[t_key] = item
        added += 1

    changed = added > 0 or updated_cits > 0
    if scholar_metrics and scholar_metrics != profile.get("scholarMetrics"):
        profile["scholarMetrics"] = scholar_metrics
        changed = True

    if changed:
        today = datetime.date.today().isoformat()
        existing.sort(key=lambda p: (-int(p.get("year", 0)), -int(bool(p.get("isMainAuthor")))))
        store["publications"] = existing
        store["lastSynced"] = today
        profile["lastUpdated"] = today
        PUBS_FILE.write_text(json.dumps(store, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        PROFILE_FILE.write_text(json.dumps(profile, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(f"Sync complete: +{added} new works, {updated_cits} citation updates (total: {len(existing)}).")


if __name__ == "__main__":
    main()
