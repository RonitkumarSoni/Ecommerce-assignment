import { OrderStatus } from "@/models/Order";

export interface StatusTransition {
  to: OrderStatus;
  allowedRoles: Array<"USER" | "ADMIN">;
  requiresReason?: boolean;
}

// Single source of truth for the complete order state machine (Part E)
export const ALLOWED_TRANSITIONS: Record<OrderStatus, StatusTransition[]> = {
  PENDING: [
    { to: "CONFIRMED", allowedRoles: ["ADMIN"] },
    { to: "REJECTED", allowedRoles: ["ADMIN"], requiresReason: true },
    { to: "CANCELLED", allowedRoles: ["USER", "ADMIN"], requiresReason: true },
  ],
  CONFIRMED: [
    { to: "SHIPPED", allowedRoles: ["ADMIN"] },
    { to: "REJECTED", allowedRoles: ["ADMIN"], requiresReason: true },
    { to: "CANCELLED", allowedRoles: ["USER", "ADMIN"], requiresReason: true },
  ],
  SHIPPED: [
    { to: "DELIVERED", allowedRoles: ["ADMIN"] },
  ],
  DELIVERED: [
    { to: "RETURN_REQUESTED", allowedRoles: ["USER"], requiresReason: true },
  ],
  RETURN_REQUESTED: [
    { to: "RETURNED", allowedRoles: ["ADMIN"] },
    { to: "RETURN_REJECTED", allowedRoles: ["ADMIN"], requiresReason: true },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export function canTransition(
  from: OrderStatus,
  to: OrderStatus,
  role: "USER" | "ADMIN",
  deliveredAt?: Date
): { allowed: boolean; reason?: string } {
  const transitions = ALLOWED_TRANSITIONS[from] || [];
  const targetTransition = transitions.find((t) => t.to === to);

  if (!targetTransition) {
    return { allowed: false, reason: `Transition from ${from} to ${to} is not allowed.` };
  }

  if (!targetTransition.allowedRoles.includes(role)) {
    return { allowed: false, reason: `Role ${role} is not authorized to transition to ${to}.` };
  }

  // 7-day return window validation
  if (to === "RETURN_REQUESTED") {
    if (!deliveredAt) {
      return { allowed: false, reason: "Delivery date is missing for return request." };
    }
    const daysSinceDelivery = (Date.now() - new Date(deliveredAt).getTime()) / (1000 * 60 * 60 * 24);
    if (daysSinceDelivery > 7) {
      return { allowed: false, reason: "Return window expired (must be requested within 7 days of delivery)." };
    }
  }

  return { allowed: true };
}
