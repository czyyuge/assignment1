import { describe, expect, it } from 'vitest'
import { addToCart, calculateTotal, checkout } from '../src/cart.js'
import { createProducts, findProduct } from '../src/products.js'

describe('createProducts', () => {
  it('returns a fresh product catalogue with the required properties', () => {
    const products = createProducts()
    const otherProducts = createProducts()

    expect(products).not.toBe(otherProducts)
    expect(products).toHaveLength(3)

    for (const product of products) {
      expect(product).toEqual(expect.objectContaining({
        id: expect.any(String),
        name: expect.any(String),
        description: expect.any(String),
        price: expect.any(Number),
        quantityAvailable: expect.any(Number)
      }))
    }
  })
})

describe('findProduct', () => {
  it('finds a product by id and returns undefined for an unknown id', () => {
    const products = createProducts()

    expect(findProduct(products, '1')).toMatchObject({ id: '1', name: 'Apple' })
    expect(findProduct(products, '999')).toBeUndefined()
  })
})

describe('addToCart', () => {
  it('adds a new product with the correct productId, quantity and totalPrice', () => {
    const products = createProducts()
    const cart = []

    const item = addToCart(products, cart, '1', 2)

    expect(item).toEqual({ productId: '1', quantity: 2, totalPrice: 7 })
    expect(cart).toEqual([{ productId: '1', quantity: 2, totalPrice: 7 }])
  })

  it('adds a second, different product to the cart', () => {
    const products = createProducts()
    const cart = []

    addToCart(products, cart, '1', 2)
    addToCart(products, cart, '2', 1)

    expect(cart).toHaveLength(2)
    expect(cart[1]).toEqual({ productId: '2', quantity: 1, totalPrice: 2.25 })
  })

  it('merges the quantity when the same product is added again', () => {
    const products = createProducts()
    const cart = []

    addToCart(products, cart, '1', 2)
    addToCart(products, cart, '1', 1)

    expect(cart).toEqual([{ productId: '1', quantity: 3, totalPrice: 10.5 }])
  })

  it('throws when the product id does not exist', () => {
    const products = createProducts()
    const cart = []

    expect(() => addToCart(products, cart, '999', 1)).toThrow(/does not exist/)
    expect(cart).toEqual([])
    expect(findProduct(products, '1').quantityAvailable).toBe(10)
  })

  it('throws when the requested quantity is greater than the available stock', () => {
    const products = createProducts()
    const cart = []

    expect(() => addToCart(products, cart, '1', 11)).toThrow(/Only 10 of Apple available/)
    expect(cart).toEqual([])
  })

  it('throws when the quantity is not a positive whole number', () => {
    const products = createProducts()
    const cart = []

    expect(() => addToCart(products, cart, '1', 0)).toThrow(/positive whole number/)
    expect(() => addToCart(products, cart, '1', -2)).toThrow(/positive whole number/)
    expect(() => addToCart(products, cart, '1', 1.5)).toThrow(/positive whole number/)
    expect(cart).toEqual([])
  })

  it('throws when the quantity in the cart plus the new quantity exceeds the available stock', () => {
    const products = createProducts()
    const cart = []

    addToCart(products, cart, '1', 8)

    expect(() => addToCart(products, cart, '1', 3)).toThrow(/Only 10 of Apple available/)
    expect(cart).toEqual([{ productId: '1', quantity: 8, totalPrice: 28 }])
  })

  it('does not reduce quantityAvailable when a product is added', () => {
    const products = createProducts()
    const cart = []

    addToCart(products, cart, '1', 2)

    expect(findProduct(products, '1').quantityAvailable).toBe(10)
  })

  it('rounds the item total price to two decimal places', () => {
    const products = [{
      id: 'x',
      name: 'Candy',
      description: 'A small sweet',
      price: 0.1,
      quantityAvailable: 5
    }]
    const cart = []

    addToCart(products, cart, 'x', 3)

    expect(cart[0].totalPrice).toBe(0.3)
  })
})

describe('calculateTotal', () => {
  it('returns 0 for an empty cart', () => {
    expect(calculateTotal([])).toBe(0)
  })

  it('returns the sum of all cart item total prices', () => {
    const products = createProducts()
    const cart = []

    addToCart(products, cart, '1', 2)
    addToCart(products, cart, '2', 1)

    expect(calculateTotal(cart)).toBe(9.25)
  })

  it('rounds the total to two decimal places', () => {
    const cart = [
      { productId: 'a', quantity: 1, totalPrice: 0.1 },
      { productId: 'b', quantity: 1, totalPrice: 0.2 }
    ]

    expect(calculateTotal(cart)).toBe(0.3)
  })
})

describe('checkout', () => {
  it('throws when the cart is empty and leaves stock unchanged', () => {
    const products = createProducts()
    const stockBefore = products.map((product) => product.quantityAvailable)

    expect(() => checkout(products, [])).toThrow(/Cart is empty/)
    expect(products.map((product) => product.quantityAvailable)).toEqual(stockBefore)
  })

  it('returns the total price of the cart', () => {
    const products = createProducts()
    const cart = []

    addToCart(products, cart, '1', 2)
    addToCart(products, cart, '2', 1)

    expect(checkout(products, cart)).toBe(9.25)
  })

  it('decreases quantityAvailable for every product in the cart', () => {
    const products = createProducts()
    const cart = []

    addToCart(products, cart, '1', 2)
    addToCart(products, cart, '2', 1)
    checkout(products, cart)

    expect(findProduct(products, '1').quantityAvailable).toBe(8)
    expect(findProduct(products, '2').quantityAvailable).toBe(4)
  })

  it('leaves quantityAvailable unchanged for products that are not in the cart', () => {
    const products = createProducts()
    const cart = []

    addToCart(products, cart, '1', 2)
    checkout(products, cart)

    expect(findProduct(products, '2').quantityAvailable).toBe(5)
    expect(findProduct(products, '3').quantityAvailable).toBe(8)
  })
})
