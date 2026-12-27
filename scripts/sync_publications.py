#!/usr/bin/env python3
"""
One-command publication sync script for Dr. Vinh Thinh Le.
Fetches new works from OpenAlex (linked to ORCID 0000-0001-5951-096X) and merges
them cleanly into data/publications.json without overwriting manual edits.

Usage:
    python scripts/sync_publications.py
    python scripts/sync_publications.py --bibtex exported_from_scholar.bib
"""
import argparse
import datetime
import json
import re
import ssl
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBS_FILE = ROOT / "data" / "publications.json"
OPENALEX_IDS = ["A5080434649", "A5135671190"]


def norm_title(title: str) -> str:
    return re.sub(r"[^a-z0-9]+", "", (title or "").lower())


def is_owner(name: str) -> bool:
    s = (name or "").lower()
    return "thinh" in s and ("le" in s or "lê" in s)


def slugify(title: str, year: int) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", (title or "pub").lower()).strip("-")[:32]
    return f"{slug or 'pub'}-{year}"


def fetch_openalex():
    ctx = ssl.create_default_context()
    headers = {"User-Agent": "AcademicSiteSync/1.0 (mailto:thinhlv@hcmute.edu.vn)"}
    items = []
    for aid in OPENALEX_IDS:
        url = f"https://api.openalex.org/works?filter=author.id:{aid}&per-page=100&sort=publication_year:desc"
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, context=ctx, timeout=20) as r:
            res = json.loads(r.read().decode("utf-8"))
        for w in res.get("results", []):
            title = (w.get("title") or "").strip()
            if not title:
                continue
            year = w.get("publication_year") or datetime.date.today().year
            authors = [a["author"]["display_name"] for a in w.get("authorships", [])]
            is_main = bool(authors and is_owner(authors[0]))
            is_corr = any(
                is_owner(a["author"]["display_name"]) and a.get("is_corresponding")
                for a in w.get("authorships", [])
            )
            role = "sole" if (len(authors) == 1 and is_main) else (
                "first_and_corresponding" if (is_main and is_corr) else (
                    "first" if is_main else "coauthor"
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
    parser = argparse.ArgumentParser(description="Sync publications into data/publications.json")
    parser.add_argument("--bibtex", type=Path, help="Optional .bib file exported from Google Scholar")
    args = parser.parse_args()

    store = json.loads(PUBS_FILE.read_text(encoding="utf-8"))
    existing = store.get("publications", [])
    by_doi = {p["doi"].lower(): p for p in existing if p.get("doi")}
    by_title = {norm_title(p["title"]): p for p in existing}

    incoming = parse_bibtex_file(args.bibtex) if args.bibtex else fetch_openalex()
    added = 0
    for item in incoming:
        doi_key = (item.get("doi") or "").lower()
        t_key = norm_title(item["title"])
        if (doi_key and doi_key in by_doi) or t_key in by_title:
            continue
        existing.append(item)
        if doi_key:
            by_doi[doi_key] = item
        by_title[t_key] = item
        added += 1

    existing.sort(key=lambda p: (-int(p.get("year", 0)), -int(bool(p.get("isMainAuthor")))))
    store["publications"] = existing
    store["lastSynced"] = datetime.date.today().isoformat()
    PUBS_FILE.write_text(json.dumps(store, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Sync complete: +{added} new works (total: {len(existing)}).")


if __name__ == "__main__":
    main()
