# Farmer-Owned Equipment Listing & Rental Marketplace

Documentation for the two-sided **Equipment Rental Marketplace** inside **பசுமைத் தொழில் (Pasumai Thozhil)**.

## 1. Architecture & Firestore Collections

Zero changes were made to `server.ts` or existing API contracts. The marketplace runs on Firebase Authentication and Firestore with strict least-privilege rules in `firestore.rules`:

| Collection | Access | Purpose |
| --- | --- | --- |
| `equipmentListings/{listingId}` | Signed-in read (active only, or owner/admin); owner create/update/delete | Machinery details, 12 categories, hourly/daily/weekly rates, delivery charge, general pickup area (NO exact home address). |
| `equipmentListings/{listingId}/photos/{photoId}` | Signed-in read; owner create/delete | Up to 4 client-compressed JPEG photos (`<= 75 KB` each) kept out of main listing doc for fast queries. |
| `equipmentBlocks/{blockId}` | Signed-in read; owner create/update/delete | Zero-PII confirmed booking date blocks used for availability calendars and overlap checks. |
| `equipmentBookings/{bookingId}` | Participant-private (`renterId`, `ownerId`, or admin) | Two-sided booking requests with strict state-transition rules (`pending -> accepted/rejected`, `accepted -> active/completed/cancelled`). |
| `equipmentBookings/{bookingId}/messages/{messageId}` | Participant-private | Private in-app messaging thread between owner and renter. |
| `equipmentReviews/{reviewId}` | Signed-in read; verified renter create (`rev_{bookingId}`) | Strictly 1 verified review per completed rental booking. |

## 2. Privacy & Trust Guarantees

- **No exact private addresses** are stored or displayed publicly — only town/village/district/state general pickup area and service radius.
- **No online payment processing**: prices, delivery fees, and refundable deposits are transparently calculated as estimates only (`Rental amount = Rate × Duration`).
- **Truthful verification**: `ownerVerified` is enforced by Firestore rules to reflect `email_verified == true` only (displayed honestly as **Email Verified**).
- **Verified reviews only**: Firestore rules reject any review not linked 1-to-1 to a real `completed` booking by the actual renter.

## 3. Production Notes / Server-Side Upgrades

- **Photo Storage**: Compressed photos are currently stored in a Firestore subcollection because Firebase Storage is not provisioned on this starter project. For high-volume production, migrate uploads to Firebase Storage, S3, or Cloudflare R2.
- **Transactional Conflict Locking**: Client flows check live confirmed `equipmentBlocks` both when requesting and before accepting, and commit booking acceptance + block creation in a Firestore `writeBatch`. To eliminate simultaneous two-click race conditions across different users, add a server-side Cloud Function / Admin SDK transaction.
- **Cross-User Push Notifications**: Owners see live pending request banners and badges inside the marketplace/dashboard. Delivering push/email alerts or writing into another user's private `notifications` collection requires a server-side trigger or Cloud Function.
