# Coupled 360-Degree Rotation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add smooth inertial 360-degree composition rotation and couple the cup jump to the spirit so their transforms cannot separate or visibly pass through each other.

**Architecture:** Extend the existing pure drag-rotation helpers with momentum decay while preserving unrestricted yaw and clamped pitch. Add one carrier-motion rig around both models; cup activation triggers that carrier, while the spirit retains a capped local jump. Keep the existing single Canvas, original GLBs, stable loading callbacks, and on-demand frame loop.

**Tech Stack:** React 18, TypeScript, React Three Fiber, Three.js, Vitest, Vite, Playwright CLI.

## Global Constraints

- Keep `assets/models/original/spirit.glb` and `assets/models/original/spirit-base.glb` unchanged.
- Do not add a physics dependency.
- Keep `frameloop="demand"` and invalidate only during active motion.
- Keep the existing background, lighting, sound, vibration, and stable one-request-per-GLB loading behavior.
- Keep only the existing `4192` preview service.
- Preserve the prior uncommitted callback-stability and `showSpirit` work; do not stage or commit unrelated working-tree changes.

---

### Task 1: Inertial unrestricted yaw

**Files:**
- Modify: `src/scene/dragRotation.ts`
- Modify: `src/scene/SceneRotationRig.tsx`
- Test: `tests/dragRotation.test.ts`

**Interfaces:**
- Consumes: existing `DragRotation`, `applyDragRotation`, and `isRotationSettled`.
- Produces: `DragMomentum`, `momentumFromDrag(deltaX, deltaY, deltaSeconds)`, `stepRotationMomentum(rotation, momentum, deltaSeconds)`, and `isMomentumSettled(momentum)`.

- [ ] **Step 1: Write failing momentum tests**

Add tests that require unrestricted multi-turn yaw, a faster `0.01` radians-per-pixel drag mapping, pitch clamping at `0.28`, finite capped pointer momentum, and decreasing momentum after one inertial step:

```ts
expect(applyDragRotation({ pitch: 0, yaw: Math.PI * 2 }, 100, 0).yaw)
  .toBeCloseTo(Math.PI * 2 + 1);

const momentum = momentumFromDrag(80, -20, 1 / 60);
expect(momentum.yaw).toBeLessThanOrEqual(10);

const next = stepRotationMomentum(
  { pitch: 0, yaw: 0 },
  { pitch: 0.5, yaw: 4 },
  1 / 60,
);
expect(next.rotation.yaw).toBeGreaterThan(0);
expect(Math.abs(next.momentum.yaw)).toBeLessThan(4);
```

- [ ] **Step 2: Verify the tests fail for missing behavior**

Run:

```powershell
npm test -- --run tests/dragRotation.test.ts
```

Expected: FAIL because momentum helpers are not exported and the current sensitivity returns `0.6` radians for a 100-pixel drag.

- [ ] **Step 3: Implement the pure momentum helpers**

Use these exact constants and behavior in `dragRotation.ts`:

```ts
const ROTATION_SENSITIVITY = 0.01;
const MAX_YAW_MOMENTUM = 10;
const MAX_PITCH_MOMENTUM = 2;
const MOMENTUM_DAMPING = 6;

export interface DragMomentum {
  pitch: number;
  yaw: number;
}
```

`momentumFromDrag` converts pointer deltas to radians per second, clamps yaw and pitch momentum, and protects against zero/oversized frame deltas. `stepRotationMomentum` integrates momentum, clamps pitch to `[-0.28, 0.28]`, zeroes outward pitch momentum at a clamp boundary, and exponentially damps both momentum axes toward zero.

- [ ] **Step 4: Connect momentum to the rotation rig**

In `SceneRotationRig.tsx`:

- store the previous pointer timestamp;
- update `momentumRef` on each drag move;
- after pointer release, integrate momentum into `targetRef` inside `useFrame`;
- keep invalidating until both visible rotation and momentum settle;
- leave yaw unwrapped so repeated full turns remain continuous;
- retain damped visible rotation with `ROTATION_DAMPING = 14`.

- [ ] **Step 5: Verify rotation tests and types**

Run:

```powershell
npm test -- --run tests/dragRotation.test.ts
npm run typecheck
```

Expected: all rotation tests pass and TypeScript exits with code 0.

---

### Task 2: Coupled carrier jump and bounded spirit jump

**Files:**
- Create: `src/scene/coupledMotion.ts`
- Create: `src/scene/CoupledModelRig.tsx`
- Modify: `src/spirit/SpiritGLTF.tsx`
- Modify: `src/scene/MomoBloomScene.tsx`
- Test: `tests/coupledMotion.test.ts`

**Interfaces:**
- Produces: `VerticalMotion`, `stepVerticalMotion(motion, deltaSeconds, limits)`, and `CoupledModelRigHandle.jump()`.
- Extends `SpiritGLTFProps` with `localJump?: boolean`, `maxJumpHeight?: number`, and `onActivate?: () => void`.
- Consumes: the existing two positioned model groups inside `SceneRotationRig`.

- [ ] **Step 1: Write failing bounded-motion tests**

Create `tests/coupledMotion.test.ts`:

```ts
expect(
  stepVerticalMotion(
    { position: 0.29, velocity: 3 },
    1 / 30,
    { floor: 0, ceiling: 0.3 },
  ),
).toMatchObject({ position: 0.3, velocity: 0 });

expect(
  stepVerticalMotion(
    { position: 0.01, velocity: -2 },
    1 / 30,
    { floor: 0, ceiling: 0.3 },
  ).position,
).toBeGreaterThanOrEqual(0);
```

- [ ] **Step 2: Verify the bounded-motion test fails**

Run:

```powershell
npm test -- --run tests/coupledMotion.test.ts
```

Expected: FAIL because `src/scene/coupledMotion.ts` does not exist.

- [ ] **Step 3: Implement deterministic vertical bounds**

In `coupledMotion.ts`, clamp `deltaSeconds` to `1 / 30`, apply gravity `-9`, stop upward motion at `ceiling`, and apply a `0.72` bounce factor at `floor` until rebound velocity falls below `0.6`.

- [ ] **Step 4: Implement the carrier rig**

`CoupledModelRig.tsx` uses `forwardRef` and exposes:

```ts
export interface CoupledModelRigHandle {
  jump(): void;
}
```

Calling `jump()` sets carrier velocity to `3`. `useFrame` advances `stepVerticalMotion` with a carrier ceiling of `0.5`, writes `group.position.y`, and invalidates only until the carrier returns to rest.

- [ ] **Step 5: Add local-jump controls to `SpiritGLTF`**

- default `localJump` to `true`;
- default `maxJumpHeight` to `0.5`, preserving standalone behavior;
- call `onActivate?.()` on a valid pointer down;
- set the internal jump velocity only when `localJump` is true;
- clamp internal upward motion to `maxJumpHeight`;
- keep press, heat, wobble, particles, sound, and vibration unchanged.

- [ ] **Step 6: Wire the hierarchy**

Inside `SceneRotationRig`, wrap both positioned model groups in `CoupledModelRig`.

- Spirit: `localJump`, `maxJumpHeight={0.3}`.
- Cup: `localJump={false}`, `onActivate={triggerCarrierJump}`.
- `triggerCarrierJump` is a stable callback that calls `carrierRef.current?.jump()`.

This makes the cup move the shared carrier while the spirit can only move locally inside it.

- [ ] **Step 7: Verify coupled-motion tests and types**

Run:

```powershell
npm test -- --run tests/coupledMotion.test.ts
npm test -- --run
npm run typecheck
```

Expected: bounded-motion tests pass, the complete test suite passes, and TypeScript exits with code 0.

---

### Task 3: Production build and direct interaction verification

**Files:**
- Rebuild: `demo-dist-original`
- Reuse: `scripts/profile-scene.playwright.js`

**Interfaces:**
- Consumes: completed inertial rotation and coupled carrier hierarchy.
- Produces: the updated local experience at the existing `4192` URL.

- [ ] **Step 1: Build the original profile**

Run:

```powershell
npm run build:original
```

Expected: Vite completes successfully and copies both original GLBs.

- [ ] **Step 2: Verify the service**

Request:

```text
http://127.0.0.1:4192/?embed=1&profile=original
```

Expected: HTTP 200 from the single existing `4192` service.

- [ ] **Step 3: Verify desktop and mobile interaction directly**

Use Playwright CLI with `1280 × 720` and `390 × 844` viewports:

- perform horizontal drags totaling more than `2π` yaw in both directions;
- release and confirm rotation continues briefly and settles;
- click the cup and confirm both model world positions rise together;
- click the spirit and confirm only its bounded local position changes;
- confirm no horizontal page overflow, console errors, or failed requests.

- [ ] **Step 4: Re-run the resource/performance probe**

Run the existing profiler against the dual-model URL.

Expected:

- each original GLB has exactly one request;
- no repeated loading loop;
- no frames over 50 ms during the automated drag sample;
- the JS heap remains stable after repeated interactions.

- [ ] **Step 5: Final verification receipt**

Report the test count, type/build status, browser configurations, GLB request counts, frame evidence, remaining device-dependent GPU risk, and the two local comparison URLs. Do not stage or commit the shared dirty implementation files without separate authorization.
