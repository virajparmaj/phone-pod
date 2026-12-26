import React from "react";
import { parseLibraryXml } from "../../server/lib/libraryXml.js";
import { Badge, Button, Card, Icon } from "../components/ui/index.js";
import { PlaylistPicker } from "../components/xml/PlaylistPicker.jsx";
import { TrackSelectList } from "../components/xml/TrackSelectList.jsx";
import exampleXml from "./sample-library.xml?raw";

export default function SampleImportView({ onOpenQueue }) {
  const [library, setLibrary] = React.useState(null);
  const [playlistSelected, setPlaylistSelected] = React.useState(true);
  const [trackExcluded, setTrackExcluded] = React.useState(false);
  const playlist = library?.playlists[0];
  const track = library?.tracksById[playlist?.trackIds[0]];
  const ready = playlistSelected && !trackExcluded && track;

  return (
    <div className="il-sample-subview">
      <Card className="il-import-card">
        <h1 className="il-paste-title">Import an Apple Music library</h1>
        <p className="il-sample-hint">PhonePod reads Library.xml, lets you pick a playlist, then matches its tracks before conversion.</p>
        {!library && <div className="il-sample-controls">
          <Button variant="primary" iconLeft={<Icon name="paste" size={14} emboss={false} color="var(--text-on-accent)" />}
            onClick={() => setLibrary(parseLibraryXml(exampleXml))}>Open example Library.xml</Button>
        </div>}
      </Card>
      {library && <>
        <div className="il-sample-import-grid">
          <PlaylistPicker playlists={library.playlists}
            selectedIds={new Set(playlistSelected && playlist ? [playlist.id] : [])}
            onToggle={() => setPlaylistSelected((selected) => !selected)} />
          <TrackSelectList tracks={playlistSelected && track ? [track] : []}
            excludedIds={new Set(trackExcluded && track ? [track.id] : [])}
            onToggle={() => setTrackExcluded((excluded) => !excluded)} />
        </div>
        <Card className="il-sample-match">
          <h2>Source match</h2>
          {ready ? <>
            <div className="il-sample-match-track"><strong>{track.title} · {track.artist}</strong><Badge tone="success">Bundled audio</Badge></div>
            <Button variant="primary" onClick={onOpenQueue}>Open in conversion queue</Button>
          </> : <p className="il-sample-hint">Select Blue Hour to see its source match.</p>}
        </Card>
      </>}
    </div>
  );
}
