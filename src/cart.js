import { findProduct } from './products.js'

/** Rounds an amount to two decimal places to avoid floating point noise. */
function roundToCents (amount) {
  return Math.round((amount + Number.EPSILON) * 100) / 100
}

/**
 * Adds a product to the cart. A repeated product is merged into its
 * existing cart item. Throws when the product or quantity is invalid,
 * or when the combined quantity would be more than the available stock.
 * Adding to the cart never changes quantityAvailable.
 */
export function addToCart (products, cart, productId, quantity) {
  const product = findProduct(products, productId)

  if (!product) {
    throw new Error(`Product with id "${productId}" does not exist`)
  }

  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error('Quantity must be a positive whole number')
  }

  const existingItem = cart.find((item) => item.productId === productId)
  const newQuantity = (existingItem ? existingItem.quantity : 0) + quantity

  if (newQuantity > product.quantityAvailable) {
    throw new Error(`Only ${product.quantityAvailable} of ${product.name} available`)
  }

  if (existingItem) {
    existingItem.quantity = newQuantity
    existingItem.totalPrice = roundToCents(newQuantity * product.price)
    return existingItem
  }

  const item = {
    productId,
    quantity,
    totalPrice: roundToCents(product.price * quantity)
  }

  cart.push(item)
  return item
}

/** Returns the total cost of all items currently in the cart. */
export function calculateTotal (cart) {
  const total = cart.reduce((sum, item) => sum + item.totalPrice, 0)
  return roundToCents(total)
}

/**
 * Completes an order by returning its total and reducing the available
 * quantity of every product in the cart. The cart is not cleared because
 * the session ends after a successful checkout.
 */
export function checkout (products, cart) {
  if (cart.length === 0) {
    throw new Error('Cart is empty')
  }

  const total = calculateTotal(cart)

  for (const item of cart) {
    const product = findProduct(products, item.productId)
    product.quantityAvailable -= item.quantity
  }

  return total
}
