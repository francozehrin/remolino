import { AnimatePresence, motion } from 'motion/react'
import { cartCount, useCart } from '../lib/cart'
import { openCart, useOrderUi } from '../lib/order-ui'

/** Ícono del carrito en el header: vaso con bombilla + contador animado. */
export function CartButton() {
  const count = cartCount(useCart())
  const { bump } = useOrderUi()
  return (
    <button
      type="button"
      className="cart-btn"
      data-cart-target
      onClick={openCart}
      aria-label={count ? `Ver carrito: ${count} ${count === 1 ? 'producto' : 'productos'}` : 'Ver carrito (vacío)'}
    >
      <motion.svg
        key={bump}
        viewBox="0 0 24 24"
        aria-hidden="true"
        initial={bump ? { scale: 1, rotate: 0 } : false}
        animate={bump ? { scale: [1, 1.28, 0.92, 1], rotate: [0, -10, 6, 0] } : undefined}
        transition={{ duration: 0.55, ease: 'easeOut' }}
      >
        <path
          d="M6 8.5h12l-1.4 11.2a1.6 1.6 0 0 1-1.6 1.3H9a1.6 1.6 0 0 1-1.6-1.3zM5 8.5h14M13 8.5l2.2-5.5H18"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </motion.svg>
      <AnimatePresence>
        {count > 0 && (
          <motion.span
            className="cart-badge"
            aria-hidden="true"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 24 }}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={count}
                initial={{ y: '-90%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                exit={{ y: '90%', opacity: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                {count > 99 ? '99+' : count}
              </motion.span>
            </AnimatePresence>
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  )
}
