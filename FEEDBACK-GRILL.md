# Feedback grill — open decisions

Answer inline (write your pick under each **→ Your answer:** line). My recommendation is marked **(rec)**. Questions are ordered so earlier answers unblock later ones.

---

## Status recap

**Done:** gear spacing (#3), fuel direction (#4), logo colors (#6/#7), SpaceX size (#8), rocket 45° tilt (#12), skill info icons (#14).
**Open:** turbine orientation (#1), scroll sync (#2), drone transition choppiness (#9/#10), drone tilt precision (#13), hero handoff (#15/#16).
**Blocked:** 3rd project (#11 — your GitHub push).

---

## A. Turbine / turbopump orientation (#1)

Your sketch draws the turbopump as a **vertical** device: inducer swirl on top, tall ribbed body, fuel lines fanning out the bottom. The live one is a flat, face-on disc with a small volute beak — that's the mismatch.

**A1. What orientation is correct?**
- (a) **Rebuild vertical to match the sketch (rec)** — inlet/inducer at top, ribbed volute body, discharge feeds the fuel lines downward.
- (b) Keep the face-on disc, just rotate it so the volute throat clearly points into the fuel lines.
- (c) Lay it on its side (horizontal axis), impeller seen edge-on like a wheel.

→ Your answer:

**A2. (if A1=a) Should the fuel lines then leave from the *bottom* of the turbopump and split up to the top piston + down to the bottom piston, like the sketch?** (rec: yes)

→ Your answer:

**A3. Does the impeller/turbine still spin, and should its spin follow scroll (see section B) or run on its own steady loop?** (rec: spins, follows scroll like the gears)

→ Your answer:

---

## B. "Animation isn't synced with scroll speed" (#2)

The mechanism is already tied to scroll **position** (gears roll as you scroll, freeze when you stop). So I need to know what actually feels wrong:

**B1. Which is it?**
- (a) **Feels steppy / jumpy — add momentum (rec)** — right now it tracks raw scroll 1:1; a light spring makes it glide and settle.
- (b) Moves too little per scroll — increase travel/rotation per unit scroll so the reaction is obviously proportional.
- (c) Should keep a gentle idle spin when you stop, speeding up as you scroll (never fully still).
- (d) Something else — describe.

→ Your answer:

**B2. (if B1=a) How much smoothing — barely-there (snappy) or noticeably floaty?** (rec: barely-there, just to kill the steppiness)

→ Your answer:

**B3. Does the fuel-flow I just changed (now a steady turbine→piston march even when idle) feel right, or should the flow also freeze when you stop scrolling?** (rec: keep steady — a running pump keeps pumping)

→ Your answer:

---

## C. Hero → gears/timeline handoff (#15 + #16) — the big one

Today the left timeline rail and the right mechanism are `fixed` and always present, even over the hero. You want them parked over the hero, then engaged below it, with actuators bridging the two.

**C1. Confirm the core choreography:**
- (a) **Actuator handoff (rec)** — while the hero is on screen, linear actuators (hydraulic cylinders) extend as you scroll down, pushing the assembly up into place; once the hero is scrolled past, the rack-and-pinion gears take over and the timeline appears + follows.
- (b) Simpler — just hide the timeline + mechanism while the hero is on screen, reveal them below it (no actuators).

→ Your answer:

**C2. Where do the actuators live and what do they push?**
- (a) **Right gutter, same column as the gears (rec)** — the actuators sit below/behind the gear assembly and visibly shove it up from off-screen as you scroll the hero.
- (b) Actuators on the right, and a matching one on the left pushing the timeline up too.
- (c) Just one clear actuator pair, decorative — the assembly slides up regardless.

→ Your answer:

**C3. What exactly happens to the timeline during the hero?**
- (a) **Fully hidden, fades/slides in right as you cross out of the hero (rec).**
- (b) Visible but dimmed/frozen over the hero, activates below.

→ Your answer:

**C4. Motion model for the handoff — is the actuator phase scroll-linked too (extends as you scroll down the hero, retracts scrolling back up)?** (rec: yes, fully scroll-linked so it's reversible and never auto-plays)

→ Your answer:

**C5. Scope — this hero only exists on the home page. The /projects and /experience pages use a short `PageHero`, not the tall hero. On those pages should the mechanism + timeline just behave as they do now (always present), or also get a mini gated intro?** (rec: home gets the full handoff; other pages keep current always-on behavior since their hero is tiny)

→ Your answer:

**C6. At what scroll point does "below the hero" trigger — when the hero's bottom passes the top of the viewport, or when it's ~halfway gone?** (rec: when hero bottom reaches the top of the viewport, i.e. hero fully scrolled away)

→ Your answer:

**C7. Reduced-motion: collapse the whole handoff to a static seated mechanism + static timeline (no actuators, no gating)?** (rec: yes — matches the existing reduced-motion handling)

→ Your answer:

---

## D. Drone tilt (#13)

You said the back-right corner currently dips lowest; you want the **front-right** lowest and ~15° steeper. I applied a stronger bank, **but** the model auto-rotates (the camera orbits it), so "which corner is lowest" sweeps around continuously — it's a moving target.

**D1. Do you want the drone to keep auto-rotating (so the tilt just reads as a dynamic bank), or stop the auto-rotate so a specific corner stays lowest?**
- (a) **Keep auto-rotating, I'll just dial in a nice bank angle (rec).**
- (b) Stop auto-rotate on the drone so the front-right-lowest pose holds still.
- (c) Slow the auto-rotate way down.

→ Your answer:

**D2. Which edge of the drone is the "front"?** (the model has a rounded sensor dome on the body — is that the front, or the back?) — I need this to point the right corner down.

→ Your answer:

---

## E. Drone transition choppiness + logo smoothness (#9 / #10)

The drone click transition is choppier than the rocket's mainly because `drone.glb` is **1.2 MB** (vs rocket 662 KB) and it's mounted eagerly during the zoom.

**E1. Fix approach?**
- (a) **Compress `drone.glb` with Draco/meshopt (rec)** — should cut it substantially, smoothing both first load and the transition. (I'll verify it still renders correctly.)
- (b) Leave the model, instead simplify the zoom transition itself (fewer live frames / lighter handoff).
- (c) Both.
- (d) Leave it — you said low priority.

→ Your answer:

**E2. Logo transition smoothing (#10) you flagged as low priority — do it now, or defer?** (rec: defer until the bigger items land)

→ Your answer:

---

## F. Skill info icons (#14) — sanity check

I added an `ⓘ` icon next to each skill category (Tools, Programming, Technologies, Manufacturing) that reveals a one-line description on hover/focus.

**F1. Good as a hover tooltip, or do you want it click-to-toggle (better on touch devices)?** (rec: hover + focus is fine; add click-toggle only if you care about mobile here)

→ Your answer:

**F2. Want to review/reword the four descriptions I wrote, or trust them?** (rec: trust for now, tweak later)

→ Your answer:

---

## G. Anything I marked "done" you want to re-open?

Gear spacing, fuel direction, logo colors, SpaceX size, rocket tilt, info icons — call out any that still look off.

→ Your answer:
