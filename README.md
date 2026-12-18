# CreatorSealed — Private Creator Payouts on BNB Chain

**BNB Privacy Hackathon · Hinkal track**

Creators earn in public: every tip and payout on BNB Chain exposes who paid, how much,
and when — income data competitors, stalkers, and tax-scammers can scrape forever.
CreatorSealed seals creator income with the Hinkal privacy flow, while keeping proof
available for the one person who legitimately needs it: the accountant.

## How it works

1. The creator publishes a **Hinkal private address** (derived from their wallet
   signature — no new seed phrase).
2. Fans tip into the creator's **shielded balance**. On-chain, only commitments,
   nullifiers, and Merkle roots are visible — sender, recipient link, and amount
   stay hidden (Poseidon commitments, Groth16 proofs, stealth addresses).
3. The creator hands their accountant a **scoped, read-only viewing code**
   (Hinkal viewing/nullifying-key model): it reveals total income and tip count for
   a period, verifies every commitment, and **cannot spend** — moving funds always
   needs the creator's own keys.

```mermaid
flowchart LR
  Fan -->|tip, sealed| Shielded[Creator shielded balance<br/>BNB Chain via Hinkal]
  Shielded -->|commitments only| Public[Public view<br/>count + hashes]
  Creator -->|one-time viewing code| Accountant
  Accountant -->|total + verified, read-only| Shielded
```

## Who sees what

| | Public | Fan | Creator | Accountant (viewing code) |
|---|---|---|---|---|
| Tip amount | Hidden | Own only | Own balance | Total only |
| Sender | Hidden | — | Hidden | Hidden |
| Commitments | Visible | Own | Visible | Visible + verified |
| Can spend | No | No | Yes (own keys) | **No — read-only** |

## Run the demo

```bash
node app/server.mjs   # http://localhost:3000
node test-app.mjs     # 10/10 checks
```

Checks: health, private address, sealed tip commitment, public tip count,
public hides amounts, wrong viewing code rejected (403), viewing code is
read-only, viewing reveals correct total, commitments verified, code is one-time.

## Honest demo boundary

This demo models the Hinkal flow locally with salted SHA-256 commitments and
one-time viewing codes. **No real funds and no mainnet transfer are used.**
The production path is the `@hinkal/common` SDK on BNB Chain (chain 56):
shield into a private balance, private→private transfer through a relayer,
and a scoped viewing/nullifying key for the accountant. A real private
transfer requires mainnet funds plus relayer fees, which is why it is not
run in this demo. `contracts/CreatorSealedAnchor.sol` sketches the on-chain
anchor for published commitments.
