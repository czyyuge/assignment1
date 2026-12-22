/**
 * Returns a fresh product catalogue for each session or test.
 * Product ids are strings because readline gives us string input.
 */
export function createProducts () {
  return [
    {
      id: '1',
      name: 'Apple',
      description: 'A crisp red apple',
      price: 3.5,
      quantityAvailable: 10
    },
    {
      id: '2',
      name: 'Banana',
      description: 'A ripe yellow banana',
      price: 2.25,
      quantityAvailable: 5
    },
    {
      id: '3',
      name: 'Orange',
      description: 'A sweet orange',
      price: 4,
      quantityAvailable: 8
    }
  ]
}

/** Finds a product by its id, or returns undefined when it does not exist. */
export function findProduct (products, productId) {
  return products.find((product) => product.id === productId)
}
