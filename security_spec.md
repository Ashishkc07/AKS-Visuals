# Security Specification — AKS Visuals Reviews

## 1. Data Invariants
1. Every document in `/reviews/{reviewId}` must have a safe alphanumeric ID (`1..128` chars, `^[a-zA-Z0-9_\-]+$`).
2. Reviews contain **no PII** (no `email`, `phone`, or `address`).
3. Anyone may read (`get`/`list`) documents where `status == 'published'`.
4. Only Google-authenticated users with `request.auth.token.email_verified == true` may create a review.
5. On `create`, `authorUid` must strictly equal `request.auth.uid`, `status` must strictly equal `'published'`, and `createdAt` must strictly equal `request.time`.
6. Reviews must contain the exact allowed keys (`authorUid`, `name`, `serviceType`, `location`, `rating`, `comment`, `status`, `createdAt`) — no extra shadow fields.
7. `name` is `2..60` chars, `location` is `0..50` chars, `comment` is `10..600` chars, `rating` is an integer `1..5`, and `serviceType` belongs to the strict allowlist.
8. Reviews are immutable (`allow update: if false`).
9. Only the original author (`existing().authorUid == request.auth.uid`) or verified studio admin (`ashishkc04@gmail.com` with `email_verified == true`) may delete a review.
10. All unmatched paths deny read and write by default.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. Unauthenticated `create` to `/reviews/rev1`.
2. Authenticated `create` with `email_verified: false`.
3. Identity spoofing: `create` with `authorUid: "someone-else-uid"` instead of `request.auth.uid`.
4. Shadow field injection: `create` adding `"isAdmin": true` or `"verified": true`.
5. Oversized `reviewId` (> 128 chars) or illegal characters (`rev/../../bad`).
6. Invalid `rating`: `rating: 6`, `rating: 0`, or `rating: "5"`.
7. Invalid `serviceType`: `serviceType: "Hacking"` (outside allowlist).
8. Oversized `comment` (> 600 chars) or too-short `comment` (`"hi"`).
9. Spoofed timestamp: `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
10. Invalid `status`: `status: "featured"` or `status: "hidden"`.
11. Unauthorized `update`: attempting to edit another user's or own review (`update` is globally disabled).
12. Unauthorized `delete` / spoofed admin: non-owner with unverified `ashishkc04@gmail.com` email attempting to delete a review.
