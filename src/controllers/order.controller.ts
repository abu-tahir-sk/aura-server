import { Request, Response, NextFunction } from "express";
import Order from "../models/order.model";
import Product from "../models/product.model";
import ApiError from "../utils/apiError";
import catchAsync from "../utils/catchAsync";

export const createOrder = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { items, shippingAddress, paymentMethod } = req.body;
    const userId = req.user?._id;

    if (!items || items.length === 0) {
      return next(new ApiError(400, "Order must contain at least one item."));
    }

    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product);

      if (!product) {
        return next(new ApiError(404, `Product not found: ${item.product}`));
      }

      if (product.stock < item.quantity) {
        return next(
          new ApiError(400, `Insufficient stock for: ${product.name}`)
        );
      }

      totalAmount += product.price * item.quantity;
      orderItems.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price,
      });

      product.stock -= item.quantity;
      await product.save();
    }

    const newOrder = await Order.create({
      user: userId,
      items: orderItems,
      totalAmount,
      shippingAddress,
      paymentMethod: paymentMethod || "COD",
    });

    res.status(201).json({
      success: true,
      data: newOrder,
    });
  }
);

export const getMyOrders = catchAsync(async (req: Request, res: Response) => {
  const orders = await Order.find({ user: req.user?._id })
    .sort("-createdAt")
    .populate("items.product", "name images slug");

  res.status(200).json({
    success: true,
    results: orders.length,
    data: orders,
  });
});

export const getAllOrders = catchAsync(async (req: Request, res: Response) => {
  const orders = await Order.find()
    .sort("-createdAt")
    .populate("user", "name email");
  res.status(200).json({
    success: true,
    results: orders.length,
    data: orders,
  });
});

export const updateOrderStatus = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return next(new ApiError(404, "Order not found"));
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  }
);
