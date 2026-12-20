const initialData = {
  activeRole: 'business_manager',
  customer: { name: 'Yara Khaled', email: 'yara@example.test', joined: '2026-04-12' },
  businesses: [
    { id: 1, name: 'Greenway Market', sector: 'supermarket', address: '14 Garden Street, Cairo', latitude: 30.0444, longitude: 31.2357, erpConnected: true, verified: true, commissionRate: 10 },
    { id: 2, name: 'Olive & Grain Bakery', sector: 'bakery', address: '8 Cedar Lane, Cairo', latitude: 30.0522, longitude: 31.2248, erpConnected: false, verified: true, commissionRate: 8 },
    { id: 3, name: 'Harvest Table Kitchen', sector: 'restaurant', address: '22 Orchard Road, Cairo', latitude: 30.0331, longitude: 31.2420, erpConnected: false, verified: true, commissionRate: 10 },
    { id: 4, name: 'New Roots Grocers', sector: 'supermarket', address: '5 Meadow Square, Cairo', latitude: 30.0610, longitude: 31.2300, erpConnected: false, verified: false, commissionRate: 10 }
  ],
  charities: [
    { id: 1, name: 'Cairo Community Pantry', address: '4 Kindness Street', latitude: 30.0478, longitude: 31.2321, active: true, acceptsChilled: true, dailyCapacityKg: 180 },
    { id: 2, name: 'Open Table Foundation', address: '12 Unity Avenue', latitude: 30.0380, longitude: 31.2502, active: true, acceptsChilled: true, dailyCapacityKg: 120 },
    { id: 3, name: 'Neighbourhood Food Circle', address: '3 Hope Lane', latitude: 30.0575, longitude: 31.2180, active: true, acceptsChilled: false, dailyCapacityKg: 70 }
  ],
  collectors: [
    { id: 1, name: 'Samir Fawzy', latitude: 30.046, longitude: 31.23, active: true },
    { id: 2, name: 'Dina Maher', latitude: 30.057, longitude: 31.22, active: true }
  ],
  inventory: [
    { id: 1, businessId: 1, name: 'Harvest vegetable boxes', foodType: 'prepared_food', storageType: 'chilled', quantity: 24, unit: 'box', unitPrice: 6, expiryDate: '2026-12-21', avgDailySales: 4, riskScore: 96, source: 'erp', storageOk: true, coolingOk: true, hoursOut: 1 },
    { id: 2, businessId: 1, name: 'Raw seafood selection', foodType: 'raw_seafood', storageType: 'chilled', quantity: 9, unit: 'pack', unitPrice: 15, expiryDate: '2026-12-20', avgDailySales: 3, riskScore: 100, source: 'erp', storageOk: true, coolingOk: true, hoursOut: 1 },
    { id: 3, businessId: 1, name: 'Fresh dairy bundles', foodType: 'dairy', storageType: 'chilled', quantity: 14, unit: 'bundle', unitPrice: 8, expiryDate: '2026-12-22', avgDailySales: 6, riskScore: 86, source: 'erp', storageOk: true, coolingOk: true, hoursOut: 1 },
    { id: 4, businessId: 1, name: 'Garden salad bowls', foodType: 'prepared_food', storageType: 'chilled', quantity: 10, unit: 'bowl', unitPrice: 7, expiryDate: '2026-12-22', avgDailySales: 5, riskScore: 78, source: 'erp', storageOk: true, coolingOk: true, hoursOut: 1 },
    { id: 5, businessId: 1, name: 'Seasonal fruit crates', foodType: 'produce', storageType: 'ambient', quantity: 7, unit: 'crate', unitPrice: 12, expiryDate: '2026-12-24', avgDailySales: 4, riskScore: 73, source: 'erp', storageOk: true, coolingOk: true, hoursOut: 0 },
    { id: 6, businessId: 1, name: 'Wholegrain rolls', foodType: 'baked_goods', storageType: 'ambient', quantity: 2, unit: 'bag', unitPrice: 4, expiryDate: '2026-12-22', avgDailySales: 2, riskScore: 70, source: 'erp', storageOk: true, coolingOk: true, hoursOut: 0 },
    { id: 7, businessId: 1, name: 'Pantry staples', foodType: 'dry_goods', storageType: 'ambient', quantity: 40, unit: 'pack', unitPrice: 5, expiryDate: '2027-01-09', avgDailySales: 9, riskScore: 32, source: 'erp', storageOk: true, coolingOk: true, hoursOut: 0 },
    { id: 8, businessId: 2, name: 'Evening pastry surprise bag', foodType: 'baked_goods', storageType: 'ambient', quantity: 8, unit: 'bag', unitPrice: 12, expiryDate: '2026-12-21', avgDailySales: 5, riskScore: 82, source: 'pos_upload', storageOk: true, coolingOk: true, hoursOut: 0 },
    { id: 9, businessId: 3, name: 'Harvest soup and bread bag', foodType: 'prepared_food', storageType: 'chilled', quantity: 6, unit: 'bag', unitPrice: 16, expiryDate: '2026-12-21', avgDailySales: 3, riskScore: 76, source: 'pos_upload', storageOk: true, coolingOk: true, hoursOut: 1 },
    { id: 10, businessId: 3, name: 'Prepared lentil bowls', foodType: 'prepared_food', storageType: 'chilled', quantity: 11, unit: 'bowl', unitPrice: 10, expiryDate: '2026-12-22', avgDailySales: 4, riskScore: 84, source: 'pos_upload', storageOk: true, coolingOk: true, hoursOut: 1 },
    { id: 11, businessId: 3, name: 'Community meal boxes', foodType: 'prepared_food', storageType: 'chilled', quantity: 18, unit: 'box', unitPrice: 8, expiryDate: '2026-12-23', avgDailySales: 5, riskScore: 79, source: 'pos_upload', storageOk: true, coolingOk: true, hoursOut: 1 }
  ],
  surplus: [
    { id: 1, itemId: 1, riskScore: 96, quantity: 24, status: 'donated', action: 'donate', detectedAt: '2026-12-20T08:10:00Z' },
    { id: 2, itemId: 2, riskScore: 100, quantity: 9, status: 'composted', action: 'compost', detectedAt: '2026-12-20T08:15:00Z' },
    { id: 3, itemId: 3, riskScore: 86, quantity: 14, status: 'detected', action: null, detectedAt: '2026-12-20T09:00:00Z' },
    { id: 4, itemId: 4, riskScore: 78, quantity: 10, status: 'detected', action: null, detectedAt: '2026-12-20T09:05:00Z' },
    { id: 5, itemId: 5, riskScore: 73, quantity: 7, status: 'listed', action: 'discount', detectedAt: '2026-12-20T09:10:00Z' },
    { id: 6, itemId: 8, riskScore: 82, quantity: 8, status: 'listed', action: 'discount', detectedAt: '2026-12-20T09:25:00Z' },
    { id: 7, itemId: 9, riskScore: 76, quantity: 6, status: 'detected', action: null, detectedAt: '2026-12-20T09:45:00Z' },
    { id: 8, itemId: 10, riskScore: 84, quantity: 11, status: 'donated', action: 'donate', detectedAt: '2026-12-20T10:00:00Z' },
    { id: 9, itemId: 11, riskScore: 79, quantity: 18, status: 'donated', action: 'donate', detectedAt: '2026-12-20T10:15:00Z' }
  ],
  listings: [
    { id: 1, surplusId: 5, businessId: 1, title: 'Seasonal fruit crate', kind: 'surprise_bag', category: 'supermarket', originalPrice: 12, discountedPrice: 6, quantityAvailable: 4, pickupStart: '2026-12-20T15:00', pickupEnd: '2026-12-20T19:00', status: 'active', distanceKm: 1.2, description: 'A colourful mix of ripe seasonal fruit, ready for a second home.' },
    { id: 2, surplusId: 6, businessId: 2, title: 'Evening pastry bag', kind: 'surprise_bag', category: 'bakery', originalPrice: 12, discountedPrice: 6, quantityAvailable: 5, pickupStart: '2026-12-20T16:00', pickupEnd: '2026-12-20T20:00', status: 'active', distanceKm: 0.8, description: 'A lovely end-of-day selection of pastries and baked treats.' },
    { id: 3, surplusId: 7, businessId: 3, title: 'Harvest soup & bread', kind: 'surprise_bag', category: 'restaurant', originalPrice: 16, discountedPrice: 8, quantityAvailable: 3, pickupStart: '2026-12-20T17:00', pickupEnd: '2026-12-20T20:00', status: 'active', distanceKm: 2.4, description: 'A warming seasonal soup with fresh bread from the kitchen.' },
    { id: 4, surplusId: 9, businessId: 1, title: 'Green pantry ingredients', kind: 'raw_ingredients', category: 'supermarket', originalPrice: 10, discountedPrice: 5, quantityAvailable: 2, pickupStart: '2026-12-20T15:00', pickupEnd: '2026-12-20T18:00', status: 'active', distanceKm: 3.1, description: 'Good ingredients for a wholesome meal at home.' }
  ],
  orders: [
    { id: 101, listingId: 1, customer: 'Yara Khaled', quantity: 1, totalAmount: 6, status: 'reserved', pickupCode: 'DEMO42', paid: true, lockExpiresAt: Date.now() + 15 * 60 * 1000, createdAt: '2026-12-20T09:30:00Z', commissionAmount: 0.6, merchantNet: 5.4 },
    { id: 102, listingId: 1, customer: 'Yara Khaled', quantity: 2, totalAmount: 12, status: 'completed', pickupCode: 'GHT527', paid: true, createdAt: '2026-12-18T12:15:00Z', commissionAmount: 1.2, merchantNet: 10.8 },
    { id: 103, listingId: 3, customer: 'Mina Adel', quantity: 1, totalAmount: 8, status: 'expired', pickupCode: 'K4Z8PJ', paid: false, createdAt: '2026-12-19T13:15:00Z', commissionAmount: 0, merchantNet: 0 }
  ],
  donations: [
    { id: 201, itemId: 1, requestedBy: 'Omar Nabil', safetyResult: 'passed', storageOk: true, coolingOk: true, safetyReason: '', status: 'matching', createdAt: '2026-12-20T08:10:00Z',
      matches: [{ charityId: 1, status: 'pending', rank: 1 }, { charityId: 2, status: 'pending', rank: 2 }, { charityId: 3, status: 'pending', rank: 3 }], taskId: null },
    { id: 202, itemId: 2, requestedBy: 'Omar Nabil', safetyResult: 'failed', storageOk: true, coolingOk: true, safetyReason: 'raw_seafood cannot be donated', status: 'rejected', createdAt: '2026-12-20T08:15:00Z', matches: [], taskId: null },
    { id: 203, itemId: 10, requestedBy: 'Karim Adel', safetyResult: 'passed', storageOk: true, coolingOk: true, safetyReason: '', status: 'delivered-awaiting-confirmation', createdAt: '2026-12-19T10:00:00Z',
      matches: [{ charityId: 1, status: 'accepted', rank: 1 }], taskId: 301 },
    { id: 204, itemId: 3, requestedBy: 'Omar Nabil', safetyResult: 'passed', storageOk: true, coolingOk: true, safetyReason: '', status: 'matching', createdAt: '2026-12-20T11:00:00Z',
      matches: [{ charityId: 1, status: 'pending', rank: 1 }, { charityId: 2, status: 'pending', rank: 2 }, { charityId: 3, status: 'pending', rank: 3 }], taskId: null },
    { id: 205, itemId: 11, requestedBy: 'Karim Adel', safetyResult: 'passed', storageOk: true, coolingOk: true, safetyReason: '', status: 'delivered', createdAt: '2026-12-19T15:00:00Z',
      matches: [{ charityId: 1, status: 'rejected', rank: 1 }, { charityId: 2, status: 'accepted', rank: 2 }], taskId: 303 }
  ],
  tasks: [
    { id: 301, donationId: 203, collectorId: 1, businessId: 3, status: 'delivered', qualityResult: 'fit', notes: 'Fresh and safely packed.', weightKg: 18, gps: { latitude: 30.046, longitude: 31.23 }, acceptedAt: '2026-12-19T10:20:00Z', pickedUpAt: '2026-12-19T11:00:00Z', deliveredAt: '2026-12-19T12:00:00Z' },
    { id: 302, donationId: 204, collectorId: 1, businessId: 1, status: 'assigned', qualityResult: null, notes: '', weightKg: null, gps: null, acceptedAt: null, pickedUpAt: null, deliveredAt: null },
    { id: 303, donationId: 205, collectorId: 2, businessId: 3, status: 'delivered', qualityResult: 'fit', notes: 'Donation handed over.', weightKg: 16, gps: { latitude: 30.0331, longitude: 31.242 }, acceptedAt: '2026-12-19T15:15:00Z', pickedUpAt: '2026-12-19T15:45:00Z', deliveredAt: '2026-12-19T16:30:00Z' }
  ],
  waste: [
    { id: 401, surplusId: 2, plant: 'Nile Valley Organics', reason: 'safety_failed', weightKg: 9, recordedAt: '2026-12-20T08:16:00Z' }
  ],
  impacts: [
    { id: 501, businessId: 2, sourceType: 'order', sourceId: 98, mealsSaved: 8, lossesAvoided: 24, bagsSold: 4, revenue: 24, recycledWeightKg: 0, verified: true, recordedAt: '2026-12-14T12:00:00Z' },
    { id: 502, businessId: 2, sourceType: 'order', sourceId: 99, mealsSaved: 6, lossesAvoided: 18, bagsSold: 3, revenue: 18, recycledWeightKg: 0, verified: true, recordedAt: '2026-12-15T12:00:00Z' },
    { id: 503, businessId: 1, sourceType: 'pickup_task', sourceId: 296, mealsSaved: 45, lossesAvoided: 144, bagsSold: 0, revenue: 0, recycledWeightKg: 0, verified: true, recordedAt: '2026-12-16T12:00:00Z' },
    { id: 504, businessId: 3, sourceType: 'order', sourceId: 100, mealsSaved: 10, lossesAvoided: 30, bagsSold: 5, revenue: 40, recycledWeightKg: 0, verified: true, recordedAt: '2026-12-17T12:00:00Z' },
    { id: 505, businessId: 1, sourceType: 'waste', sourceId: 401, mealsSaved: 0, lossesAvoided: 0, bagsSold: 0, revenue: 0, recycledWeightKg: 9, verified: true, recordedAt: '2026-12-18T12:00:00Z' },
    { id: 506, businessId: 2, sourceType: 'order', sourceId: 102, mealsSaved: 4, lossesAvoided: 12, bagsSold: 2, revenue: 12, recycledWeightKg: 0, verified: true, recordedAt: '2026-12-19T12:00:00Z' },
    { id: 507, businessId: 3, sourceType: 'pickup_task', sourceId: 301, mealsSaved: 45, lossesAvoided: 110, bagsSold: 0, revenue: 0, recycledWeightKg: 0, verified: false, recordedAt: '2026-12-20T12:00:00Z' }
  ],
  notifications: [
    { id: 601, role: 'business_manager', title: 'Critical surplus detected', body: 'Harvest vegetable boxes passed the Safety Gate. Cairo Community Pantry has been notified.', read: false, time: '10 min ago' },
    { id: 602, role: 'charity_rep', title: 'Donation request', body: 'Harvest vegetable boxes are waiting for your response.', read: false, time: '12 min ago' },
    { id: 603, role: 'collector', title: 'Pickup task assigned', body: 'A new donation pickup is ready to review.', read: false, time: '18 min ago' },
    { id: 604, role: 'system_admin', title: 'Delivery needs verification', body: 'A delivered donation is waiting for incident closure.', read: false, time: 'Yesterday' },
    { id: 605, role: 'customer', title: 'Your order is reserved', body: 'Your fruit bag is paid and waiting for pickup. Code DEMO42.', read: false, time: 'Today' }
  ],
  nextIds: { listing: 10, order: 104, donation: 206, task: 304, waste: 402, impact: 508, surplus: 10, item: 12, notification: 606 }
};

window.NEMAData = {
  initialData,
  cloneInitialData: () => JSON.parse(JSON.stringify(initialData))
};
