# Coupled 360-Degree Rotation Design

## Goal

Keep the original spirit and cup GLB assets while making the composition rotate freely through 360 degrees, preserving smooth on-demand rendering, and preventing the independent interactions from making the two models pass through each other.

## Selected architecture

Use a small transform hierarchy instead of a physics engine:

1. A rotation rig owns the complete composition and applies unrestricted horizontal yaw plus limited vertical pitch.
2. A carrier group owns both the cup and the spirit. A cup interaction moves this carrier group, so the cup always carries the spirit with it.
3. The spirit keeps a local interaction group inside the carrier. Its jump height is capped to the safe visible region above the cup rim.
4. The cup keeps its original materials and press response, but no longer owns a transform that can move independently through the spirit.

This is preferred over real-time collision detection because the two-model relationship is fixed and does not require a physics engine. It is preferred over disabling cup interaction because both models should remain responsive.

## Rotation behavior

- Horizontal dragging accumulates yaw without clamping or wrapping, allowing repeated full 360-degree turns in either direction.
- Vertical dragging remains clamped to a small pitch range so the composition cannot flip upside down or expose invalid staging.
- Pointer velocity contributes a small inertial continuation after release.
- Exponential damping settles both the visible rotation and inertia without snapping.
- Rendering remains `frameloop="demand"` and invalidates only while dragging, rotating, bouncing, or settling.
- Model presses stop propagation; dragging empty scene space rotates the complete composition.

## Coupled interaction behavior

- Clicking or pressing the cup triggers one carrier jump. The cup and spirit preserve their relative placement throughout the motion.
- Clicking or pressing the spirit triggers only its local squash, wobble, particles, and a short capped jump.
- A local floor and maximum height bound keep the spirit from sinking through the cup or leaving the cup composition.
- The complete carrier remains inside the rotation rig, so rotation cannot separate the models.
- Sound and vibration remain enabled for both interactions.

## Error handling and performance

- Keep the existing stable model-loading callbacks so each GLB loads once.
- Keep the original asset profile, lighting, background, and single WebGL canvas.
- Do not add a physics dependency or continuous idle render loop.
- Model-load failures continue to use the existing visible error state.

## Verification

- Unit-test unrestricted yaw, pitch clamping, inertial decay, and local jump bounds.
- Unit-test the interaction mapping: cup targets the carrier; spirit targets the local spirit motion.
- Run all existing tests, TypeScript checking, and the original-profile production build.
- Verify desktop and mobile interaction in a real browser.
- Perform repeated 360-degree drags, cup presses, and spirit presses while checking console errors, repeated GLB requests, long frames, and visible model separation.
- Keep only the existing `4192` preview service.
