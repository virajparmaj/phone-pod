import { Buffer } from "node:buffer";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseLibraryXml } from "../../server/lib/libraryXml.js";
import { sampleMetadata, tagSampleAudio } from "./sampleAudio.js";

const fixture = readFileSync(new URL("../../public/demo/blue-hour.m4a", import.meta.url));

describe("browser sample export", () => {
  it("writes UTF-8 tags while keeping the original AAC data and chunk offsets", async () => {
    const metadata = { title: "Nuit bleue", artist: "Renée", album: "夜の音" };
    const file = tagSampleAudio(fixture, metadata);
    const bytes = Buffer.from(await file.arrayBuffer());
    const movieStart = fixture.indexOf("moov") - 4;

    expect(file.type).toBe("audio/mp4");
    expect(movieStart).toBeGreaterThan(0);
    expect(bytes.subarray(0, movieStart).equals(fixture.subarray(0, movieStart))).toBe(true);
    expect(bytes.readUInt32BE(movieStart)).toBe(bytes.length - movieStart);
    for (const [tag, value] of [["©nam", metadata.title], ["©ART", metadata.artist], ["©alb", metadata.album]]) {
      const position = bytes.indexOf(Buffer.from(tag, "latin1"));
      expect(position).toBeGreaterThan(movieStart);
      expect(bytes.subarray(position + 20, position + 20 + Buffer.byteLength(value)).toString()).toBe(value);
    }
  });

  it("rejects an incomplete sample response", () => {
    expect(() => tagSampleAudio(fixture.subarray(0, -5), sampleMetadata)).toThrow();
  });

  it("matches the example iPod Sync import to the playable sample", () => {
    const xml = readFileSync(new URL("./sample-library.xml", import.meta.url), "utf8");
    const { playlists, tracksById } = parseLibraryXml(xml);
    expect(playlists).toEqual([expect.objectContaining({ name: "iPod Sync", trackIds: [1] })]);
    expect(tracksById[1]).toMatchObject(sampleMetadata);
  });
});
