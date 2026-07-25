# Independent Model Interactions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the spirit and cup jump independently and replace conflicting camera controls with smooth on-demand composition rotation.

**Architecture:** Pure rotation helpers define clamping and settling. A small R3F rotation rig owns the empty-space drag gesture and damped group rotation, while each `SpiritGLTF` retains its own jump state.

**Tech Stack:** React 18, TypeScript, React Three Fiber, Three.js, Vitest.

## Global Constraints

- Keep `assets/models/original/spirit.glb` and `assets/models/original/spirit-base.glb` unchanged.
- Keep only the existing port 4192 preview service.
- Preserve the supplied background, sound, and vibration behavior.
- Do not enable continuous idle rendering.

---

### Task 1: Rotation math

**Files:**
- Create: `src/scene/dragRotation.ts`
- Test: `tests/dragRotation.test.ts`

**Interfaces:**
- Produces: `applyDragRotation(rotation, deltaX, deltaY)` and `isRotationSettled(current, target)`.

- [ ] **Step 1: Write failing tests**

Test horizontal/vertical mapping, pitch clamping, and settled thresholds.

- [ ] **Step 2: Verify failure**

Run: `npm test -- --run tests/dragRotation.test.ts`
Expected: FAIL because `src/scene/dragRotation.ts` does not exist.

- [ ] **Step 3: Implement helpers**

Use a `0.006` radians-per-pixel sensitivity, clamp pitch to `[-0.28, 0.28]`, and consider both axes settled below `0.0005`.

- [ ] **Step 4: Verify pass**

Run: `npm test -- --run tests/dragRotation.test.ts`
Expected: PASS.

### Task 2: Scene rotation rig and independent cup

**Files:**
- Create: `src/scene/SceneRotationRig.tsx`
- Modify: `src/scene/MomoBloomScene.tsx`

**Interfaces:**
- Consumes: rotation helpers from Task 1.
- Produces: a group that rotates its children from empty-space pointer drags.

- [ ] **Step 1: Add the rig**

Capture pointer input on a transparent plane behind the models, update rotation targets, damp the visible group in `useFrame`, and call `invalidate()` until settled.

- [ ] **Step 2: Replace controls**

Wrap both models in the rig, remove `OrbitControls`, and keep shadows outside the rotating model group.

- [ ] **Step 3: Restore cup behavior**

Remove `interaction={false}` from the cup. Keep `jelly={false}` so the cup preserves its original materials while still using transform-based jump and squash/stretch.

- [ ] **Step 4: Verify types and tests**

Run: `npm run typecheck`
Expected: PASS.

Run: `npm test -- --run`
Expected: PASS.

### Task 3: Original-profile build and runtime handoff

**Files:**
- Rebuild: `demo-dist-original`

- [ ] **Step 1: Build**

Run: `npm run build:original`
Expected: Vite production build completes and original GLBs are copied.

- [ ] **Step 2: Verify service**

Request `http://127.0.0.1:4192/?embed=1&profile=original`.
Expected: HTTP 200 and the rebuilt asset names are referenced.

- [ ] **Step 3: Report**

Give the user the existing 4192 URL and explain the independent click and empty-space drag gestures.

