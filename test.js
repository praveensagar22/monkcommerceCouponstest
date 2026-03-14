// POST /coupons

// type:cartwise
{
    "type": "cart-wise",
        "details": {
        "threshold": 100,
        "discount": 10
    }
}


// type:productwise
{
    "type": "product-wise",
        "details": {
        "product_id": 1,
        "discount": 20
    }
}


// type:bxgy
{
    "type": "bxgy", 
    "details": {
        "buy_products": [
            { "product_id": 1, "quantity": 3 },
            { "product_id": 2, "quantity": 3 }
        ], 
        "get_products": [
            { "product_id": 3, "quantity": 1 }
        ], 
        "repition_limit": 2
    }
}


// POST /applicable-coupons

{
  "cart": {
    "items": [
      { "product_id": 1, "quantity": 6, "price": 50 },
      { "product_id": 2, "quantity": 3, "price": 30 },
      { "product_id": 3, "quantity": 2, "price": 25 }
    ]
  }
}

// post 
{
  "cart": {
    "items": [
      { "product_id": 1, "quantity": 6, "price": 50 },
      { "product_id": 2, "quantity": 3, "price": 30 },
      { "product_id": 3, "quantity": 2, "price": 25 }
    ]
  }
}
