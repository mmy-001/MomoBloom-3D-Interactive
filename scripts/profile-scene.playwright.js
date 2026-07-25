async (page) => {
  await page.waitForFunction(
    () =>
      Array.from(document.querySelectorAll("[data-model-status]")).every(
        (node) => node.getAttribute("data-model-status") === "ready",
      ),
    undefined,
    { timeout: 60000 },
  );
  await page.waitForTimeout(1000);

  const canvas = page.locator("canvas");
  const box = await canvas.boundingBox();
  if (!box) throw new Error("Canvas is not visible");

  await page.evaluate(() => {
    const probe = {
      deltas: [],
      lastFrame: performance.now(),
      longAnimationFrames: [],
      running: true,
    };
    window.__momoFrameProbe = probe;

    const observer = new PerformanceObserver((list) => {
      probe.longAnimationFrames.push(
        ...list.getEntries().map((entry) => entry.duration),
      );
    });
    try {
      observer.observe({ type: "long-animation-frame", buffered: false });
    } catch {
      // Older Chromium builds may not expose Long Animation Frame Timing.
    }
    window.__momoFrameObserver = observer;

    const sample = (now) => {
      if (!probe.running) return;
      probe.deltas.push(now - probe.lastFrame);
      probe.lastFrame = now;
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });

  const startX = box.x + box.width * 0.16;
  const startY = box.y + box.height * 0.2;
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  for (let index = 0; index < 90; index += 1) {
    const phase = index / 89;
    await page.mouse.move(
      startX + Math.sin(phase * Math.PI * 4) * box.width * 0.22,
      startY + Math.sin(phase * Math.PI * 2) * box.height * 0.04,
    );
    await page.waitForTimeout(16);
  }
  await page.mouse.up();
  await page.waitForTimeout(1800);

  return await page.evaluate(() => {
    const probe = window.__momoFrameProbe;
    probe.running = false;
    window.__momoFrameObserver?.disconnect();

    const deltas = probe.deltas.slice(2).sort((left, right) => left - right);
    const percentile = (value) =>
      deltas[Math.min(deltas.length - 1, Math.floor(deltas.length * value))] ??
      0;
    const average =
      deltas.reduce((total, value) => total + value, 0) /
      Math.max(1, deltas.length);
    const resources = Object.values(
      performance
        .getEntriesByType("resource")
        .filter((entry) => entry.name.includes(".glb"))
        .reduce((groups, entry) => {
          const name = entry.name.split("/").slice(-2).join("/");
          const current = groups[name] ?? {
            name,
            requests: 0,
            transferSize: entry.transferSize,
            decodedBodySize: entry.decodedBodySize,
            maxDuration: 0,
          };
          current.requests += 1;
          current.maxDuration = Math.max(current.maxDuration, entry.duration);
          groups[name] = current;
          return groups;
        }, {}),
    );

    return {
      url: location.href,
      modelStatuses: Array.from(
        document.querySelectorAll("[data-model-status]"),
      ).map((node) => ({
        id: node.getAttribute("data-model-id"),
        status: node.getAttribute("data-model-status"),
      })),
      resources,
      frames: deltas.length,
      averageFrameMs: Number(average.toFixed(2)),
      p95FrameMs: Number(percentile(0.95).toFixed(2)),
      p99FrameMs: Number(percentile(0.99).toFixed(2)),
      maxFrameMs: Number((deltas.at(-1) ?? 0).toFixed(2)),
      framesOver25Ms: deltas.filter((value) => value > 25).length,
      framesOver33Ms: deltas.filter((value) => value > 33).length,
      framesOver50Ms: deltas.filter((value) => value > 50).length,
      longAnimationFrameCount: probe.longAnimationFrames.length,
      longAnimationFrameTotalMs: Number(
        probe.longAnimationFrames
          .reduce((total, value) => total + value, 0)
          .toFixed(2),
      ),
      jsHeapBytes: performance.memory?.usedJSHeapSize ?? null,
    };
  });
}
