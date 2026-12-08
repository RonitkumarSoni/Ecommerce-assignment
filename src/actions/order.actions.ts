"use server";

import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { Cart } from "@/models/Cart";
import { Order, OrderStatus } from "@/models/Order";
import { RevenueEntry } from "@/models/RevenueEntry";
import { canTransition } from "@/lib/order-status";
import { revalidatePath } from "next/cache";

export async function placeOrderAction(shippingAddress: {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, message: "Authentication required to place an order." };
  }

  await connectToDatabase();

  // 1. Fetch user's cart from database (database cart is source of truth)
  const cart = await Cart.findOne({ user: session.user.id }).populate("items.product");
  if (!cart || cart.items.length === 0) {
    return { success: false, message: "Your cart is empty." };
  }

  // 2. Validate all products exist, are active, and have sufficient stock
  let subtotal = 0;
  const orderItems = [];

  for (const item of cart.items) {
    const prod = item.product as any;
    if (!prod || !prod.isActive) {
      return { success: false, message: `Product "${prod?.name || "Item"}" is no longer available.` };
    }
    if (prod.stock < item.quantity) {
      return {
        success: false,
        message: `Insufficient stock for "${prod.name}". Available: ${prod.stock}, in cart: ${item.quantity}.`,
      };
    }

    subtotal += prod.price * item.quantity;
    orderItems.push({
      product: prod._id,
      name: prod.name,
      image: prod.image || prod.images?.[0] || "",
      price: prod.price,
      variant: item.variant || "",
      quantity: item.quantity,
    });
  }

  const shippingFee = subtotal > 1000 ? 0 : 50;
  const total = subtotal + shippingFee;
  const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

  // 3. Create Order
  const order = await Order.create({
    orderNumber,
    user: session.user.id,
    items: orderItems,
    shippingAddress,
    subtotal,
    shippingFee,
    total,
    paymentMethod: "COD",
    status: "PENDING",
    statusHistory: [
      {
        status: "PENDING",
        changedBy: session.user.id,
        role: session.user.role || "USER",
        note: "Order placed successfully by customer via COD.",
        changedAt: new Date(),
      },
    ],
  });

  // 4. Decrease product stocks
  for (const item of cart.items) {
    await Product.findByIdAndUpdate(item.product._id, {
      $inc: { stock: -item.quantity },
    });
  }

  // 5. Clear user database cart
  cart.items = [];
  await cart.save();

  revalidatePath("/products");
  revalidatePath("/orders");
  revalidatePath("/admin");
  revalidatePath("/admin/orders");

  return { success: true, orderId: order._id.toString() };
}

export async function updateOrderStatusAction(
  orderId: string,
  newStatus: OrderStatus,
  note?: string
) {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, message: "Unauthorized" };
  }

  await connectToDatabase();
  const order = await Order.findById(orderId);
  if (!order) {
    return { success: false, message: "Order not found" };
  }

  const userRole = (session.user.role as "USER" | "ADMIN") || "USER";

  // Check ownership if user is not admin
  if (userRole === "USER" && order.user.toString() !== session.user.id) {
    return { success: false, message: "Forbidden" };
  }

  // State machine transition validation
  const transitionCheck = canTransition(order.status, newStatus, userRole, order.deliveredAt);
  if (!transitionCheck.allowed) {
    return { success: false, message: transitionCheck.reason || "Invalid status transition" };
  }

  const previousStatus = order.status;
  order.status = newStatus;

  if (newStatus === "DELIVERED") {
    order.deliveredAt = new Date();
    // G2. Ledger entry for SALE on delivery
    await RevenueEntry.create({
      order: order._id,
      type: "SALE",
      amount: order.total,
    });
  }

  if (newStatus === "RETURNED") {
    // G2. Ledger entry for REFUND on return approval
    await RevenueEntry.create({
      order: order._id,
      type: "REFUND",
      amount: -order.total,
    });
  }

  // Stock restoration rules: CANCELLED, REJECTED, RETURNED
  if (
    ["CANCELLED", "REJECTED", "RETURNED"].includes(newStatus) &&
    !["CANCELLED", "REJECTED", "RETURNED"].includes(previousStatus)
  ) {
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity },
      });
    }
  }

  order.statusHistory.push({
    status: newStatus,
    changedBy: session.user.id,
    role: userRole,
    note: note || `Status updated from ${previousStatus} to ${newStatus}.`,
    changedAt: new Date(),
  });

  await order.save();

  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/orders");
  revalidatePath("/admin");

  return { success: true, message: `Order status updated to ${newStatus}` };
}
