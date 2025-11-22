import { create } from 'zustand';
import { apiCall } from '../utils/api';

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  unitOfMeasure: string;
  stockByLocation: Record<string, number>;
  reorderPoint?: number;
  reorderQuantity?: number;
}

export interface Receipt {
  id: string;
  supplier: string;
  date: string;
  status: 'draft' | 'waiting' | 'ready' | 'done' | 'canceled';
  items: { productId: string; quantity: number }[];
  warehouse: string;
}

export interface Delivery {
  id: string;
  customer: string;
  date: string;
  status: 'draft' | 'waiting' | 'ready' | 'done' | 'canceled';
  items: { productId: string; quantity: number }[];
  warehouse: string;
}

export interface Transfer {
  id: string;
  fromLocation: string;
  toLocation: string;
  date: string;
  status: 'draft' | 'waiting' | 'ready' | 'done' | 'canceled';
  items: { productId: string; quantity: number }[];
}

export interface Adjustment {
  id: string;
  location: string;
  date: string;
  reason: string;
  items: { productId: string; countedQty: number; systemQty: number; difference: number }[];
}

export interface MoveHistoryEntry {
  id: string;
  date: string;
  type: 'receipt' | 'delivery' | 'transfer' | 'adjustment';
  productId: string;
  quantity: number;
  location: string;
  reference: string;
}

export interface Warehouse {
  id: string;
  name: string;
  address: string;
  isActive: boolean;
}

interface InventoryState {
  products: Product[];
  receipts: Receipt[];
  deliveries: Delivery[];
  transfers: Transfer[];
  adjustments: Adjustment[];
  moveHistory: MoveHistoryEntry[];
  warehouses: Warehouse[];
  isLoading: boolean;
  
  loadAllData: () => Promise<void>;
  syncProducts: () => Promise<void>;
  syncReceipts: () => Promise<void>;
  syncDeliveries: () => Promise<void>;
  syncTransfers: () => Promise<void>;
  syncAdjustments: () => Promise<void>;
  syncMoveHistory: () => Promise<void>;
  syncWarehouses: () => Promise<void>;
  
  addProduct: (product: Product) => Promise<void>;
  updateProduct: (id: string, product: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  
  addReceipt: (receipt: Receipt) => Promise<void>;
  updateReceipt: (id: string, receipt: Partial<Receipt>) => Promise<void>;
  validateReceipt: (id: string) => Promise<void>;
  
  addDelivery: (delivery: Delivery) => Promise<void>;
  updateDelivery: (id: string, delivery: Partial<Delivery>) => Promise<void>;
  validateDelivery: (id: string) => Promise<void>;
  
  addTransfer: (transfer: Transfer) => Promise<void>;
  updateTransfer: (id: string, transfer: Partial<Transfer>) => Promise<void>;
  validateTransfer: (id: string) => Promise<void>;
  
  addAdjustment: (adjustment: Adjustment) => Promise<void>;
  
  addWarehouse: (warehouse: Warehouse) => Promise<void>;
  updateWarehouse: (id: string, warehouse: Partial<Warehouse>) => Promise<void>;
}

// Mock data for initial setup
const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Steel Rods',
    sku: 'STL-001',
    category: 'Raw Materials',
    unitOfMeasure: 'kg',
    stockByLocation: { 'Main Warehouse': 150, 'Production Floor': 50 },
    reorderPoint: 100,
    reorderQuantity: 200,
  },
  {
    id: '2',
    name: 'Office Chair',
    sku: 'FRN-001',
    category: 'Furniture',
    unitOfMeasure: 'units',
    stockByLocation: { 'Main Warehouse': 25 },
    reorderPoint: 10,
    reorderQuantity: 50,
  },
  {
    id: '3',
    name: 'Laptop Battery',
    sku: 'ELC-001',
    category: 'Electronics',
    unitOfMeasure: 'units',
    stockByLocation: { 'Main Warehouse': 5 },
    reorderPoint: 20,
    reorderQuantity: 100,
  },
];

const mockWarehouses: Warehouse[] = [
  { id: '1', name: 'Main Warehouse', address: '123 Industrial Ave', isActive: true },
  { id: '2', name: 'Production Floor', address: '123 Industrial Ave - Building B', isActive: true },
];

export const useInventory = create<InventoryState>((set, get) => ({
  products: [],
  receipts: [],
  deliveries: [],
  transfers: [],
  adjustments: [],
  moveHistory: [],
  warehouses: [],
  isLoading: false,

  loadAllData: async () => {
    set({ isLoading: true });
    try {
      await Promise.all([
        get().syncProducts(),
        get().syncReceipts(),
        get().syncDeliveries(),
        get().syncTransfers(),
        get().syncAdjustments(),
        get().syncMoveHistory(),
        get().syncWarehouses(),
      ]);
    } catch (error) {
      console.log('Error loading data:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  syncProducts: async () => {
    try {
      const { products } = await apiCall('/products');
      // Initialize with mock data if empty
      if (!products || products.length === 0) {
        set({ products: mockProducts });
        await apiCall('/products', {
          method: 'POST',
          body: JSON.stringify({ products: mockProducts }),
        });
      } else {
        set({ products });
      }
    } catch (error) {
      console.log('Error syncing products:', error);
      set({ products: mockProducts });
    }
  },

  syncReceipts: async () => {
    try {
      const { receipts } = await apiCall('/receipts');
      set({ receipts: receipts || [] });
    } catch (error) {
      console.log('Error syncing receipts:', error);
    }
  },

  syncDeliveries: async () => {
    try {
      const { deliveries } = await apiCall('/deliveries');
      set({ deliveries: deliveries || [] });
    } catch (error) {
      console.log('Error syncing deliveries:', error);
    }
  },

  syncTransfers: async () => {
    try {
      const { transfers } = await apiCall('/transfers');
      set({ transfers: transfers || [] });
    } catch (error) {
      console.log('Error syncing transfers:', error);
    }
  },

  syncAdjustments: async () => {
    try {
      const { adjustments } = await apiCall('/adjustments');
      set({ adjustments: adjustments || [] });
    } catch (error) {
      console.log('Error syncing adjustments:', error);
    }
  },

  syncMoveHistory: async () => {
    try {
      const { moveHistory } = await apiCall('/move-history');
      set({ moveHistory: moveHistory || [] });
    } catch (error) {
      console.log('Error syncing move history:', error);
    }
  },

  syncWarehouses: async () => {
    try {
      const { warehouses } = await apiCall('/warehouses');
      // Initialize with mock data if empty
      if (!warehouses || warehouses.length === 0) {
        set({ warehouses: mockWarehouses });
        await apiCall('/warehouses', {
          method: 'POST',
          body: JSON.stringify({ warehouses: mockWarehouses }),
        });
      } else {
        set({ warehouses });
      }
    } catch (error) {
      console.log('Error syncing warehouses:', error);
      set({ warehouses: mockWarehouses });
    }
  },

  addProduct: async (product) => {
    const newProducts = [...get().products, product];
    set({ products: newProducts });
    await apiCall('/products', {
      method: 'POST',
      body: JSON.stringify({ products: newProducts }),
    });
  },
  
  updateProduct: async (id, product) => {
    const newProducts = get().products.map((p) => (p.id === id ? { ...p, ...product } : p));
    set({ products: newProducts });
    await apiCall('/products', {
      method: 'POST',
      body: JSON.stringify({ products: newProducts }),
    });
  },
  
  deleteProduct: async (id) => {
    const newProducts = get().products.filter((p) => p.id !== id);
    set({ products: newProducts });
    await apiCall('/products', {
      method: 'POST',
      body: JSON.stringify({ products: newProducts }),
    });
  },

  addReceipt: async (receipt) => {
    const newReceipts = [...get().receipts, receipt];
    set({ receipts: newReceipts });
    await apiCall('/receipts', {
      method: 'POST',
      body: JSON.stringify({ receipts: newReceipts }),
    });
  },
  
  updateReceipt: async (id, receipt) => {
    const newReceipts = get().receipts.map((r) => (r.id === id ? { ...r, ...receipt } : r));
    set({ receipts: newReceipts });
    await apiCall('/receipts', {
      method: 'POST',
      body: JSON.stringify({ receipts: newReceipts }),
    });
  },

  validateReceipt: async (id) => {
    const state = get();
    const receipt = state.receipts.find((r) => r.id === id);
    if (!receipt) return;

    // Update product stock
    const updatedProducts = state.products.map((p) => {
      const item = receipt.items.find((i) => i.productId === p.id);
      if (item) {
        const newStock = { ...p.stockByLocation };
        newStock[receipt.warehouse] = (newStock[receipt.warehouse] || 0) + item.quantity;
        return { ...p, stockByLocation: newStock };
      }
      return p;
    });

    // Add to move history
    const newMoves: MoveHistoryEntry[] = receipt.items.map((item) => ({
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      type: 'receipt',
      productId: item.productId,
      quantity: item.quantity,
      location: receipt.warehouse,
      reference: `Receipt ${receipt.id}`,
    }));

    const updatedReceipts = state.receipts.map((r) => (r.id === id ? { ...r, status: 'done' as const } : r));
    const updatedHistory = [...state.moveHistory, ...newMoves];

    set({
      products: updatedProducts,
      receipts: updatedReceipts,
      moveHistory: updatedHistory,
    });

    // Sync to backend
    await Promise.all([
      apiCall('/products', {
        method: 'POST',
        body: JSON.stringify({ products: updatedProducts }),
      }),
      apiCall('/receipts', {
        method: 'POST',
        body: JSON.stringify({ receipts: updatedReceipts }),
      }),
      apiCall('/move-history', {
        method: 'POST',
        body: JSON.stringify({ moveHistory: updatedHistory }),
      }),
    ]);
  },

  addDelivery: async (delivery) => {
    const newDeliveries = [...get().deliveries, delivery];
    set({ deliveries: newDeliveries });
    await apiCall('/deliveries', {
      method: 'POST',
      body: JSON.stringify({ deliveries: newDeliveries }),
    });
  },
  
  updateDelivery: async (id, delivery) => {
    const newDeliveries = get().deliveries.map((d) => (d.id === id ? { ...d, ...delivery } : d));
    set({ deliveries: newDeliveries });
    await apiCall('/deliveries', {
      method: 'POST',
      body: JSON.stringify({ deliveries: newDeliveries }),
    });
  },

  validateDelivery: async (id) => {
    const state = get();
    const delivery = state.deliveries.find((d) => d.id === id);
    if (!delivery) return;

    // Update product stock
    const updatedProducts = state.products.map((p) => {
      const item = delivery.items.find((i) => i.productId === p.id);
      if (item) {
        const newStock = { ...p.stockByLocation };
        newStock[delivery.warehouse] = Math.max(0, (newStock[delivery.warehouse] || 0) - item.quantity);
        return { ...p, stockByLocation: newStock };
      }
      return p;
    });

    // Add to move history
    const newMoves: MoveHistoryEntry[] = delivery.items.map((item) => ({
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      type: 'delivery',
      productId: item.productId,
      quantity: -item.quantity,
      location: delivery.warehouse,
      reference: `Delivery ${delivery.id}`,
    }));

    const updatedDeliveries = state.deliveries.map((d) => (d.id === id ? { ...d, status: 'done' as const } : d));
    const updatedHistory = [...state.moveHistory, ...newMoves];

    set({
      products: updatedProducts,
      deliveries: updatedDeliveries,
      moveHistory: updatedHistory,
    });

    // Sync to backend
    await Promise.all([
      apiCall('/products', {
        method: 'POST',
        body: JSON.stringify({ products: updatedProducts }),
      }),
      apiCall('/deliveries', {
        method: 'POST',
        body: JSON.stringify({ deliveries: updatedDeliveries }),
      }),
      apiCall('/move-history', {
        method: 'POST',
        body: JSON.stringify({ moveHistory: updatedHistory }),
      }),
    ]);
  },

  addTransfer: async (transfer) => {
    const newTransfers = [...get().transfers, transfer];
    set({ transfers: newTransfers });
    await apiCall('/transfers', {
      method: 'POST',
      body: JSON.stringify({ transfers: newTransfers }),
    });
  },
  
  updateTransfer: async (id, transfer) => {
    const newTransfers = get().transfers.map((t) => (t.id === id ? { ...t, ...transfer } : t));
    set({ transfers: newTransfers });
    await apiCall('/transfers', {
      method: 'POST',
      body: JSON.stringify({ transfers: newTransfers }),
    });
  },

  validateTransfer: async (id) => {
    const state = get();
    const transfer = state.transfers.find((t) => t.id === id);
    if (!transfer) return;

    // Update product stock
    const updatedProducts = state.products.map((p) => {
      const item = transfer.items.find((i) => i.productId === p.id);
      if (item) {
        const newStock = { ...p.stockByLocation };
        newStock[transfer.fromLocation] = Math.max(0, (newStock[transfer.fromLocation] || 0) - item.quantity);
        newStock[transfer.toLocation] = (newStock[transfer.toLocation] || 0) + item.quantity;
        return { ...p, stockByLocation: newStock };
      }
      return p;
    });

    // Add to move history
    const newMoves: MoveHistoryEntry[] = transfer.items.flatMap((item) => [
      {
        id: Math.random().toString(36).substr(2, 9),
        date: new Date().toISOString(),
        type: 'transfer' as const,
        productId: item.productId,
        quantity: -item.quantity,
        location: transfer.fromLocation,
        reference: `Transfer ${transfer.id}`,
      },
      {
        id: Math.random().toString(36).substr(2, 9),
        date: new Date().toISOString(),
        type: 'transfer' as const,
        productId: item.productId,
        quantity: item.quantity,
        location: transfer.toLocation,
        reference: `Transfer ${transfer.id}`,
      },
    ]);

    const updatedTransfers = state.transfers.map((t) => (t.id === id ? { ...t, status: 'done' as const } : t));
    const updatedHistory = [...state.moveHistory, ...newMoves];

    set({
      products: updatedProducts,
      transfers: updatedTransfers,
      moveHistory: updatedHistory,
    });

    // Sync to backend
    await Promise.all([
      apiCall('/products', {
        method: 'POST',
        body: JSON.stringify({ products: updatedProducts }),
      }),
      apiCall('/transfers', {
        method: 'POST',
        body: JSON.stringify({ transfers: updatedTransfers }),
      }),
      apiCall('/move-history', {
        method: 'POST',
        body: JSON.stringify({ moveHistory: updatedHistory }),
      }),
    ]);
  },

  addAdjustment: async (adjustment) => {
    const state = get();

    // Update product stock based on adjustments
    const updatedProducts = state.products.map((p) => {
      const item = adjustment.items.find((i) => i.productId === p.id);
      if (item) {
        const newStock = { ...p.stockByLocation };
        newStock[adjustment.location] = item.countedQty;
        return { ...p, stockByLocation: newStock };
      }
      return p;
    });

    // Add to move history
    const newMoves: MoveHistoryEntry[] = adjustment.items.map((item) => ({
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      type: 'adjustment',
      productId: item.productId,
      quantity: item.difference,
      location: adjustment.location,
      reference: `Adjustment ${adjustment.id}`,
    }));

    const newAdjustments = [...state.adjustments, adjustment];
    const updatedHistory = [...state.moveHistory, ...newMoves];

    set({
      products: updatedProducts,
      adjustments: newAdjustments,
      moveHistory: updatedHistory,
    });

    // Sync to backend
    await Promise.all([
      apiCall('/products', {
        method: 'POST',
        body: JSON.stringify({ products: updatedProducts }),
      }),
      apiCall('/adjustments', {
        method: 'POST',
        body: JSON.stringify({ adjustments: newAdjustments }),
      }),
      apiCall('/move-history', {
        method: 'POST',
        body: JSON.stringify({ moveHistory: updatedHistory }),
      }),
    ]);
  },

  addWarehouse: async (warehouse) => {
    const newWarehouses = [...get().warehouses, warehouse];
    set({ warehouses: newWarehouses });
    await apiCall('/warehouses', {
      method: 'POST',
      body: JSON.stringify({ warehouses: newWarehouses }),
    });
  },
  
  updateWarehouse: async (id, warehouse) => {
    const newWarehouses = get().warehouses.map((w) => (w.id === id ? { ...w, ...warehouse } : w));
    set({ warehouses: newWarehouses });
    await apiCall('/warehouses', {
      method: 'POST',
      body: JSON.stringify({ warehouses: newWarehouses }),
    });
  },
}));
