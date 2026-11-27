const baseUrl = new URL(import.meta.env.BASE_URL, document.baseURI)
export const assetUrl = (path) => new URL(path, baseUrl).href
export const priceFormat = new Intl.NumberFormat('ja-JP', {
  style: 'currency', currency: 'JPY',
})
export function Icon({ name, size = 20 }) {
  const paths = {
    heart: 'M20.8 4.9a5.3 5.3 0 0 0-7.5 0L12 6.2l-1.3-1.3a5.3 5.3 0 0 0-7.5 7.5L12 21l8.8-8.6a5.3 5.3 0 0 0 0-7.5Z',
    search: 'M20 20l-4.3-4.3M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
    bag: 'M5 8h14l1 13H4L5 8ZM9 10V6a3 3 0 0 1 6 0v4',
    check: 'm5 12 4 4L19 6',
    close: 'm6 6 12 12M18 6 6 18',
  }

  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.7"
      strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}

export function ProductImage({ image, lazy = false }) {
  const { src, alt, tile } = image
  return (
    <div className="product-image">
      <img
        src={assetUrl(src)}
        alt={alt}
        loading={lazy ? 'lazy' : 'eager'}
        className={tile ? 'product-image-tile' : undefined}
        style={tile ? {
          width: (tile.columns * 100) + '%',
          height: (tile.rows * 100) + '%',
          left: (-tile.column * 100) + '%',
          top: (-tile.row * 100) + '%',
        } : undefined}
      />
    </div>
  )
}
