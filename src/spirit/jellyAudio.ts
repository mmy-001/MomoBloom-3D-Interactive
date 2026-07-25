import { Howl } from "howler";

let duangHowl: Howl | null = null;

function writeAscii(view: DataView, offset: number, value: string) {
  for (let i = 0; i < value.length; i += 1) {
    view.setUint8(offset + i, value.charCodeAt(i));
  }
}

/**
 * Creates a compact low-frequency "Duang" WAV in memory so the interaction
 * remains self-contained and does not depend on a network audio asset.
 */
function createDuangDataUri() {
  const sampleRate = 22_050;
  const duration = 0.62;
  const sampleCount = Math.floor(sampleRate * duration);
  const buffer = new ArrayBuffer(44 + sampleCount * 2);
  const view = new DataView(buffer);

  writeAscii(view, 0, "RIFF");
  view.setUint32(4, 36 + sampleCount * 2, true);
  writeAscii(view, 8, "WAVE");
  writeAscii(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeAscii(view, 36, "data");
  view.setUint32(40, sampleCount * 2, true);

  for (let i = 0; i < sampleCount; i += 1) {
    const t = i / sampleRate;
    const envelope = Math.exp(-t * 5.1);
    const pitchDrop = 92 - t * 28;
    const wobble = Math.sin(Math.PI * 2 * 7.2 * t) * 0.09;
    const fundamental = Math.sin(Math.PI * 2 * pitchDrop * t + wobble);
    const body = Math.sin(Math.PI * 2 * pitchDrop * 0.52 * t) * 0.48;
    const click = Math.sin(Math.PI * 2 * 185 * t) * Math.exp(-t * 24) * 0.22;
    const value = Math.max(
      -1,
      Math.min(1, (fundamental * 0.62 + body + click) * envelope),
    );
    view.setInt16(44 + i * 2, value * 0x7fff, true);
  }

  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return `data:audio/wav;base64,${window.btoa(binary)}`;
}

export function playDuang() {
  if (!duangHowl) {
    duangHowl = new Howl({
      src: [createDuangDataUri()],
      format: ["wav"],
      volume: 0.48,
      preload: true,
    });
  }
  duangHowl.stop();
  duangHowl.play();
  window.dispatchEvent(new CustomEvent("momo-bloom:sound", {
    detail: { name: "duang" },
  }));
}

