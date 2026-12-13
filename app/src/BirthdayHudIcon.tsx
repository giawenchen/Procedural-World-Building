type IconName = 'atlas' | 'otter' | 'card' | 'camera' | 'book' | 'water' | 'play' | 'pause' | 'replay' | 'close' | 'dive' | 'coast' | 'sun' | 'moon' | 'arrow' | 'live' | 'check'

/** White game-tool silhouettes. Inventory art comes from the actual scene models. */
export function HudIcon({ name }: { name: IconName }) {
  const paths: Record<IconName, React.ReactNode> = {
    atlas: <><path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2Zm6-2v16M15 5v16"/><path d="m5 12 3-3 4 4 4-4 3 2"/></>,
    otter: <path d="M3 10C.5 6 3 3 6 4c3-1 5 2 4 5l-.6 1.4c4-.7 7 .4 9 3.2l4 2.2-4.3.8C15 20 6 19 3.5 15L2 12Zm2-3a.8.8 0 1 0 1.6 0A.8.8 0 0 0 5 7Z" fill="currentColor" fillRule="evenodd" stroke="none"/>,
    card: <><path d="M2 5h20v14H2ZM2 6l10 7L22 6"/><path d="m2 19 7-7m13 7-7-7"/></>,
    camera: <><path d="M2 7h5l2-3h6l2 3h5v14H2Zm10 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z" fill="currentColor" fillRule="evenodd" stroke="none"/><circle cx="12" cy="14" r="3" strokeWidth="1.5"/></>,
    book: <><path d="M5 3h15v19H5Zm4 4v2h8V7Zm0 5v2h8v-2Zm0 5v2h5v-2Z" fill="currentColor" fillRule="evenodd" stroke="none"/><path d="M2 6h3M2 11h3M2 16h3M2 21h3" strokeWidth="2"/></>,
    water: <><path d="M2 10q3-4 6 0t6 0t8 0M2 16q3-4 6 0t6 0t8 0M6 4h12"/></>,
    play: <path d="m8 4 12 8L8 20Z" fill="currentColor" stroke="none"/>,
    pause: <><path d="M7 5v14M17 5v14" strokeWidth="3.5"/></>,
    replay: <><path d="M4 9a8 8 0 1 1 0 7M4 3v6h6"/><path d="M12 7v6l3 2"/></>,
    close: <path d="m6 6 12 12M6 18 18 6"/>,
    dive: <><path d="M2 5q3-3 6 0t6 0t8 0M12 9v12m-5-5 5 5 5-5"/></>,
    coast: <><path d="m2 15 6-9 7 9M8 6l2 3 2-1M2 19q5-3 10 0t10 0M17 4v9m-3-6 3-3 3 3"/></>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></>,
    moon: <path d="M18 16A9 9 0 0 1 9 3a9 9 0 1 0 12 12Z"/>,
    arrow: <path d="M3 12h17m-6-6 6 6-6 6"/>,
    live: <><rect x="2" y="6" width="13" height="12" rx="1"/><path d="m15 10 7-4v12l-7-4"/></>,
    check: <path d="m4 12 5 5L20 6"/>,
  }
  return <svg className="hud-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}
