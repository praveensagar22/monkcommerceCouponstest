const Coupon = require('../models/Coupon');

// Create a new coupon
exports.createCoupon = async (req, res) => {
    try {
        const { type, details, expiration_date } = req.body;

        if (!type || !details) {
            return res.status(400).json({ message: 'Type and details are required' });
        }

        const coupon = new Coupon({
            type,
            details,
            expiration_date
        });

        await coupon.save();
        res.status(201).json(coupon);
    } catch (error) {
        console.log("dasfadf", error);

        res.status(500).json({ message: error.message });
    }
};

// Retrieve all coupons
exports.getAllCoupons = async (req, res) => {
    try {
        const coupons = await Coupon.find();
        res.status(200).json(coupons);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Retrieve a specific coupon by ID
exports.getCouponById = async (req, res) => {
    try {
        const coupon = await Coupon.findById(req.params.id);
        if (!coupon) {
            return res.status(404).json({ message: 'Coupon not found' });
        }
        res.status(200).json(coupon);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update a specific coupon by ID
exports.updateCoupon = async (req, res) => {
    try {
        const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!coupon) {
            return res.status(404).json({ message: 'Coupon not found' });
        }
        res.status(200).json(coupon);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete a specific coupon by ID
exports.deleteCoupon = async (req, res) => {
    try {
        const coupon = await Coupon.findByIdAndDelete(req.params.id);
        if (!coupon) {
            return res.status(404).json({ message: 'Coupon not found' });
        }
        res.status(200).json({ message: 'Coupon deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- Logic for applying and calculating discounts ---

const calculateDiscount = (coupon, cart) => {
    const { type, details } = coupon;
    let totalDiscount = 0;
    const cartTotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    if (type === 'cart-wise') {
        if (cartTotal > details.threshold) {
            totalDiscount = (cartTotal * details.discount) / 100;
        }
    } else if (type === 'product-wise') {
        const item = cart.items.find(i => i.product_id === details.product_id);
        if (item) {
            totalDiscount = (item.price * item.quantity * details.discount) / 100;
        }
    } else if (type === 'bxgy') {
        const { buy_products, get_products, repition_limit } = details;

        let availableBuyQty = 0;
        buy_products.forEach(bp => {
            const item = cart.items.find(i => i.product_id === bp.product_id);
            if (item) availableBuyQty += item.quantity;
        });

        // Use the first buy_product's quantity as the unit for "buy X"
        const requiredBuyQty = buy_products[0].quantity;
        const numApplications = Math.min(repition_limit || Infinity, Math.floor(availableBuyQty / requiredBuyQty));

        if (numApplications > 0) {
            get_products.forEach(gp => {
                const item = cart.items.find(i => i.product_id === gp.product_id);
                const freeQty = gp.quantity * numApplications;
                if (item) {
                    totalDiscount += item.price * Math.min(item.quantity, freeQty);
                }
            });
        }
    }

    return totalDiscount;
};

exports.getApplicableCoupons = async (req, res) => {
    try {
        const { cart } = req.body;

        if (!cart || !cart.items) {
            return res.status(400).json({ message: 'Cart is required' });
        }

        const coupons = await Coupon.find({ is_active: true });

        const applicableCoupons = coupons.map(coupon => {

            // Apply product-wise coupon only if cart has 1 product
            if (coupon.type === "product-wise" && cart.items.length !== 1) {
                return null;
            }

            let discount = calculateDiscount(coupon, cart);

            // round down to nearest 10
            discount = Math.floor(discount / 10) * 10;

            if (discount > 0) {
                return {
                    coupon_id: coupon._id,
                    type: coupon.type,
                    discount: discount
                };
            }

            return null;

        }).filter(c => c !== null);

        res.status(200).json({ applicable_coupons: applicableCoupons });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.applyCoupon = async (req, res) => {
    try {
        const { cart } = req.body;
        const coupon = await Coupon.findById(req.params.id);

        if (!coupon || !coupon.is_active) {
            return res.status(404).json({ message: 'Coupon not found or inactive' });
        }

        const discountCheck = calculateDiscount(coupon, cart);
        if (discountCheck === 0) {
            return res.status(400).json({ message: 'Coupon conditions not met' });
        }

        let totalDiscount = 0;

        const updatedItems = cart.items.map(item => ({
            ...item,
            total_discount: 0
        }));


        // CART WISE COUPON
        if (coupon.type === 'cart-wise') {

            const cartTotal = updatedItems.reduce(
                (sum, item) => sum + (item.price * item.quantity),
                0
            );

            totalDiscount = (cartTotal * coupon.details.discount) / 100;
        }


        // PRODUCT WISE COUPON
        else if (coupon.type === 'product-wise') {

            const item = updatedItems.find(
                i => i.product_id === coupon.details.product_id
            );

            if (item) {

                item.total_discount =
                    (item.price * item.quantity * coupon.details.discount) / 100;

                totalDiscount = item.total_discount;
            }
        }


        // BXGY COUPON
        else if (coupon.type === 'bxgy') {

            const { buy_products, get_products, repition_limit } = coupon.details;

            let totalBuyQty = 0;

            // Count BUY products in cart
            buy_products.forEach(bp => {
                const item = updatedItems.find(i => i.product_id === bp.product_id);
                if (item) {
                    totalBuyQty += item.quantity;
                }
            });

            const requiredBuyQty = buy_products[0].quantity;

            const applications = Math.min(
                repition_limit || Infinity,
                Math.floor(totalBuyQty / requiredBuyQty)
            );

            // Apply GET products
            get_products.forEach(gp => {

                const freeQty = gp.quantity * applications;

                let item = updatedItems.find(i => i.product_id === gp.product_id);

                if (item) {

                    // add free quantity
                    item.quantity += freeQty;

                    const discount = freeQty * item.price;

                    item.total_discount += discount;

                    totalDiscount += discount;

                } else {

                    // if free item not in cart, add it
                    updatedItems.push({
                        product_id: gp.product_id,
                        quantity: freeQty,
                        price: gp.price || 0,
                        total_discount: freeQty * (gp.price || 0)
                    });

                    totalDiscount += freeQty * (gp.price || 0);
                }
            });
        }


        const totalPrice = updatedItems.reduce(
            (sum, item) => sum + (item.price * item.quantity),
            0
        );


        res.status(200).json({
            updated_cart: {
                items: updatedItems,
                total_price: totalPrice,
                total_discount: totalDiscount,
                final_price: totalPrice - totalDiscount
            }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
