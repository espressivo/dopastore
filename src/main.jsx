import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'

const baseUrl = new URL(import.meta.env.BASE_URL, document.baseURI)
const assetUrl = (path) => new URL(path, baseUrl).href
const priceFormat = new Intl.NumberFormat('ja-JP', {
  style: 'currency', currency: 'JPY',
})
const favoritesKey = 'dopastore:favorites'
const sortOptions = [
  ['recommended', 'おすすめ順'],
  ['price-asc', '価格が低い順'],
  ['price-desc', '価格が高い順'],
]

function Icon({ name, size = 20 }) {
  const paths = {
    heart: 'M20.8 4.9a5.3 5.3 0 0 0-7.5 0L12 6.2l-1.3-1.3a5.3 5.3 0 0 0-7.5 7.5L12 21l8.8-8.6a5.3 5.3 0 0 0 0-7.5Z',
    search: 'M20 20l-4.3-4.3M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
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

function Logo() {
  return <><span className="logo-mark" aria-hidden="true" />DOPASTORE<span className="logo-period" aria-hidden="true">.</span></>
}

function readFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(favoritesKey) ?? '[]')
    return new Set(Array.isArray(saved) ? saved.filter((id) => typeof id === 'string') : [])
  } catch {
    return new Set()
  }
}

function ProductImage({ image, lazy = false }) {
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

function ProductCard({ product, saved, onToggle, onOpen, lazy }) {
  return (
    <article className="product-card">
      <ProductImage image={product.image} lazy={lazy} />
      <div className="product-summary">
        <p className="brand-name">{product.brand}</p>
        <h3>
          <button type="button" className="product-link" onClick={onOpen}>{product.name}</button>
        </h3>
        <p className="price">{priceFormat.format(product.price)}</p>
      </div>
      <button type="button" className="icon-button favorite-button" aria-pressed={saved}
        aria-label={product.name + "のお気に入り"} onClick={onToggle}>
        <Icon name="heart" />
      </button>
    </article>
  )
}

function ProductDialog({ product, category, saved, onToggle, onClose }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    if (product && !dialogRef.current.open) dialogRef.current.showModal()
  }, [product])

  return (
    <dialog ref={dialogRef} className="product-dialog" aria-labelledby="detail-title"
      onClose={onClose}>
      {product && (
        <div className="dialog-layout">
          <ProductImage image={product.image} />
          <div className="dialog-copy">
            <button type="button" className="icon-button dialog-close" aria-label="閉じる"
              onClick={() => dialogRef.current.close()}>
              <Icon name="close" />
            </button>
            <p className="brand-name">{product.brand} / {category}</p>
            <h2 id="detail-title">{product.name}</h2>
            <p className="price">{priceFormat.format(product.price)}</p>
            <p>{product.description}</p>
            <button type="button" className="action dialog-save" aria-pressed={saved} onClick={onToggle}>
              <Icon name="heart" />
              {saved ? 'お気に入りに追加済み' : 'お気に入りに追加'}
            </button>
          </div>
        </div>
      )}
    </dialog>
  )
}

function App() {
  const [catalog, setCatalog] = useState(null)
  const [error, setError] = useState(false)
  const [request, setRequest] = useState(0)
  const [category, setCategory] = useState('')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('recommended')
  const [onlyFavorites, setOnlyFavorites] = useState(false)
  const [favorites, setFavorites] = useState(readFavorites)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadCatalog() {
      try {
        const response = await fetch(assetUrl('catalog.json'), { signal: controller.signal })
        if (!response.ok) throw new Error('Catalog request failed')
        const data = await response.json()
        if (!Array.isArray(data.categories) || !Array.isArray(data.products)) {
          throw new Error('Invalid catalog format')
        }
        if (!controller.signal.aborted) setCatalog(data)
      } catch {
        if (!controller.signal.aborted) setError(true)
      }
    }

    loadCatalog()
    return () => controller.abort()
  }, [request])

  useEffect(() => {
    try {
      localStorage.setItem(favoritesKey, JSON.stringify([...favorites]))
    } catch {
      // Keep favorites available for the current visit when storage is unavailable.
    }
  }, [favorites])

  const categories = catalog?.categories ?? []
  const categoryLabels = new Map(categories.map(({ id, label }) => [id, label]))
  const products = catalog?.products ?? []
  const featured = products.find(({ id }) => id === catalog?.featured?.productId)
  const favoriteCount = products.filter(({ id }) => favorites.has(id)).length
  const terms = query.trim().normalize('NFKC').toLowerCase().split(/\s+/u).filter(Boolean)
  const visibleProducts = products.filter((product) => {
    if (category && product.categoryId !== category) return false
    if (onlyFavorites && !favorites.has(product.id)) return false

    const searchable = [product.name, product.brand, categoryLabels.get(product.categoryId), product.description]
      .join(' ').normalize('NFKC').toLowerCase()
    return terms.every((term) => searchable.includes(term))
  })
  if (sort === 'price-asc') visibleProducts.sort((a, b) => a.price - b.price)
  if (sort === 'price-desc') visibleProducts.sort((a, b) => b.price - a.price)

  function toggleFavorite(id) {
    setFavorites((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function resetFilters(favoritesOnly = false) {
    setOnlyFavorites(favoritesOnly)
    setCategory('')
    setQuery('')
  }

  return (
    <>
      <a href="#catalog" className="skip-link">商品一覧へ移動</a>
      <header className="page-header" id="top">
        <div className="wrap header-inner">
          <a href="#top" className="logo" aria-label="DOPASTORE ページ先頭"><Logo /></a>
          <nav className="header-nav" aria-label="メインナビゲーション">
            <a href="#catalog" className="catalog-nav" onClick={() => resetFilters()}>商品一覧</a>
            <a href="#catalog" className="favorites-nav" onClick={() => resetFilters(true)}
              aria-current={onlyFavorites ? 'location' : undefined}>
              <Icon name="heart" size={19} />
              <span>お気に入り</span>
              <span className="favorite-count">{favoriteCount}</span>
            </a>
          </nav>
        </div>
      </header>

      <main className="wrap">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="hero-kicker"><span aria-hidden="true" />ウィンドウショッピング・ストア</p>
            <h1 id="hero-title">欲しい、を<br />楽しもう。</h1>
            <p className="hero-intro">見つける楽しさ、選ぶときめき。<br />気になるものを、好きなだけ眺めよう。</p>
            <a className="action hero-action" href="#catalog" onClick={() => resetFilters()}>商品を見る</a>
          </div>
          {featured && (
            <div className="hero-visual">
              <img src={assetUrl(catalog.featured.image)} alt={catalog.featured.alt} />
              <button type="button" className="feature-caption" onClick={() => setSelected(featured)}>
                <span>ピックアップ</span>
                <strong>{featured.name}</strong>
              </button>
            </div>
          )}
        </section>

        <section className="catalog" id="catalog" tabIndex={-1} aria-labelledby="catalog-title">
          <div className="catalog-heading">
            <h2 id="catalog-title">{onlyFavorites ? 'お気に入り' : '商品一覧'}</h2>
            {catalog && <p className="results-count" role="status">{visibleProducts.length} 件</p>}
          </div>

          {catalog ? (
            <>
              <div className="toolbar">
                <div className="categories" role="group" aria-label="カテゴリーで絞り込む">
                  {[{ id: '', label: 'すべて' }, ...categories].map(({ id, label }) => (
                    <button key={id} type="button" className="filter"
                      aria-pressed={category === id} onClick={() => setCategory(id)}>
                      {label}
                    </button>
                  ))}
                </div>
                <div className="query-controls">
                  <label className="search">
                    <Icon name="search" size={18} />
                    <input type="search" aria-label="商品を検索" placeholder="商品を検索"
                      value={query} onChange={(event) => setQuery(event.target.value)} />
                  </label>
                  <div className="sort">
                    <select aria-label="商品の並び順" value={sort} onChange={(event) => setSort(event.target.value)}>
                      {sortOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {visibleProducts.length ? (
                <div className="product-grid">
                  {visibleProducts.map((product, index) => (
                    <ProductCard key={product.id} product={product} saved={favorites.has(product.id)}
                      onToggle={() => toggleFavorite(product.id)} onOpen={() => setSelected(product)}
                      lazy={index >= 3} />
                  ))}
                </div>
              ) : (
                <div className="catalog-message">
                  <p>{onlyFavorites && favoriteCount === 0 ? 'お気に入りの商品はまだありません。' : '条件に合う商品が見つかりませんでした。'}</p>
                  <button className="action" type="button" onClick={() => resetFilters()}>すべての商品を見る</button>
                </div>
              )}
            </>
          ) : (
            <div className="catalog-message">
              {error ? (
                <>
                  <p role="alert">商品データを読み込めませんでした。</p>
                  <button className="action" type="button" onClick={() => {
                    setError(false)
                    setRequest((previous) => previous + 1)
                  }}>再読み込み</button>
                </>
              ) : <p role="status">商品を読み込み中です。</p>}
            </div>
          )}
        </section>
      </main>

      <footer className="page-footer">
        <div className="wrap footer-inner">
          <a href="#top" className="logo" aria-label="DOPASTORE ページ先頭"><Logo /></a>
          <p>模擬ショッピングストアです。商品・価格は架空です。</p>
        </div>
      </footer>

      <ProductDialog product={selected} category={categoryLabels.get(selected?.categoryId)}
        saved={favorites.has(selected?.id)} onToggle={() => toggleFavorite(selected.id)}
        onClose={() => setSelected(null)} />
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
