import { useState } from 'react'
import './EntertainmentCorner.css'

type PlayerKind = 'spotify' | 'youtube'

function savedValue(key: string) {
  try { return localStorage.getItem(key) || '' } catch { return '' }
}

function spotifyEmbed(value: string) {
  try {
    const url = new URL(value.trim())
    if (url.hostname !== 'open.spotify.com' && url.hostname !== 'www.open.spotify.com') return ''
    const parts = url.pathname.split('/').filter(Boolean)
    if (parts[0] === 'embed') return url.toString()
    if (!['track', 'album', 'playlist', 'episode', 'show', 'artist'].includes(parts[0] || '') || !parts[1]) return ''
    return `https://open.spotify.com/embed/${parts[0]}/${parts[1]}`
  } catch { return '' }
}

function selectedExternalUrl(embedUrl: string, isSpotify: boolean) {
  if (isSpotify) return embedUrl.replace('/embed/', '/')
  try {
    const url = new URL(embedUrl)
    const playlistId = url.searchParams.get('list')
    const videoId = url.pathname.split('/').filter(Boolean).pop()
    if (videoId === 'videoseries' && playlistId) return 'https://www.youtube.com/playlist?list=' + encodeURIComponent(playlistId)
    if (videoId) return 'https://www.youtube.com/watch?v=' + encodeURIComponent(videoId) + (playlistId ? '&list=' + encodeURIComponent(playlistId) : '')
  } catch { /* Keep the player usable if a malformed URL is encountered. */ }
  return 'https://www.youtube.com/'
}

function youtubeEmbed(value: string) {
  try {
    const url = new URL(value.trim())
    let videoId = ''
    if (url.hostname === 'youtu.be' || url.hostname === 'www.youtu.be') videoId = url.pathname.split('/').filter(Boolean)[0] || ''
    if (url.hostname === 'youtube.com' || url.hostname === 'www.youtube.com' || url.hostname === 'm.youtube.com') {
      videoId = url.searchParams.get('v') || (url.pathname.startsWith('/embed/') ? url.pathname.split('/')[2] : '') || (url.pathname.startsWith('/shorts/') ? url.pathname.split('/')[2] : '')
    }
    const playlistId = url.searchParams.get('list')
    if (playlistId && !videoId) return `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(playlistId)}`
    if (videoId) return `https://www.youtube.com/embed/${encodeURIComponent(videoId)}${playlistId ? `?list=${encodeURIComponent(playlistId)}` : ''}`
    return ''
  } catch { return '' }
}

function BrandMark({ kind }: { kind: 'spotify' | 'youtube' | 'whatsapp' }) {
  if (kind === 'spotify') return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M5.4 9.1c4.5-1.3 9.7-.8 13.4 1.4M6.3 12.4c3.8-1.1 8.1-.6 11.2 1.2M7.1 15.5c3.1-.8 6.5-.4 9 .9" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round"/></svg>
  if (kind === 'youtube') return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="4" width="22" height="16" rx="5" fill="currentColor"/><path d="m10 8 6 4-6 4z" fill="#fff"/></svg>
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.5A10.4 10.4 0 0 0 3.1 17.3L1.7 22l4.9-1.3A10.5 10.5 0 1 0 12 1.5Zm0 18.9c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-2.9.8.8-2.8-.2-.3A8.5 8.5 0 1 1 12 20.4Zm4.7-6.3c-.3-.1-1.6-.8-1.9-.9-.3-.1-.5-.1-.7.2-.2.3-.7.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.2-1.4-.8-.7-1.4-1.6-1.5-1.9-.2-.3 0-.4.1-.6l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.9-2.1c-.2-.5-.5-.4-.7-.4h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.3s1 2.7 1.1 2.9c.1.2 2 3.1 4.8 4.2.7.3 1.2.4 1.6.5.7.2 1.3.2 1.8.1.6-.1 1.6-.7 1.8-1.3.2-.6.2-1.1.2-1.3-.1-.1-.3-.2-.6-.3Z"/></svg>
}

function PlayerCard({ kind }: { kind: PlayerKind }) {
  const isSpotify = kind === 'spotify'
  const key = isSpotify ? 'entertainmentSpotifyUrl' : 'entertainmentYoutubeUrl'
  const [input, setInput] = useState(() => savedValue(key))
  const [embedUrl, setEmbedUrl] = useState(() => {
    const saved = savedValue(key)
    return saved ? (isSpotify ? spotifyEmbed(saved) : youtubeEmbed(saved)) : ''
  })
  const [minimized, setMinimized] = useState(false)
  const [error, setError] = useState('')
  const title = isSpotify ? 'Spotify' : 'YouTube'
  const brand = isSpotify ? 'spotify' : 'youtube'
  const openUrl = isSpotify ? 'https://open.spotify.com/' : 'https://www.youtube.com/'

  function loadPlayer() {
    const result = isSpotify ? spotifyEmbed(input) : youtubeEmbed(input)
    if (!result) {
      setError(isSpotify ? 'Enter a Spotify track, album, playlist, artist, show, or episode link.' : 'Enter a YouTube video or playlist link.')
      return
    }
    setError('')
    setEmbedUrl(result)
    try { localStorage.setItem(key, result) } catch { /* Storage is optional. */ }
  }

  return <section className={`entertainment-app-card ${brand}-card`} aria-label={`${title} player`}>
    <div className="entertainment-app-heading">
      <span className={`brand-icon ${brand}-brand`}><BrandMark kind={brand}/></span>
      <h3>{title}</h3>
      <button className="entertainment-minimize" type="button" onClick={() => setMinimized(!minimized)} aria-expanded={!minimized} aria-label={`${minimized ? 'Restore' : 'Minimize'} ${title}`}>{minimized ? '+' : '−'}</button>
    </div>
    {!minimized && <>
      <form className="entertainment-link-form" onSubmit={(event) => { event.preventDefault(); loadPlayer() }}>
        <label className="visually-hidden" htmlFor={`${brand}-link`}>{title} link</label>
        <input id={`${brand}-link`} type="url" value={input} onChange={(event) => setInput(event.target.value)} placeholder={isSpotify ? 'Paste a Spotify link' : 'Paste a YouTube link'} />
        <button type="submit">Load</button>
      </form>
      {error && <p className="entertainment-error" role="alert">{error}</p>}
      {embedUrl ? <div className={`entertainment-player ${isSpotify ? 'spotify-player' : 'youtube-player'}`}>
        <iframe src={embedUrl} title={`${title} embedded player`} allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
      </div> : <p className="entertainment-hint">{isSpotify ? 'Load a song, playlist, album, or podcast to play it here.' : 'Load a video or playlist to watch it here.'}</p>}
      <a className={`entertainment-open-link ${brand}-open`} href={openUrl} target="_blank" rel="noopener noreferrer">Open {title} in a new tab ↗</a>
      {embedUrl && <><a className="entertainment-secondary-link" href={selectedExternalUrl(embedUrl, isSpotify)} target="_blank" rel="noopener noreferrer">Open selected link ↗</a>{!isSpotify && <p className="entertainment-hint">If a video does not allow embedding, open the selected link on YouTube.</p>}</>}
    </>}
  </section>
}

function WhatsAppCard() {
  const [phone, setPhone] = useState('')
  const [minimized, setMinimized] = useState(false)
  const digits = phone.replace(/\D/g, '')
  const chatUrl = digits.length >= 8 ? `https://wa.me/${digits}` : ''
  return <section className="entertainment-app-card whatsapp-card" aria-label="WhatsApp quick access">
    <div className="entertainment-app-heading">
      <span className="brand-icon whatsapp-brand"><BrandMark kind="whatsapp"/></span>
      <h3>WhatsApp</h3>
      <button className="entertainment-minimize" type="button" onClick={() => setMinimized(!minimized)} aria-expanded={!minimized} aria-label={`${minimized ? 'Restore' : 'Minimize'} WhatsApp`}>{minimized ? '+' : '−'}</button>
    </div>
    {!minimized && <>
      <p className="entertainment-hint">Open your chats using your own WhatsApp account.</p>
      <a className="entertainment-open-link whatsapp-open" href="https://web.whatsapp.com/" target="_blank" rel="noopener noreferrer">Open WhatsApp Web ↗</a>
      <div className="whatsapp-chat-form">
        <label htmlFor="whatsapp-phone">Start a chat by phone number</label>
        <input id="whatsapp-phone" type="tel" inputMode="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Country code + number" />
        <small>Include the country code; do not enter a plus sign or spaces if possible.</small>
        <a className={`whatsapp-chat-link ${chatUrl ? '' : 'is-disabled'}`} href={chatUrl || undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!chatUrl} onClick={(event) => { if (!chatUrl) event.preventDefault() }}>Start WhatsApp chat ↗</a>
      </div>
    </>}
  </section>
}

export default function EntertainmentCorner() {
  const [sectionMinimized, setSectionMinimized] = useState(false)
  return <aside className="entertainment-corner" aria-label="Entertainment and communication">
    <div className="entertainment-corner-heading">
      <div><span className="section-eyebrow">TAKE A BREAK · STAY CONNECTED</span><h2>Entertainment &amp; Communication</h2></div>
      <button type="button" className="entertainment-section-toggle" onClick={() => setSectionMinimized(!sectionMinimized)} aria-expanded={!sectionMinimized} aria-label={`${sectionMinimized ? 'Expand' : 'Collapse'} entertainment corner`}>{sectionMinimized ? '+' : '−'}</button>
    </div>
    {!sectionMinimized && <div className="entertainment-app-list"><PlayerCard kind="spotify"/><PlayerCard kind="youtube"/><WhatsAppCard/></div>}
  </aside>
}
