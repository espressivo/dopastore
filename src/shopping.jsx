import { Icon, priceFormat, ProductImage } from './store-ui.jsx'

export const cartKey = 'dopastore:cart'
export const maxQuantity = 99

export function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(cartKey) ?? '[]')
    if (!Array.isArray(saved)) return new Map()
    return new Map(saved.filter((entry) => Array.isArray(entry) &&
      typeof entry[0] === 'string' && Number.isInteger(entry[1]) && entry[1] > 0 && entry[1] <= maxQuantity))
  } catch {
    return new Map()
  }
}

function CartItems({ items, onChangeQuantity }) {
  return (
    <ul className="cart-items" aria-label="カートの商品">
      {items.map(({ product, quantity }) => (
        <li className="cart-item" key={product.id}>
          <ProductImage image={product.image} />
          <div className="cart-item-info">
            <p className="brand-name">{product.brand}</p>
            <h2>{product.name}</h2>
            <p className="cart-unit-price">{priceFormat.format(product.price)} / 点</p>
            {onChangeQuantity && (
              <div className="cart-item-controls">
                <div className="quantity-control" role="group" aria-label={product.name + 'の数量'}>
                  <button type="button" onClick={() => onChangeQuantity(product.id, -1)}
                    disabled={quantity === 1} aria-label={product.name + 'の数量を減らす'}>−</button>
                  <span aria-live="polite">{quantity}</span>
                  <button type="button" onClick={() => onChangeQuantity(product.id, 1)}
                    disabled={quantity >= maxQuantity} aria-label={product.name + 'の数量を増やす'}>+</button>
                </div>
                <button type="button" className="remove-item" onClick={() => onChangeQuantity(product.id, -quantity)}
                  aria-label={product.name + 'をカートから削除'}>削除</button>
              </div>
            )}
          </div>
          <div className="cart-item-amount">
            <p>{priceFormat.format(product.price * quantity)}</p>
            {!onChangeQuantity && <span>{quantity} 点</span>}
          </div>
        </li>
      ))}
    </ul>
  )
}

function PurchaseComplete({ receipt }) {
  return (
    <section className="purchase-complete" aria-labelledby="shopping-title">
      <div className="celebration-confetti" aria-hidden="true">
        {Array.from({ length: 20 }, (_, index) => <i key={index} />)}
      </div>
      <div className="celebration-copy">
        <div className="celebration-seal"><Icon name="check" size={48} /></div>
        <p className="celebration-label">DOPASTORE</p>
        <h1 id="shopping-title" tabIndex={-1}>購入完了！</h1>
        <p className="celebration-message">ショッピング体験をお楽しみいただき、ありがとうございます。</p>
        <p className="celebration-receipt">
          <span>{receipt.count} 点</span>
          <span>体験合計 <strong>{priceFormat.format(receipt.total)}</strong></span>
        </p>
        <p className="simulation-note">模擬購入が完了しました。料金は発生せず、商品は発送されません。</p>
        <a className="action" href="#catalog">商品一覧に戻る</a>
      </div>
    </section>
  )
}

export function ShoppingPage({ page, items, count, total, receipt, loading, error, onChangeQuantity, onPurchase }) {
  if (page === 'complete') return <PurchaseComplete receipt={receipt} />
  const checkout = page === 'checkout'

  return (
    <section className="shopping-page" aria-labelledby="shopping-title">
      <ol className="shopping-steps" aria-label="購入体験の進み具合">
        <li aria-current={checkout ? undefined : 'step'}>カート</li>
        <li aria-current={checkout ? 'step' : undefined}>購入内容の確認</li>
        <li>完了</li>
      </ol>
      <header className="shopping-heading">
        <h1 id="shopping-title" tabIndex={-1}>{checkout ? '購入内容の確認' : 'ショッピングカート'}</h1>
        {items.length > 0 && <p>{count} 点</p>}
      </header>

      {items.length > 0 ? (
        <div className="shopping-grid">
          <div>
            <CartItems items={items} onChangeQuantity={checkout ? undefined : onChangeQuantity} />
            <a className="shopping-back" href={checkout ? '#cart' : '#catalog'}>
              {checkout ? 'カートに戻る' : '商品一覧に戻る'}
            </a>
          </div>
          <section className="order-summary" aria-labelledby="summary-title">
            <h2 id="summary-title">{checkout ? '購入内容' : 'カートの合計'}</h2>
            <dl>
              <div><dt>商品点数</dt><dd>{count} 点</dd></div>
              <div className="order-total"><dt>体験合計</dt><dd>{priceFormat.format(total)}</dd></div>
            </dl>
            <p className="simulation-note">模擬購入です。お支払い・発送はありません。</p>
            {checkout
              ? <button className="action" type="button" onClick={onPurchase}>模擬購入を完了する</button>
              : <a className="action" href="#checkout">購入内容を確認する</a>}
          </section>
        </div>
      ) : (
        <div className="cart-empty">
          <Icon name="bag" size={36} />
          <p role="status">{loading ? '商品を読み込み中です。'
            : error ? '商品データを読み込めませんでした。'
              : 'カートに商品が入っていません。'}</p>
          <a className="action" href="#catalog">商品一覧へ</a>
        </div>
      )}
    </section>
  )
}
