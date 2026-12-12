# Firestore Security Specification (`security_spec.md`)

## 1. Security Model & Limitations Notice

This Virtual Laboratory implements a **password-free student registration flow** (Full Name, Email ID, Occupation) as explicitly requested for low-friction academic onboarding.

- **Important Security Limitation**: Because users register and resume sessions by email without password verification or OAuth sign-in, `request.auth` is `null` during registration/lookup. Accordingly, email-based returning-user lookup is an **identity convenience**, not cryptographic authentication.
- **Production Recommendation**: For production academic deployments handling sensitive student PII or graded records, enable **Firebase Authentication** (e.g., Google Sign-In or institution SSO) and require `request.auth != null && request.auth.token.email_verified == true` with `userId == request.auth.uid`.

## 2. Data Invariants

1. Every user document in `/users/{userId}` must contain strictly the 5 schema fields: `userId`, `fullName`, `email`, `occupation`, and `createdAt`.
2. `userId` inside the document payload must match the Firestore `{userId}` path parameter and satisfy `^[a-zA-Z0-9_-]+$` (1–128 chars).
3. `fullName` (2–100 chars), `email` (5–160 chars, valid lowercase email regex), and `occupation` (2–80 chars) are strictly bounded strings.
4. `createdAt` must strictly equal `request.time` (server timestamp).
5. Existing user records are **immutable** from the client (`update` and `delete` are denied) so profiles cannot be overwritten or deleted by another user.
6. Unbounded collection listing (`getDocs(collection(db, 'users'))`) is blocked by enforcing `request.query.limit <= 1` on `list`.

## 3. Dirty Dozen Adversarial Payloads (Expected: `PERMISSION_DENIED`)

1. **Missing required field**: `{ fullName: "Alice", email: "alice@example.com" }` (missing `occupation`, `userId`, `createdAt`).
2. **Ghost / Shadow field injection**: `{ userId: "abc", fullName: "Alice", email: "alice@example.com", occupation: "Student", createdAt: serverTimestamp(), isAdmin: true }`.
3. **Oversized fullName (>100 chars)**: 500-character string in `fullName` (Denial-of-Wallet guard).
4. **Malformed email**: `{ ..., email: "not-an-email" }`.
5. **Client-forged timestamp**: `createdAt: new Date("2020-01-01")` instead of `request.time`.
6. **Mismatched userId**: Path `/users/doc123` with payload `{ userId: "differentId", ... }`.
7. **ID poisoning**: Path `/users/` with 200-char or special-character document ID.
8. **Type confusion**: `{ ..., occupation: 12345 }`.
9. **Unauthorized profile overwrite (`update`)**: Attempting `updateDoc(doc(db, 'users', id), { occupation: 'Faculty' })`.
10. **Unauthorized profile deletion (`delete`)**: Attempting `deleteDoc(doc(db, 'users', id))`.
11. **Bulk collection scraping (`list` without limit)**: `getDocs(collection(db, 'users'))`.
12. **Access to undeclared collection**: Writing to `/admins/hacker` or `/grades/doc1`.
