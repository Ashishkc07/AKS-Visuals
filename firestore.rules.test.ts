/**
 * Security rules test suite specification for /reviews/{reviewId}.
 * Run against the Firestore emulator with @firebase/rules-unit-testing installed.
 */
export const dirtyDozenCases = [
  { name: 'Unauthenticated create denied', op: 'create', auth: null },
  { name: 'Unverified email create denied', op: 'create', auth: { uid: 'u1', email_verified: false } },
  { name: 'Spoofed authorUid denied', op: 'create', payload: { authorUid: 'other' } },
  { name: 'Shadow field injection denied', op: 'create', payload: { isAdmin: true } },
  { name: 'Oversized reviewId denied', op: 'create', docId: 'a'.repeat(129) },
  { name: 'Invalid rating (6) denied', op: 'create', payload: { rating: 6 } },
  { name: 'Invalid serviceType denied', op: 'create', payload: { serviceType: 'Unknown' } },
  { name: 'Oversized comment (>600) denied', op: 'create', payload: { comment: 'x'.repeat(601) } },
  { name: 'Client-spoofed createdAt denied', op: 'create', payload: { createdAt: '2020-01-01T00:00:00Z' } },
  { name: 'Non-published status denied', op: 'create', payload: { status: 'featured' } },
  { name: 'Update denied (immutable reviews)', op: 'update', payload: { rating: 1 } },
  { name: 'Spoofed unverified admin delete denied', op: 'delete', auth: { uid: 'attacker', email: 'ashishkc04@gmail.com', email_verified: false } },
];
