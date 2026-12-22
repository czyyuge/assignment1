# Command Line Shopping Cart

A small text-based shopping cart system built for BTH012 Assignment 1. The application runs in Node.js and uses the built-in `node:readline` module for user input.

## Run the application

```bash
npm install
npm start
```

Enter a product id and a quantity to add an item to the cart. The running cart total is shown after each successful addition. Enter `checkout` to complete the order and reduce the available stock, or `quit` to exit without changing stock.

## Run the tests

```bash
npm run tests
```

`npm test` is also available for Vitest with its normal interactive test runner. The suite contains 23 tests in `test/cart.test.js` and `test/cli.test.js`.

## Run with Docker

```bash
docker build --no-cache -t assignment1 . && docker run --rm -it assignment1
```

The `Dockerfile` clones this public repository, then runs `node src/index.js`. No extra npm packages are needed at runtime; all project dependencies are development tools from the course template.

## Project structure

- `src/products.js` — initial product catalogue and product lookup
- `src/cart.js` — cart rules: adding items, totals, and checkout
- `src/cli.js` — command-line loop
- `src/index.js` — entry point and readline wiring
- `src/askQuestion.js` — readline helper provided by the template
- `test/cart.test.js` — unit tests for the shopping rules
- `test/cli.test.js` — tests for the command-line loop
- `docs/design-document.pdf` — 1–2 page solution design document
- `docs/design-document.docx` — editable source for the design document

## Design assumptions

- Product ids are strings because readline returns strings.
- Quantities must be positive whole numbers.
- Adding the same product again merges it into one cart item.
- Adding an item does not reduce available stock; a successful checkout does.
- Stock is kept in memory for the session and resets when the program starts.
- Amounts are rounded to two decimal places.
- A successful checkout ends the session. An empty-cart checkout reports an error and continues.
