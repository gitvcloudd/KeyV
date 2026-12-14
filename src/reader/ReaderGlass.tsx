// The red and green channels offset the live backdrop along x and y.
// A neutral centre keeps the distortion at the glass rim. The map is
// embedded so the same filter works in the standalone HTML.
const rimMap = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100">
  <defs>
    <linearGradient id="x">
      <stop stop-color="#280000"/><stop offset=".045" stop-color="#800000"/>
      <stop offset=".955" stop-color="#800000"/><stop offset="1" stop-color="#d80000"/>
    </linearGradient>
    <linearGradient id="y" x2="0" y2="1">
      <stop stop-color="#002800"/><stop offset=".065" stop-color="#008000"/>
      <stop offset=".935" stop-color="#008000"/><stop offset="1" stop-color="#00d800"/>
    </linearGradient>
  </defs>
  <rect width="100" height="100" fill="url(#x)"/>
  <rect width="100" height="100" fill="url(#y)" style="mix-blend-mode:screen"/>
</svg>`);

export function ReaderGlass() {
  return <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
    <defs>
      <filter id="keyv-glass-refraction" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feImage href={rimMap} width="100%" height="100%" preserveAspectRatio="none" result="rim" />
        <feDisplacementMap in="SourceGraphic" in2="rim" scale="12" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  </svg>;
}
