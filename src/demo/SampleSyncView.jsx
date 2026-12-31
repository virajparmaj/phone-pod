import React from "react";
import { Badge, Button, Card, Icon } from "../components/ui/index.js";
import { filenameFor } from "../utils/download.js";
import { projectLibrary } from "./projectLibrary.js";

export function MacWorkspaceLinks() {
  return (
    <div className="il-sample-links">
      <a href="https://github.com/virajparmaj/phone-pod#run-locally">Mac setup guide</a>
      <a href="/?mode=mac">Open Mac workspace</a>
    </div>
  );
}

export function SampleSyncView({ track, onReview, onQueue, onDownload, onPlaylist, onInspect, playlistCreated }) {
  const ready = track.metadataReviewStatus === "approved";

  return (
    <div className="il-library-grid il-sample-sync-grid">
      <div className="il-sample-subview">
        <Card className="il-import-card">
          <h1 className="il-paste-title">Prepare iPod Sync</h1>
          <p className="il-sample-hint">PhonePod sends approved files to the iPod Sync playlist in Apple Music. The browser demo prepares a matching audio file and playlist.</p>
          <div className="il-sample-controls">
            {ready ? <>
              <Button onClick={() => onDownload(track)}>Download sample audio</Button>
              <Button variant="primary" onClick={onPlaylist}>Download iPod Sync playlist</Button>
              <p className="il-sample-hint">Keep both downloads in the same folder.</p>
            </> : track.status === "complete" ? (
              <Button variant="primary" onClick={() => onReview(track)}>Review sample metadata</Button>
            ) : <Button variant="primary" onClick={onQueue}>Go to sample queue</Button>}
          </div>
          {playlistCreated && <p className="il-sample-hint">iPod Sync.m3u8 points to <strong>{filenameFor(track, "track-song")}</strong>.</p>}
        </Card>
        <Card padding={0} className="il-sample-sync-list">
          <div className="il-sample-card-heading"><Icon name="queue" size={16} /><h2>In iPod Sync on the project Mac</h2><Badge tone="success">{projectLibrary.length} shown</Badge></div>
          <ul>
            {projectLibrary.map((file) => (
              <li key={file.id}>
                <div><strong>{file.title}</strong><span>{file.artist} · {file.duration}</span></div>
                <Button size="sm" onClick={() => onInspect(file)} aria-label={`File details for ${file.title}`}>File details</Button>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <Card className="il-sample-finder">
        <h2>Finish on your Mac</h2>
        <ol>
          <li><strong>Apple Music</strong><p>Run the handoff in PhonePod’s Mac workspace to add the approved tracks to iPod Sync.</p></li>
          <li><strong>Finder</strong><p>Connect your iPod, select its device entry, then choose iPod Sync under Music and click Apply.</p></li>
          <li><strong>On the iPod</strong><p>Open Music, then Playlists, and choose iPod Sync to play the tracks.</p></li>
        </ol>
        <MacWorkspaceLinks />
      </Card>
    </div>
  );
}
