import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Github, Instagram, Mail, MessageSquare, Send } from 'lucide-react';
import { IDENTITY } from '../data/universe';
import type { GuestbookEntry } from '../utils/storage';

interface ContactSectionProps {
  guestbook: GuestbookEntry[];
  onAddGuestbookEntry: (author: string, message: string) => void;
}

const BLOCKED_TERMS = ['spam', 'http://', 'https://', 'casino', 'crypto giveaway'];

export function ContactSection({ guestbook, onAddGuestbookEntry }: ContactSectionProps) {
  const [author, setAuthor] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [lastPostAt, setLastPostAt] = useState(0);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (honeypot.trim().length > 0) return;

    const now = Date.now();
    if (now - lastPostAt < 8000) {
      setStatusMsg('Slow down a moment before posting another note.');
      return;
    }

    const cleanAuthor = author.trim().slice(0, 32);
    const cleanMsg = message.trim().slice(0, 220);

    if (cleanAuthor.length < 2 || cleanMsg.length < 3) {
      setStatusMsg('Please enter a short name (2+ chars) and a message (3+ chars).');
      return;
    }

    const lower = `${cleanAuthor} ${cleanMsg}`.toLowerCase();
    if (BLOCKED_TERMS.some((term) => lower.includes(term))) {
      setStatusMsg('Message filtered by basic spam moderation (no links or spam terms).');
      return;
    }

    onAddGuestbookEntry(cleanAuthor, cleanMsg);
    setAuthor('');
    setMessage('');
    setLastPostAt(now);
    setStatusMsg('Note saved to your local guestbook log.');
  };

  return (
    <section id="contact" className="section-shell section-hairline">
      <div className="container">
        <div className="contact-layout">
          <div>
            <span className="eyebrow">04 / Signal Relay</span>
            <h2 className="section-heading">Say hello from wherever you are.</h2>
            <p className="section-lead">
              Want to talk about browser games, creative coding, or an experiment you are building?
              Reach out through any channel below.
            </p>

            <div className="contact-links">
              <a className="contact-link-row" href={`mailto:${IDENTITY.email}`}>
                <span className="contact-link-label">
                  <Mail size={19} /> Email
                </span>
                <span className="contact-link-val">{IDENTITY.email}</span>
              </a>

              <a
                className="contact-link-row"
                href={IDENTITY.socials.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="contact-link-label">
                  <Github size={19} /> GitHub
                </span>
                <span className="contact-link-val" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  piyushoutthere-spec <ArrowUpRight size={14} />
                </span>
              </a>

              <a
                className="contact-link-row"
                href={IDENTITY.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="contact-link-label">
                  <Instagram size={19} /> Instagram
                </span>
                <span className="contact-link-val" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  @lookin4piyush <ArrowUpRight size={14} />
                </span>
              </a>

              <a
                className="contact-link-row"
                href={IDENTITY.socials.slack}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="contact-link-label">
                  <MessageSquare size={19} /> Slack
                </span>
                <span className="contact-link-val" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  Hack Club <ArrowUpRight size={14} />
                </span>
              </a>
            </div>
          </div>

          <div className="guestbook-panel">
            <span className="eyebrow" style={{ marginBottom: '0.45rem' }}>
              Digital Guestbook
            </span>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', margin: 0 }}>
              Leave a transmission
            </h3>
            <p className="guestbook-notice" style={{ marginTop: '0.45rem' }}>
              Privacy-safe & moderated: no email or tracking collected, basic link/spam filter,
              cooldown enabled. Because this build runs statically for GitHub Pages, notes are stored
              locally in your browser.
            </p>

            <form className="guestbook-form" onSubmit={handleSubmit}>
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                aria-hidden="true"
                style={{ position: 'absolute', left: '-9999px', width: 1, height: 1 }}
              />
              <input
                className="field-input"
                type="text"
                placeholder="Your handle or first name"
                maxLength={32}
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                aria-label="Your name"
                required
              />
              <textarea
                className="field-textarea"
                placeholder="Drop a short note, idea, or favorite project..."
                maxLength={220}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                aria-label="Your message"
                required
              />
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                <button type="submit" className="btn-primary">
                  Transmit <Send size={13} />
                </button>
                {statusMsg && <span className="mono-meta" style={{ color: 'var(--accent)' }}>{statusMsg}</span>}
              </div>
            </form>

            {guestbook.length > 0 && (
              <div className="guestbook-feed" aria-label="Local guestbook entries">
                {guestbook.map((entry) => (
                  <div key={entry.id} className="guestbook-entry">
                    <div className="guestbook-entry-head">
                      <span>{entry.author}</span>
                      <span>{entry.createdAt}</span>
                    </div>
                    <p>{entry.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
