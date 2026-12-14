#!/usr/bin/env python3
"""
Zero-dependency Python 3 quickstart ($0.00 keyless demo mode).
Runs a 3-channel Amazon US + Walmart US + Google Shopping US quote -> scan -> receipt check.

Run: python3 examples/python-map-check.py
"""
import json
import time
import urllib.request

API = "https://brandguardkit.knovalabs.com"
SESSION = f"py-example-{int(time.time())}"
INPUT = {
    "brand_id": "demo_kitchen_studio",
    "asin": "B0758JHZM3",
    "map_floor_cents": 34995,
    "currency": "USD",
    "market": "US",
    "advertised_price_basis": "item_price_only",
    "channels": ["amazon_us", "walmart_us", "google_shopping_us"],
    "freshness_max_age_sec": 0,
    "required_tokens": ["E310"],
    "forbidden_tokens": ["30 oz"],
    "allowlist": {
        "amazon_seller_ids": ["ATVPDKIKX0DER"],
        "walmart_seller_ids": ["walmart_com"],
        "authorized_domains": ["kitchenstudio-example.com"],
        "allowlist_complete": True,
        "effective_at_utc": "2026-12-01T00:00:00Z",
    },
    "promo_windows": [],
    "demo_fixture_wave": 1,
}


def post_json(path: str, payload: dict, extra_headers: dict | None = None) -> dict:
    headers = {
        "Content-Type": "application/json",
        "User-Agent": "brandguardkit-python-example/1.3",
        "X-BG-Demo-Session": SESSION,
        **(extra_headers or {}),
    }
    req = urllib.request.Request(
        f"{API}{path}",
        data=json.dumps(payload).encode("utf-8"),
        headers=headers,
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main() -> None:
    quote = post_json("/v1/quote", {"demo": True, "op": "scan", "input": INPUT})
    print(f"1. Quote OK -> quote_id={quote['quote_id']} credits={quote['credits_required']}")

    scan = post_json(
        "/v1/scans",
        {
            "demo": True,
            "quote_id": quote["quote_id"],
            "max_credits": quote["credits_required"],
            "format": "json",
            "view": "summary",
            "max_items": 25,
            "input": INPUT,
        },
        {"Idempotency-Key": f"{SESSION}-w1"},
    )
    counts = scan.get("counts", {})
    print(
        f"2. Scan OK  -> snapshot_id={scan['snapshot_id']} "
        f"confirmed={counts.get('flagged_comparable', 0)} "
        f"needs_review={counts.get('needs_review', 0)} "
        f"excluded={counts.get('excluded', 0)}"
    )
    for item in scan.get("flagged_comparable", []):
        price_cents = item.get("advertised_price_cents", item.get("price_cents", 0))
        seller = item.get("seller_display_name") or item.get("seller_name_raw") or item.get("seller_id") or "Unknown Seller"
        chan = item.get("channel") or item.get("marketplace") or item.get("channel_id") or "marketplace"
        print(f"   - BREAK: {seller} ({chan}) ${price_cents / 100:.2f}")


if __name__ == "__main__":
    main()
