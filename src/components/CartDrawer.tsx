import { AnimatePresence, motion } from 'motion/react'
import { useId, type CSSProperties } from 'react'
import { ORDER_CONFIG } from '../config'
import { cupSources, findDrink, formatPrice } from '../data/drinks'
import { describeConfig } from '../data/options'
import { cartCount, cartSubtotal, lineTotal, removeItem, setQty, useCart, type CartItem } from '../lib/cart'
import { closeCart, openCustomize, useOrderUi } from '../lib/order-ui'
import { navigate } from '../lib/router'
import { CloseButton, Drawer } from './Drawer'
import { LiquidButton } from './LiquidButton'
import { QtyStepper } from './QtyStepper'

function Row({ item }: { item: CartItem }) {
  const d = findDrink(item.drinkId)
  if (!d) return null
  const edit = () =>
    openCustomize({
      drinkId: d.id,
      editKey: item.key,
      qty: item.qty,
      init: { size: item.size, milk: item.milk, shot: item.shot, sweet: item.sweet, ice: item.ice, note: item.note },
    })
  return (
    <motion.li
      layout
      className="cart-row"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 40, transition: { duration: 0.22 } }}
      transition={{ type: 'spring', stiffness: 320, damping: 32 }}
    >
      <span className="cart-thumb" style={{ '--thumb-bg': d.colors.bg } as CSSProperties}>
        <img src={cupSources(d).thumb} alt="" width={57} height={110} />
      </span>
      <div className="cart-info">
        <p className="cart-name">{d.name}</p>
        <p className="cart-opts">{describeConfig(item)}</p>
        {item.note && <p className="cart-note">“{item.note}”</p>}
        <div className="cart-actions">
          <QtyStepper size="sm" value={item.qty} onChange={(n) => setQty(item.key, n)} label={`Cantidad de ${d.name}`} />
          <button type="button" className="text-btn" onClick={edit} aria-label={`Editar ${d.name}`}>
            Editar
          </button>
          <button type="button" className="text-btn" onClick={() => removeItem(item.key)} aria-label={`Eliminar ${d.name}`}>
            Eliminar
          </button>
        </div>
      </div>
      <p className="cart-price">{formatPrice(lineTotal(item))}</p>
    </motion.li>
  )
}

export function CartDrawer() {
  const { cartOpen } = useOrderUi()
  const items = useCart()
  const titleId = useId()
  const count = cartCount(items)
  const subtotal = cartSubtotal(items)
  const missing = ORDER_CONFIG.freeDeliveryFrom - subtotal

  const checkout = () => {
    closeCart()
    navigate('/pedido')
  }

  return (
    <Drawer open={cartOpen} onClose={closeCart} labelledBy={titleId} className="drawer-cart">
      <div className="cart-head">
        <h2 id={titleId} className="cart-title" tabIndex={-1} data-autofocus>
          Tu pedido
          {count > 0 && <span className="cart-title-n">{count}</span>}
        </h2>
        <CloseButton onClick={closeCart} label="Cerrar carrito" />
      </div>

      {items.length === 0 ? (
        <div className="cart-empty">
          <svg viewBox="0 0 64 64" aria-hidden="true" className="cart-empty-icon">
            <path d="M16 22h32l-4 34a3 3 0 0 1-3 2H23a3 3 0 0 1-3-2z M14 22h36 M36 22l6-14h6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
          </svg>
          <p className="cart-empty-title">Tu carrito está vacío</p>
          <p>Elegí un vaso de la carta y armalo a tu gusto.</p>
          <LiquidButton href="/carta" onClick={closeCart}>
            Ver la carta
          </LiquidButton>
        </div>
      ) : (
        <>
          <ul className="cart-list" aria-label="Productos">
            <AnimatePresence initial={false}>
              {items.map((i) => (
                <Row key={i.key} item={i} />
              ))}
            </AnimatePresence>
          </ul>
          <div className="cart-foot">
            <p className="cart-sub">
              <span>Subtotal</span>
              <strong>{formatPrice(subtotal)}</strong>
            </p>
            <p className="cart-hint">
              {missing > 0
                ? `Delivery gratis sumando ${formatPrice(missing)} más.`
                : '¡Tenés delivery gratis!'}
            </p>
            <LiquidButton onClick={checkout} className="cart-go">
              Finalizar pedido
            </LiquidButton>
          </div>
        </>
      )}
    </Drawer>
  )
}
