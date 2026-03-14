# Coupons Management API

A RESTful API to manage and apply various discount coupons (cart-wise, product-wise, and BxGy) for an e-commerce platform.

## Setup Instructions

1.  **Clone the repository**.
2.  **Install dependencies**:
    ```bash
    npm install
    ```
3.  **Configure environment variables**:
    Create a `.env` file in the root directory:
    ```
    PORT=3000
    MONGODB_URI=mongodb://localhost:27017/coupons_db
    ```
4.  **Run the server**:
    ```bash
    npm start
    ```
5.  **Access API Documentation**:
    Visit `http://localhost:3000/api-docs` to interact with the API via Swagger.

## Coupon Types and Use Cases

### 1. Cart-wise Coupons
Applied to the entire cart if the total amount exceeds a threshold.
- **Implemented Case**: X% discount on total cart value if cart total > Y.
- **Constraint**: Only one cart-wise coupon can be applied (by choosing it manually).

### 2. Product-wise Coupons
Applied to specific products in the cart.
- **Implemented Case**: X% discount on a specific product ID.
- **Assumptions**: The discount is applied to the individual product's total (price * quantity).

### 3. BxGy Coupons (Buy X, Get Y)
Buy a set number of products from a group and get another set free.
- **Implemented Case**: Support for multiple "buy" products and "get" products with a repetition limit.
- **Logic**: 
  - If a cart has enough "buy" products, the "get" products are identified.
  - If they exist in the cart, their price is discounted.
  - If they don't have enough in the cart, the system "adds" them conceptually to the cart for free (up to the limit).

## Potential Use Cases & Edge Cases

### Considered/Implemented:
- **Repetition Limits**: Ensuring BxGy doesn't apply infinitely.
- **Expiration**: Coupons have an `expiration_date` and `is_active` flag.
- **Product Overlap**: Handling scenarios where multiple products in the cart could trigger different coupons.

### Unimplemented / For Future:
- **Coupon Stacking**: Currently, the system shows all applicable coupons individually. Stacking multiple coupons on one cart requires more complex conflict resolution logic.
- **User-Specific Coupons**: Limit coupons to specific user IDs or first-time buyers.
- **Category-wise Coupons**: Applying discounts to entire categories of products.
- **Minimum Purchase Quantity**: Product-wise coupons that only activate if a minimum quantity of that product is bought.

## Assumptions & Limitations

- **Assumptions**: 
  - Cart item objects always include `product_id`, `quantity`, and `price`.
  - For BxGy, the "required quantity" is taken from the first item in the `buy_products` list (assuming they all require the same 'X' quantity for the deal).
- **Limitations**:
  - The BxGy logic assumes the products to be "received free" are already known by the system or present in the cart to get their price.
  - No complex front-end; interaction is purely via REST API.

## Folder Structure
- `config/`: Configuration for DB and Swagger.
- `controllers/`: Core business logic for coupons.
- `models/`: Mongoose schemas.
- `routes/`: Express route definitions with Swagger JSDoc.
- `app.js`: Entry point.
