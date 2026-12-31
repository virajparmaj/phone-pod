const encoder = new globalThis.TextEncoder();

export const sampleMetadata = {
  title: "Blue Hour",
  artist: "PhonePod Sessions",
  album: "Pocket Tapes",
};

function readBoxes(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const boxes = [];
  for (let start = 0; start < bytes.length;) {
    if (start + 8 > bytes.length) throw new Error("Incomplete audio container.");
    const size = view.getUint32(start);
    const end = start + size;
    if (size < 8 || end > bytes.length) throw new Error("Invalid audio box size.");
    const type = String.fromCharCode(...bytes.subarray(start + 4, start + 8));
    boxes.push({ type, start, end, bytes: bytes.subarray(start, end) });
    start = end;
  }
  return boxes;
}

function box(type, ...parts) {
  const bytes = new Uint8Array(8 + parts.reduce((size, part) => size + part.length, 0));
  new DataView(bytes.buffer).setUint32(0, bytes.length);
  for (let i = 0; i < 4; i++) bytes[4 + i] = type.charCodeAt(i);
  let offset = 8;
  for (const part of parts) {
    bytes.set(part, offset);
    offset += part.length;
  }
  return bytes;
}

function textTag(type, value) {
  // Data type 1 is UTF-8. The following four zero bytes represent the locale.
  const dataHeader = Uint8Array.of(0, 0, 0, 1, 0, 0, 0, 0);
  return box(type, box("data", dataHeader, encoder.encode(value.trim())));
}

export function tagSampleAudio(bytes, metadata) {
  const boxes = readBoxes(bytes);
  const movie = boxes.at(-1);
  // The bundled fixture puts moov after mdat, so growing moov leaves audio offsets intact.
  if (boxes[0]?.type !== "ftyp" || movie?.type !== "moov" || !boxes.some(({ type }) => type === "mdat")) {
    throw new Error("The sample has an unexpected audio layout.");
  }

  const movieParts = readBoxes(movie.bytes.subarray(8))
    .filter(({ type }) => type !== "udta")
    .map((part) => part.bytes);
  const handler = box("hdlr", new Uint8Array(8), encoder.encode("mdirappl"), new Uint8Array(9));
  const tags = box("ilst",
    textTag("©nam", metadata.title),
    textTag("©ART", metadata.artist),
    textTag("©alb", metadata.album),
  );
  const userData = box("udta", box("meta", new Uint8Array(4), handler, tags));
  return new Blob([bytes.subarray(0, movie.start), box("moov", ...movieParts, userData)], { type: "audio/mp4" });
}
