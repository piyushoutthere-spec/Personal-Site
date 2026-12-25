import { Disc3 } from 'lucide-react';
import { IDENTITY } from '../data/universe';

export function MusicSection() {
  return (
    <section id="music" className="section-shell section-hairline">
      <div className="container">
        <div className="music-layout">
          <div>
            <span className="eyebrow">03 / Audio Deck</span>
            <h2 className="section-heading">Soundtrack in Orbit</h2>
            <p className="section-lead">
              Late-night builds usually need the right atmosphere. Featured on rotation right now:
              {' '}<strong style={{ color: 'var(--text-primary)' }}>{IDENTITY.featuredArtist}</strong>.
            </p>
            <p className="mono-meta" style={{ marginTop: '1.25rem', lineHeight: 1.7 }}>
              Playback is manual only — press play inside the Spotify frame whenever you want a soundtrack while exploring.
            </p>
          </div>

          <div className="music-deck" aria-label="Spotify player featuring The Weeknd">
            <div className="music-deck-bar">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <Disc3 size={18} color="var(--accent)" />
                <span className="mono-meta" style={{ color: 'var(--text-primary)' }}>
                  CHANNEL 01 · {IDENTITY.featuredArtist.toUpperCase()}
                </span>
              </div>
              <div className="eq-bars" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
              </div>
            </div>

            <iframe
              className="spotify-frame"
              title="Spotify embed — The Weeknd"
              src={IDENTITY.spotifyEmbedUrl}
              allow="encrypted-media; clipboard-write; fullscreen; picture-in-picture"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
