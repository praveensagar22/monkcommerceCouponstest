const mongoose = require('mongoose');

const CouponSchema = new mongoose.Schema({
    type: {
        type: String,
        required: true,
        enum: ['cart-wise', 'product-wise', 'bxgy']
    },
    details: {
        // threshold, discount for cart-wise
        // product_id, discount for product-wise
        // buy_products, get_products, repition_limit for bxgy
        type: mongoose.Schema.Types.Mixed,
        required: true
    },
    expiration_date: {
        type: Date
    },
    is_active: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Coupon', CouponSchema);
