// Selected, verified exports from the local PhonePod project. Only display metadata is included.
const exportedTracks = [
  {
    title: "Apocalypse", artist: "Cigarettes After Sex", album: "Cigarettes After Sex",
    track: "4", durationSec: 290, size: "9.5 MB", thumbColor: "linear-gradient(145deg, #74767d, #282b32)",
  },
  {
    title: "K.", artist: "Cigarettes After Sex", album: "Cigarettes After Sex",
    track: "1", durationSec: 317, size: "10.3 MB", thumbColor: "linear-gradient(145deg, #74767d, #282b32)",
  },
  {
    title: "The Night We Met", artist: "Lord Huron", album: "Strange Trails",
    track: "14", durationSec: 208, size: "6.7 MB", thumbColor: "linear-gradient(145deg, #78876a, #32493c)",
  },
  {
    title: "Be My Mistake", artist: "The 1975", album: "A Brief Inquiry Into Online Relationships",
    track: "6", durationSec: 257, size: "8.3 MB", thumbColor: "linear-gradient(145deg, #8d8096, #5e475f)",
  },
  {
    title: "Robbers", artist: "The 1975", album: "The 1975",
    track: "10", durationSec: 255, size: "8.3 MB", thumbColor: "linear-gradient(145deg, #787b89, #393949)",
  },
  {
    title: "In Your Eyes", artist: "The Weeknd", album: "After Hours",
    track: "10", durationSec: 239, size: "7.9 MB", thumbColor: "linear-gradient(145deg, #a77b67, #703d45)",
  },
];

export const projectLibrary = exportedTracks.map((file, index) => ({
  ...file,
  id: `project-export-${index + 1}`,
  projectExport: true,
  duration: `${Math.floor(file.durationSec / 60)}:${String(file.durationSec % 60).padStart(2, "0")}`,
  format: "aac",
  ext: "m4a",
  qualityLabel: "AAC-LC",
  playlists: ["iPod Sync"],
  status: "complete",
  metadataReviewStatus: "approved",
}));
