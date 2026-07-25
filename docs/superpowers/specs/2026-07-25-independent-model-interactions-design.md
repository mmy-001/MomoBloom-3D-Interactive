# Independent Model Interactions Design

## Goal

Keep the untouched original GLB assets while making the spirit and cup respond independently and keeping rotation smooth without continuously rendering an idle scene.

## Interaction design

- Clicking the spirit triggers only the spirit's press, wobble, jump, particles, sound, and vibration.
- Clicking the cup triggers only the cup's jump, squash/stretch, particles, sound, and vibration.
- Dragging empty canvas space rotates the complete two-model composition.
- Model clicks stop propagation, so a click cannot also rotate the composition.
- Rotation is spring-damped and requests frames only while dragging or settling.

## Rendering design

- Keep `frameloop="demand"` to avoid continuously processing nearly two million rendered vertices and the original 4K textures while idle.
- Remove `OrbitControls`, whose DOM-level pointer handling competes with model pointer events.
- Add a transparent background interaction plane and a focused rotation rig.
- Preserve the original asset profile and current lighting/background.

## Verification

- Unit-test drag rotation math and settling behavior.
- Keep all existing physics, layout, asset, and public API tests passing.
- Build the original profile and serve it through the existing port 4192.

