import { addToCart, calculateTotal, checkout } from './cart.js'
import { findProduct } from './products.js'

function formatPrice (price) {
  return price.toFixed(2)
}

/**
 * Runs the command-line shopping session.
 * The ask and log functions are injected so tests can run without readline.
 */
export async function runCli ({ products, ask, log = console.log }) {
  log('Products:')

  for (const product of products) {
    log(`${product.id}. ${product.name} - ${formatPrice(product.price)} - ${product.quantityAvailable} available`)
  }

  const cart = []

  while (true) {
    const answer = (await ask("Enter product id (or 'checkout', 'quit'): ")).trim()
    const command = answer.toLowerCase()

    if (command === 'quit') {
      log('Goodbye!')
      return
    }

    if (command === 'checkout') {
      try {
        const total = checkout(products, cart)
        log(`Checkout complete. Total: ${formatPrice(total)}`)
        log('Updated stock:')

        for (const product of products) {
          log(`  ${product.name}: ${product.quantityAvailable}`)
        }

        return
      } catch (error) {
        log(error.message)
        continue
      }
    }

    const product = findProduct(products, answer)

    if (!product) {
      log(`Product with id "${answer}" does not exist`)
      continue
    }

    const quantityAnswer = await ask(`Quantity of ${product.name}: `)
    const quantity = Number(quantityAnswer)

    try {
      addToCart(products, cart, answer, quantity)
      log(`Added ${quantity} x ${product.name}. Cart total: ${formatPrice(calculateTotal(cart))}`)
    } catch (error) {
      log(error.message)
    }
  }
}
