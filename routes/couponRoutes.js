const express = require('express');
const router = express.Router();
const couponController = require('../controllers/couponController');

/**
 * @swagger
 * components:
 *   schemas:
 *     Coupon:
 *       type: object
 *       required:
 *         - type
 *         - details
 *       properties:
 *         id:
 *           type: string
 *           description: Auto-generated ID
 *         type:
 *           type: string
 *           enum: [cart-wise, product-wise, bxgy]
 *         details:
 *           type: object
 *           description: Coupon details specific to the type
 *         expiration_date:
 *           type: string
 *           format: date
 *         is_active:
 *           type: boolean
 */

/**
 * @swagger
 * /coupons:
 *   post:
 *     summary: Create a new coupon
 *     tags: [Coupons]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Coupon'
 *     responses:
 *       201:
 *         description: Coupon created
 *   get:
 *     summary: Retrieve all coupons
 *     tags: [Coupons]
 *     responses:
 *       200:
 *         description: List of coupons
 */
router.post('/coupons', couponController.createCoupon);
router.get('/coupons', couponController.getAllCoupons);

/**
 * @swagger
 * /coupons/{id}:
 *   get:
 *     summary: Get a coupon by ID
 *     tags: [Coupons]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Coupon data
 *   put:
 *     summary: Update a coupon
 *     tags: [Coupons]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Coupon'
 *     responses:
 *       200:
 *         description: Coupon updated
 *   delete:
 *     summary: Delete a coupon
 *     tags: [Coupons]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Coupon deleted
 */
router.get('/coupons/:id', couponController.getCouponById);
router.put('/coupons/:id', couponController.updateCoupon);
router.delete('/coupons/:id', couponController.deleteCoupon);

/**
 * @swagger
 * /applicable-coupons:
 *   post:
 *     summary: Fetch all applicable coupons for a cart
 *     tags: [Cart Logic]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               cart:
 *                 type: object
 *     responses:
 *       200:
 *         description: Applicable coupons list
 */
router.post('/applicable-coupons', couponController.getApplicableCoupons);

/**
 * @swagger
 * /apply-coupon/{id}:
 *   post:
 *     summary: Apply a specific coupon to a cart
 *     tags: [Cart Logic]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               cart:
 *                 type: object
 *     responses:
 *       200:
 *         description: Updated cart with discounts
 */
router.post('/apply-coupon/:id', couponController.applyCoupon);

module.exports = router;
