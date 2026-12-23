# Smart Seed Buying & Selling Marketplace — Architecture & Security Notes

## 1. Firestore Collections
- `seedListings/{listingId}` — Farmer/seller seed catalog (`isActive == true` readable by signed-in users; drafts/paused visible only to owner/admin). Private phone numbers and exact home addresses are intentionally excluded.
  - `photos/{photoId}` — Up to 4 compressed JPEG seed photos (`<= 75 KB` each; thumbnail `<= 35 KB` on the parent doc).
- `seedOrders/{orderId}` — Participant-private (`buyerId`, `sellerId`, `isAdmin()`) order requests supporting all 9 statuses: `pending`, `accepted`, `rejected`, `processing`, `ready_for_pickup`, `shipped`, `delivered`, `completed`, `cancelled`.
  - `messages/{messageId}` — Participant-private in-app chat thread inside each order.
- `savedSeeds/{saveId}` — Private wishlist (`{uid}_{listingId}`).
- `seedReports/{reportId}` — Misleading, expired, or questionable-certification reports submitted by verified farmers and moderated by admins.
- `seedPriceLogs/{logId}` — Real historical marketplace listing price points recorded whenever a seller creates or reprices a listing.

## 2. Integrity, Inventory & Trust Guarantees
- **No self-verification**: `firestore.rules` forces `sellerVerified == false` and `certificationVerified == false` on listing creation and forbids non-admins from flipping either flag. Seller claims are always displayed clearly as unverified until an admin toggles verification inside **Admin → Seed Verification Queue**.
- **Rule-enforced order math & stock checks**: On order creation, `firestore.rules` reads the authoritative `seedListings` doc to verify `unitPriceINR`, `unit`, `minOrderQty <= quantity <= availableQty`, delivery/pickup availability and `deliveryChargeINR`, `seedSubtotalINR`, and `totalEstimateINR`. Pricing fields are immutable after creation.
- **Atomic stock updates**: Accepting a `pending` order runs inside a Firestore `runTransaction`, re-checking live `availableQty`, decrementing stock, and marking `stockDeducted: true`. Cancelling an already-deducted order atomically restores `availableQty` inside `runTransaction`.
- **Honest payments**: No online payment gateway is configured; orders use a clearly labelled purchase-request / payment-arrangement workflow (`paymentStatus: 'arrangement_pending'`). Never claims payment completion unless confirmed by an approved payment provider.
- **No fabricated prices or trends**: **Seed Price Intelligence** computes avg/min/max and location comparisons solely from live `seedListings`, and only renders the historical line chart when real `seedPriceLogs` span 2+ dates.

## 3. AI Seed Recommendation (`/api/recommend-seeds`)
- Server-side Express endpoint powered by Gemini Interactions API (`createInteractionWithFallback`, Zod validation, `store: false`).
- Accepts location, soil type, optional soil test notes, season, water availability, and crop preference.
- Returns 4 structured variety suggestions matched against live marketplace listings, clearly labelled as educational AI suggestions (never guaranteed germination, yield, or crop success).

## 4. Production Scaling Notes
- **Object storage**: Starter project has Firestore + Google Auth only (no Firebase Storage bucket). Seed photos are compressed client-side via Canvas into subcollection docs. For large-scale production, migrate photos to Firebase Storage, S3, or Cloudflare R2 with signed URLs.
- **Server-side order orchestration & push notifications**: On starter tier without Cloud Functions/Admin SDK IAM, cross-user push notifications cannot write into another user's private `notifications` inbox. Instead, pending requests, cancellation requests, and expiry alerts appear live inside the Seed Marketplace dashboard, with one-click saving to the user's own `notifications` inbox. Move order confirmation, email/SMS/push alerts, and payment-provider webhooks into Cloud Functions for full production automation.
