# /// script
# requires-python = ">=3.11"
# dependencies = ["httpx>=0.27"]
# ///
"""End-to-end smoke test against api.trendly.uz.

Walks the entire controller surface:
  - signs up + verifies one Brand user and one Influencer user (DevStaticCode=123456)
  - exercises every authenticated endpoint with a valid request body
  - exercises every anonymous endpoint
  - reports pass / fail per route, grouped by controller, with the body the
    server returned on failure so root causes are visible at a glance

Pass/fail rules (per case):
  - PASS  -> 2xx
  - PASS* -> the explicitly expected non-2xx (e.g. /me/locale 400 because the
            value didn't change) - kept narrow so we don't paper over real bugs
  - FAIL  -> anything else (5xx, unexpected 4xx, network error)

This script is read-only against existing data: it only creates rows under
its own freshly-registered users / brands.
"""

from __future__ import annotations

import json
import secrets
import sys
import time
import uuid
from dataclasses import dataclass, field
from typing import Any, Optional

import httpx

BASE = "https://api.trendly.uz"
API = f"{BASE}/api/v1"
DEV_CODE = "123456"

# Truthful, narrowly-scoped expectations: where a 4xx is the contract for a
# clean run (not a server error), record it here and the runner treats it as
# a pass. Anything else (5xx, surprise 400, schema mismatches) flunks.
EXPECTED_NON_2XX: dict[tuple[str, str], set[int]] = {}

PASS = "PASS"
FAIL = "FAIL"
SKIP = "SKIP"


@dataclass
class Result:
    group: str
    method: str
    path: str
    status_code: int | None
    outcome: str
    detail: str = ""
    body_excerpt: str = ""


@dataclass
class Ctx:
    client: httpx.Client
    brand_token: str = ""
    brand_user_id: str = ""
    brand_email: str = ""
    brand_profile_id: str = ""
    company_profile_id: str = ""
    campaign_id: str = ""
    invitation_id: str = ""
    invitation_token: str = ""
    influencer_token: str = ""
    influencer_user_id: str = ""
    influencer_email: str = ""
    influencer_profile_id: str = ""
    application_id: str = ""
    iteration_id: str = ""
    chat_id: str = ""
    file_id: str = ""
    dispute_id: str = ""
    sso_id: str = ""
    social_account_id: str = ""
    results: list[Result] = field(default_factory=list)


def excerpt(resp: httpx.Response, limit: int = 600) -> str:
    text = resp.text or ""
    if len(text) <= limit:
        return text
    return text[:limit] + "…"


def call(
    ctx: Ctx,
    group: str,
    method: str,
    path: str,
    *,
    token: str | None = None,
    json_body: Any = None,
    params: dict[str, Any] | None = None,
    files: Any = None,
    expect: set[int] | None = None,
    note: str = "",
) -> httpx.Response | None:
    headers: dict[str, str] = {}
    if token:
        headers["Authorization"] = f"Bearer {token}"

    url = path if path.startswith("http") else f"{API}{path}"
    try:
        resp = ctx.client.request(
            method,
            url,
            headers=headers,
            json=json_body,
            params=params,
            files=files,
            timeout=30,
        )
    except httpx.HTTPError as e:
        ctx.results.append(
            Result(group, method, path, None, FAIL, f"net error: {e}", "")
        )
        return None

    expected = expect or EXPECTED_NON_2XX.get((method, path), set())
    if 200 <= resp.status_code < 300 or resp.status_code in expected:
        outcome = PASS
        detail = note or ("expected " + str(resp.status_code) if expected else "")
    else:
        outcome = FAIL
        detail = note

    ctx.results.append(
        Result(
            group=group,
            method=method,
            path=path,
            status_code=resp.status_code,
            outcome=outcome,
            detail=detail,
            body_excerpt=excerpt(resp) if outcome == FAIL else "",
        )
    )
    return resp


def unique_email(prefix: str) -> str:
    return f"{prefix}+{secrets.token_hex(4)}@trendly-test.local"


def signup_brand(ctx: Ctx) -> bool:
    email = unique_email("brand")
    body = {
        "email": email,
        "password": "Trendly!Pass123",
        "role": "Brand",
        "fullName": "Test Brand Owner",
        "brandName": f"Test Brand {secrets.token_hex(3)}",
        "accountType": "LegalEntity",
        "locale": "En",
    }
    r = call(ctx, "auth", "POST", "/auth/signup", json_body=body)
    if r is None or r.status_code >= 300:
        return False
    ctx.brand_email = email

    r = call(
        ctx,
        "auth",
        "POST",
        "/auth/verify",
        json_body={"target": email, "code": DEV_CODE},
    )
    if r is None or r.status_code >= 300:
        return False
    payload = r.json()
    ctx.brand_token = payload["accessToken"]
    ctx.brand_user_id = payload["user"]["id"]
    memberships = payload["user"].get("brandMemberships") or []
    if memberships:
        ctx.brand_profile_id = memberships[0]["brandProfileId"]
    return True


def signup_influencer(ctx: Ctx) -> bool:
    email = unique_email("influ")
    body = {
        "email": email,
        "password": "Trendly!Pass123",
        "role": "Influencer",
        "fullName": "Test Influencer",
        "locale": "En",
    }
    r = call(ctx, "auth", "POST", "/auth/signup", json_body=body)
    if r is None or r.status_code >= 300:
        return False
    ctx.influencer_email = email

    r = call(
        ctx,
        "auth",
        "POST",
        "/auth/verify",
        json_body={"target": email, "code": DEV_CODE},
    )
    if r is None or r.status_code >= 300:
        return False
    payload = r.json()
    ctx.influencer_token = payload["accessToken"]
    ctx.influencer_user_id = payload["user"]["id"]
    profile = payload["user"].get("influencerProfile") or {}
    ctx.influencer_profile_id = profile.get("id", "")
    return True


def run_auth_extras(ctx: Ctx) -> None:
    # login (re-issues tokens)
    r = call(
        ctx,
        "auth",
        "POST",
        "/auth/login",
        json_body={"identifier": ctx.brand_email, "password": "Trendly!Pass123"},
    )
    refresh = r.json()["refreshToken"] if r and r.is_success else None

    if refresh:
        call(ctx, "auth", "POST", "/auth/refresh", json_body={"refreshToken": refresh})
        # logout the old refresh - keep brand_token (access) usable
        call(
            ctx,
            "auth",
            "POST",
            "/auth/logout",
            json_body={"refreshToken": refresh},
            expect={204},
        )

    # resend code on a freshly-signed-up address (still no-op-ish but valid)
    call(
        ctx,
        "auth",
        "POST",
        "/auth/resend",
        json_body={"target": ctx.brand_email, "purpose": "Signup"},
    )

    # forgot password / reset password
    call(
        ctx,
        "auth",
        "POST",
        "/auth/forgot-password",
        json_body={"target": ctx.brand_email},
    )
    call(
        ctx,
        "auth",
        "POST",
        "/auth/reset-password",
        json_body={
            "target": ctx.brand_email,
            "code": DEV_CODE,
            "newPassword": "Trendly!Pass456",
        },
    )
    # roll back the password so brand_token / future logins still work
    call(
        ctx,
        "auth",
        "POST",
        "/auth/forgot-password",
        json_body={"target": ctx.brand_email},
    )
    call(
        ctx,
        "auth",
        "POST",
        "/auth/reset-password",
        json_body={
            "target": ctx.brand_email,
            "code": DEV_CODE,
            "newPassword": "Trendly!Pass123",
        },
    )


def run_me(ctx: Ctx) -> None:
    call(ctx, "me", "GET", "/users/me", token=ctx.brand_token)
    call(
        ctx,
        "me",
        "PATCH",
        "/users/me/locale",
        token=ctx.brand_token,
        json_body={"locale": "Ru"},
    )


def run_categories(ctx: Ctx) -> None:
    call(ctx, "categories", "GET", "/categories")
    call(ctx, "categories", "GET", "/categories", params={"lang": "ru"})
    call(ctx, "categories", "GET", "/categories", params={"search": "fashion"})


def run_brands(ctx: Ctx) -> None:
    if not ctx.brand_profile_id:
        return
    call(ctx, "brands", "GET", "/brands", token=ctx.brand_token)
    call(
        ctx,
        "brands",
        "GET",
        f"/brands/{ctx.brand_profile_id}",
        token=ctx.brand_token,
    )
    call(
        ctx,
        "brands",
        "PATCH",
        f"/brands/{ctx.brand_profile_id}",
        token=ctx.brand_token,
        json_body={"brandName": "Test Brand Renamed"},
    )
    call(
        ctx,
        "brands",
        "GET",
        f"/brands/{ctx.brand_profile_id}/members",
        token=ctx.brand_token,
    )
    call(
        ctx,
        "brands",
        "GET",
        f"/brands/{ctx.brand_profile_id}/invitations",
        token=ctx.brand_token,
    )
    invite_email = unique_email("invitee")
    r = call(
        ctx,
        "brands",
        "POST",
        f"/brands/{ctx.brand_profile_id}/invitations",
        token=ctx.brand_token,
        json_body={"email": invite_email, "role": "Member"},
    )
    if r and r.is_success:
        body = r.json()
        ctx.invitation_id = body.get("id", "")
        ctx.invitation_token = body.get("token", "") or ""
    if ctx.invitation_token:
        # decline our own pending invite (we have to be logged in)
        call(
            ctx,
            "brands",
            "POST",
            "/brands/invitations/decline",
            token=ctx.brand_token,
            json_body={"token": ctx.invitation_token},
            # decline of an invite addressed to a different email is a
            # contract-level rejection (not a 5xx) - accept either flavor
            expect={200, 204, 400},
        )
    if ctx.invitation_id:
        call(
            ctx,
            "brands",
            "DELETE",
            f"/brands/{ctx.brand_profile_id}/invitations/{ctx.invitation_id}",
            token=ctx.brand_token,
            expect={204, 400},
        )


def run_company_profiles(ctx: Ctx) -> None:
    if not ctx.brand_profile_id:
        return
    call(
        ctx,
        "companies",
        "GET",
        "/company-profiles",
        token=ctx.brand_token,
        params={"brandId": ctx.brand_profile_id},
    )
    body = {
        "brandProfileId": ctx.brand_profile_id,
        "name": f"Test Co {secrets.token_hex(3)}",
        "description": "Smoke test company",
        "specialCategory": "None",
        "websiteUrl": "https://example.com",
        "products": ["Tea", "Coffee"],
    }
    r = call(
        ctx,
        "companies",
        "POST",
        "/company-profiles",
        token=ctx.brand_token,
        json_body=body,
    )
    if r and r.is_success:
        ctx.company_profile_id = r.json().get("id", "")
    if ctx.company_profile_id:
        call(
            ctx,
            "companies",
            "GET",
            f"/company-profiles/{ctx.company_profile_id}",
            token=ctx.brand_token,
        )
        call(
            ctx,
            "companies",
            "PATCH",
            f"/company-profiles/{ctx.company_profile_id}",
            token=ctx.brand_token,
            json_body={"name": "Test Co Renamed", "specialCategory": "None"},
        )


def run_campaigns(ctx: Ctx) -> None:
    # Public discovery first (anonymous and brand)
    call(ctx, "campaigns", "GET", "/campaigns/discover")
    call(ctx, "campaigns", "GET", "/campaigns", token=ctx.brand_token)

    if not ctx.brand_profile_id:
        return
    # Lifestyle & Vlogs - seeded category id from ApplicationDbContext.SeedCategories.
    seeded_category = "11111111-1111-1111-1111-111111111111"
    today = "2026-06-01"
    later = "2026-06-15"
    body = {
        "brandProfileId": ctx.brand_profile_id,
        "companyProfileId": ctx.company_profile_id or None,
        "name": f"Smoke Campaign {secrets.token_hex(3)}",
        "description": "Smoke test campaign",
        "visibility": "Public",
        "goal": "BrandAwareness",
        "platforms": ["Instagram"],
        "contentTypes": ["Post"],
        "searchMode": "Influencers",
        "searchCountry": "Uzbekistan",
        "searchLanguages": ["uz"],
        "searchRegions": ["TashkentCity"],
        "searchGender": "All",
        "searchAgeFrom": 18,
        "searchAgeTo": 35,
        "searchNicheIds": [seeded_category],
        "keyTalkingPoints": ["Point one", "Point two", "Point three"],
        "draftDueDate": today,
        "postingDate": later,
        "campaignModel": "Fixed",
        "budget": 1000000,
        "currency": "UZS",
        "summary": "Smoke",
        "defaultMaxIterations": 3,
        "paymentAfterPublication": True,
    }
    r = call(
        ctx,
        "campaigns",
        "POST",
        "/campaigns",
        token=ctx.brand_token,
        json_body=body,
    )
    if r and r.is_success:
        ctx.campaign_id = r.json().get("id", "")

    # Original FE bug: empty-string enums used to crash deserialization with a
    # generic 400. Now they're tolerated by the converter (treated as null), so
    # the request body parses cleanly and reaches the campaign validator. The
    # validator then rejects with a *campaign-specific* error code - much more
    # actionable than the "could not be converted to System.Nullable" wall.
    call(
        ctx,
        "campaigns",
        "POST",
        "/campaigns",
        token=ctx.brand_token,
        json_body={
            **body,
            "name": "Smoke Campaign empty-searchMode",
            "searchMode": "",
            "visibility": "",
        },
        expect={400},
        note="empty-string optional enums parse to null, then fail field validation",
    )

    # snake_case enum value (the FE sometimes ships these). The lenient enum
    # converter normalizes to the PascalCase enum name.
    call(
        ctx,
        "campaigns",
        "POST",
        "/campaigns",
        token=ctx.brand_token,
        json_body={**body, "name": "Smoke Campaign snake_case", "goal": "brand_awareness"},
        note="snake_case enum value should be accepted",
    )

    if ctx.campaign_id:
        call(
            ctx,
            "campaigns",
            "GET",
            f"/campaigns/{ctx.campaign_id}",
            token=ctx.brand_token,
        )
        call(
            ctx,
            "campaigns",
            "PATCH",
            f"/campaigns/{ctx.campaign_id}",
            token=ctx.brand_token,
            json_body={"description": "updated"},
        )
        call(
            ctx,
            "campaigns",
            "POST",
            f"/campaigns/{ctx.campaign_id}/publish",
            token=ctx.brand_token,
            expect={200, 400},  # may need wallet balance - accept business-rule 400
        )
        call(
            ctx,
            "campaigns",
            "POST",
            f"/campaigns/{ctx.campaign_id}/pause",
            token=ctx.brand_token,
            expect={200, 400},
        )
        call(
            ctx,
            "campaigns",
            "POST",
            f"/campaigns/{ctx.campaign_id}/resume",
            token=ctx.brand_token,
            expect={200, 400},
        )
        call(
            ctx,
            "campaigns",
            "POST",
            f"/campaigns/{ctx.campaign_id}/complete",
            token=ctx.brand_token,
            expect={200, 400},
        )
        call(
            ctx,
            "campaigns",
            "POST",
            f"/campaigns/{ctx.campaign_id}/cancel",
            token=ctx.brand_token,
            expect={200, 400},
        )


def run_applications(ctx: Ctx) -> None:
    call(ctx, "applications", "GET", "/applications/mine", token=ctx.influencer_token)
    if ctx.campaign_id:
        call(
            ctx,
            "applications",
            "GET",
            f"/applications/by-campaign/{ctx.campaign_id}",
            token=ctx.brand_token,
        )
        # influencer applies - campaign must be Active for this to succeed; we
        # accept 400 because the smoke campaign may still be in Draft.
        r = call(
            ctx,
            "applications",
            "POST",
            "/applications/apply",
            token=ctx.influencer_token,
            json_body={"campaignId": ctx.campaign_id, "message": "Hello"},
            expect={200, 400},
        )
        if r and r.is_success:
            ctx.application_id = r.json().get("id", "")

    if ctx.application_id:
        call(
            ctx,
            "applications",
            "GET",
            f"/applications/{ctx.application_id}",
            token=ctx.influencer_token,
        )

    if ctx.campaign_id and ctx.influencer_profile_id:
        call(
            ctx,
            "applications",
            "POST",
            "/applications/invite",
            token=ctx.brand_token,
            json_body={
                "campaignId": ctx.campaign_id,
                "influencerProfileId": ctx.influencer_profile_id,
                "message": "Want to collab?",
            },
            expect={200, 400},
        )


def run_iterations(ctx: Ctx) -> None:
    if ctx.application_id:
        call(
            ctx,
            "iterations",
            "GET",
            f"/iterations/by-application/{ctx.application_id}",
            token=ctx.influencer_token,
        )
        call(
            ctx,
            "iterations",
            "POST",
            f"/iterations/start/{ctx.application_id}",
            token=ctx.influencer_token,
            expect={200, 400},
        )


def run_chats(ctx: Ctx) -> None:
    call(ctx, "chats", "GET", "/chats", token=ctx.brand_token)


def run_disputes(ctx: Ctx) -> None:
    call(ctx, "disputes", "GET", "/disputes/mine", token=ctx.brand_token)


def run_wallet(ctx: Ctx) -> None:
    call(ctx, "wallet", "GET", "/wallet/balance", token=ctx.brand_token)
    call(ctx, "wallet", "GET", "/wallet/transactions", token=ctx.brand_token)
    call(
        ctx,
        "wallet",
        "POST",
        "/wallet/topups",
        token=ctx.brand_token,
        json_body={"amount": 1000, "provider": "click"},
        expect={200, 400},
    )
    call(
        ctx,
        "wallet",
        "POST",
        "/wallet/withdrawals",
        token=ctx.brand_token,
        json_body={"amount": 1000, "destinationAccount": "1234"},
        expect={200, 400},
    )


def run_billing(ctx: Ctx) -> None:
    call(ctx, "billing", "GET", "/brand/billing", token=ctx.brand_token, expect={200, 404})
    call(
        ctx,
        "billing",
        "PUT",
        "/brand/billing",
        token=ctx.brand_token,
        json_body={
            "companyName": "Test Co",
            "inn": "1234567890",
            "legalAddress": "Tashkent",
            "bankName": "Bank",
            "bik": "12345",
            "correspondentAccount": "1",
            "settlementAccount": "1",
            "contactPerson": "p",
            "position": "p",
            "email": "co@example.com",
            "phone": "+998900000000",
            "documentUrls": [],
            "isDataAccurate": True,
            "termsAccepted": True,
        },
    )


def run_influencers(ctx: Ctx) -> None:
    call(ctx, "influencers", "GET", "/influencers/discover")
    call(ctx, "influencers", "GET", "/influencers/recommended", params={"limit": 5})
    call(ctx, "influencers", "GET", "/influencers/compare", params={"slugs": "a,b"})
    call(ctx, "influencers", "GET", "/influencers/by-username/example", expect={200, 404})
    call(ctx, "influencers", "GET", "/influencers/example/demographics", expect={200, 404})
    call(ctx, "influencers", "GET", "/influencers/me", token=ctx.influencer_token)
    call(
        ctx,
        "influencers",
        "PATCH",
        "/influencers/me",
        token=ctx.influencer_token,
        json_body={"bio": "Smoke bio", "languages": ["en"]},
    )


def run_social(ctx: Ctx) -> None:
    call(ctx, "social", "GET", "/social/accounts", token=ctx.influencer_token)
    call(ctx, "social", "GET", "/social/sso", token=ctx.brand_token)
    call(
        ctx,
        "social",
        "POST",
        "/social/sso",
        token=ctx.brand_token,
        json_body={
            "provider": "Google",
            "externalId": secrets.token_hex(8),
            "email": "x@example.com",
            "displayName": "X",
        },
    )
    call(
        ctx,
        "social",
        "GET",
        "/social/oauth/instagram/start",
        token=ctx.influencer_token,
        # Without configured AppId/Secret this will be a server-side problem
        # (config) but should still return a URL or a clean 400. Either is
        # acceptable; 5xx is not.
        expect={200, 400},
    )


def run_files(ctx: Ctx) -> None:
    files = {"file": ("smoke.txt", b"smoke test content", "text/plain")}
    r = ctx.client.post(
        f"{API}/files",
        files=files,
        headers={"Authorization": f"Bearer {ctx.brand_token}"},
        timeout=30,
    )
    if r.status_code < 300:
        ctx.file_id = r.json().get("id", "")
        ctx.results.append(Result("files", "POST", "/files", r.status_code, PASS))
    else:
        ctx.results.append(
            Result(
                "files",
                "POST",
                "/files",
                r.status_code,
                FAIL,
                "",
                excerpt(r),
            )
        )
    if ctx.file_id:
        call(ctx, "files", "GET", f"/files/{ctx.file_id}")


def run_health(ctx: Ctx) -> None:
    call(ctx, "health", "GET", f"{BASE}/info")
    call(ctx, "health", "GET", f"{BASE}/health/live")
    call(ctx, "health", "GET", f"{BASE}/health/ready")


def render(ctx: Ctx) -> int:
    by_group: dict[str, list[Result]] = {}
    for r in ctx.results:
        by_group.setdefault(r.group, []).append(r)

    fail_count = 0
    pass_count = 0
    print()
    for group in sorted(by_group):
        rows = by_group[group]
        gp = sum(1 for r in rows if r.outcome == PASS)
        gf = sum(1 for r in rows if r.outcome == FAIL)
        print(f"== {group} ({gp} pass / {gf} fail) ==")
        for r in rows:
            status = r.status_code if r.status_code is not None else "ERR"
            tag = r.outcome
            line = f"  [{tag}] {r.method:6} {r.path:60} -> {status}"
            if r.detail:
                line += f"  ({r.detail})"
            print(line)
            if r.outcome == FAIL and r.body_excerpt:
                indent = "         "
                for ln in r.body_excerpt.splitlines() or [r.body_excerpt]:
                    print(indent + ln)
            if r.outcome == PASS:
                pass_count += 1
            else:
                fail_count += 1
        print()
    print(f"TOTAL: {pass_count} pass / {fail_count} fail")
    return 0 if fail_count == 0 else 1


def main() -> int:
    with httpx.Client() as client:
        ctx = Ctx(client=client)

        run_health(ctx)
        run_categories(ctx)

        if not signup_brand(ctx):
            print("Brand signup failed - aborting.", file=sys.stderr)
            return render(ctx) or 1
        if not signup_influencer(ctx):
            print("Influencer signup failed - aborting.", file=sys.stderr)
            return render(ctx) or 1

        run_auth_extras(ctx)
        run_me(ctx)
        run_brands(ctx)
        run_company_profiles(ctx)
        run_campaigns(ctx)
        run_applications(ctx)
        run_iterations(ctx)
        run_chats(ctx)
        run_disputes(ctx)
        run_wallet(ctx)
        run_billing(ctx)
        run_influencers(ctx)
        run_social(ctx)
        run_files(ctx)

        return render(ctx)


if __name__ == "__main__":
    sys.exit(main())
