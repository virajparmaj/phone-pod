import React from "react";
import { TopBar } from "../components/TopBar.jsx";
import { Queue } from "../components/Queue.jsx";
import { IpodPreview } from "../components/IpodPreview.jsx";
import { LibraryView } from "../components/LibraryView.jsx";
import { MetadataEditor } from "../components/MetadataEditor.jsx";
import { Badge, Button, Card, Icon, Modal } from "../components/ui/index.js";
import { downloadBlob, filenameFor, libraryEntries } from "../utils/download.js";
import { sampleMetadata, tagSampleAudio } from "./sampleAudio.js";
import { projectLibrary } from "./projectLibrary.js";
import { MacWorkspaceLinks, SampleSyncView } from "./SampleSyncView.jsx";
import "./sampleWorkspace.css";

const sampleUrl = "/demo/blue-hour.m4a";
const tabs = ["Convert", "Library", "Sync", "Import"];
const SampleImportView = React.lazy(() => import("./SampleImportView.jsx"));
const initialTrack = {
  ...sampleMetadata,
  id: "phonepod-sample",
  track: "1",
  durationSec: 14,
  duration: "0:14",
  format: "aac",
  ext: "m4a",
  qualityLabel: "AAC-LC",
  size: "352 KB",
  thumbColor: "linear-gradient(145deg, #6a93b5, #283f5a)",
  playlists: ["iPod Sync"],
  status: "queued",
  metadataReviewStatus: "needs_review",
};

function SamplePanel({ track, onRun, onTimeUpdate, onPlaybackError, statusMessage }) {
  return (
    <Card className="il-import-card il-sample-panel" aria-labelledby="sample-title">
      <div className="il-paste-brand-row">
        <Icon name="note" size={28} />
        <div>
          <h1 id="sample-title" className="il-paste-title">Run a sample</h1>
          <p className="il-paste-subtitle">Prepare audio, review the tags, and build an iPod-ready library.</p>
        </div>
      </div>
      <div className="il-sample-controls">
        {track.audioUrl ? (
          <audio controls preload="metadata" aria-label="Sample playback" src={track.audioUrl}
            onTimeUpdate={(event) => onTimeUpdate(event.currentTarget.currentTime)} onError={onPlaybackError} />
        ) : (
          <Button variant="primary" onClick={onRun} disabled={track.status === "converting"}
            iconLeft={<Icon name="play" size={13} color="var(--text-on-accent)" emboss={false} />}>
            {track.status === "converting" ? "Preparing sample…" : "Run sample"}
          </Button>
        )}
        <p className="il-sample-hint" role="status">{statusMessage}</p>
      </div>
      <p className="il-sample-project-note">The queue includes files from the Mac project library. Blue Hour is the playable browser sample.</p>
    </Card>
  );
}

function ProjectWorkflow({ onNavigate }) {
  return (
    <Card className="il-export-card il-sample-mac" padding={16}>
      <h2>From library to iPod</h2>
      <div className="il-sample-workflow">
        <Button size="sm" fullWidth onClick={() => onNavigate("Import")}>Open example Library.xml</Button>
        <Button size="sm" fullWidth onClick={() => onNavigate("Library")}>Browse converted files</Button>
        <Button size="sm" fullWidth onClick={() => onNavigate("Sync")}>Prepare the iPod Sync playlist</Button>
      </div>
      <MacWorkspaceLinks />
    </Card>
  );
}

function ProjectFileDialog({ file, onClose }) {
  if (!file) return null;
  const [entry] = libraryEntries([file]);
  return (
    <Modal open onClose={onClose} title={file.title} footer={<Button onClick={onClose}>Done</Button>}>
      <dl className="il-sample-file-details">
        <dt>Track</dt><dd>{file.title} · {file.artist}</dd>
        <dt>Album</dt><dd>{file.album}</dd>
        <dt>Organized file</dt><dd>{entry.path}</dd>
        <dt>Audio</dt><dd>{file.qualityLabel} · {file.duration} · {file.size}</dd>
        <dt>Apple Music</dt><dd><Badge tone="success">In iPod Sync</Badge></dd>
      </dl>
    </Modal>
  );
}

export default function SampleWorkspace() {
  const [tab, setTab] = React.useState("Convert");
  const [track, setTrack] = React.useState(initialTrack);
  const [sampleBytes, setSampleBytes] = React.useState(null);
  const [editTrack, setEditTrack] = React.useState(null);
  const [elapsed, setElapsed] = React.useState(0);
  const [message, setMessage] = React.useState("");
  const [projectFile, setProjectFile] = React.useState(null);
  const [playlistCreated, setPlaylistCreated] = React.useState(false);
  const tracks = [track, ...projectLibrary];
  const audioUrl = track.audioUrl;

  React.useEffect(() => {
    if (!audioUrl) return undefined;
    return () => URL.revokeObjectURL(audioUrl);
  }, [audioUrl]);

  async function runSample() {
    setMessage("");
    setTrack((current) => ({ ...current, status: "converting", error: null }));
    try {
      const response = await fetch(sampleUrl);
      if (!response.ok) throw new Error("Sample request failed.");
      const bytes = new Uint8Array(await response.arrayBuffer());
      const audioUrl = URL.createObjectURL(tagSampleAudio(bytes, sampleMetadata));
      setSampleBytes(bytes);
      setTrack((current) => ({ ...current, status: "complete", audioUrl }));
      setMessage("Sample ready. Edit its metadata or download it from the queue.");
    } catch {
      const error = "The sample couldn’t load. Try running it again.";
      setTrack((current) => ({ ...current, status: "failed", error }));
      setMessage(error);
    }
  }

  function saveMetadata(_id, draft) {
    setTrack((current) => ({
      ...current,
      title: draft.title.trim() || sampleMetadata.title,
      artist: draft.artist.trim(),
      album: draft.album.trim(),
      metadataReviewStatus: "approved",
    }));
    setEditTrack(null);
    setPlaylistCreated(false);
    setMessage("Metadata approved. Your next download includes these tags.");
  }

  function downloadTrack(target) {
    if (!sampleBytes) return;
    const filename = filenameFor(target, "track-song");
    downloadBlob(filename, tagSampleAudio(sampleBytes, target));
    setMessage(`Download started for ${filename}.`);
  }

  function changeTab(nextTab) {
    if (nextTab !== tab) setElapsed(0);
    setTab(nextTab);
  }

  function downloadPlaylist() {
    const filename = filenameFor(track, "track-song");
    const playlist = new Blob([`#EXTM3U\n./${filename}\n`], { type: "audio/x-mpegurl;charset=utf-8" });
    downloadBlob("iPod Sync.m3u8", playlist);
    setPlaylistCreated(true);
    setMessage("iPod Sync playlist downloaded.");
  }

  return (
    <div className="il-desktop il-sample-workspace">
      <TopBar tab={tab} setTab={changeTab} tabs={tabs} jobInfo={`${projectLibrary.length} project exports · 1 browser sample`} />
      <main className="il-app-main il-scroll">
        {(tab === "Library" || tab === "Sync") && message && <p className="il-sample-library-status" role="status">{message}</p>}
        {tab === "Convert" && (
          <div className="il-convert-grid il-sample-grid">
            <div className="il-convert-main">
              <SamplePanel track={track} onRun={runSample} onTimeUpdate={setElapsed}
                onPlaybackError={() => setMessage("This browser couldn’t play the sample. You can still download the audio file.")}
                statusMessage={message || "The included track runs in your browser. No setup needed."} />
              <div className="il-queue-section">
                <Queue sampleMode tracks={tracks} onEdit={setEditTrack} onDownload={downloadTrack} onRetry={runSample} onInspect={setProjectFile} />
              </div>
            </div>
            <div className="il-side-rail-shell">
              <div className="il-side-rail">
                <IpodPreview track={track} elapsed={elapsed} />
                <ProjectWorkflow onNavigate={changeTab} />
              </div>
            </div>
          </div>
        )}
        {tab === "Library" && <LibraryView tracks={tracks} pattern="track-song"
          sampleActions={{ back: () => changeTab("Convert"), edit: setEditTrack, download: downloadTrack }} />}
        {tab === "Sync" && <SampleSyncView track={track} onReview={setEditTrack} onQueue={() => changeTab("Convert")}
          onDownload={downloadTrack} onPlaylist={downloadPlaylist} onInspect={setProjectFile} playlistCreated={playlistCreated} />}
        {tab === "Import" && (
          <React.Suspense fallback={<p role="status">Opening example import…</p>}>
            <SampleImportView onOpenQueue={() => {
              changeTab("Convert");
              setMessage(track.status === "complete" ? "The sample from iPod Sync is already in your library." : "Matched to the included audio. Run the sample to prepare its file.");
            }} />
          </React.Suspense>
        )}
      </main>
      <MetadataEditor sampleMode open={Boolean(editTrack)} track={editTrack}
        onClose={() => setEditTrack(null)} onSave={saveMetadata} />
      <ProjectFileDialog file={projectFile} onClose={() => setProjectFile(null)} />
    </div>
  );
}
