import { useState, useMemo } from "react";
import { useInventory } from "../hooks/useInventory";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Package, AlertTriangle, TruckIcon, PackageOpen, ArrowRightLeft } from "lucide-react";
import { Badge } from "../components/ui/badge";

export function Dashboard() {
  const { products, receipts, deliveries, transfers, warehouses } = useInventory();
  const [filterType, setFilterType] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterWarehouse, setFilterWarehouse] = useState<string>("all");

  // Calculate KPIs
  const totalProducts = products.length;
  
  const totalStock = products.reduce((sum, p) => {
    return sum + Object.values(p.stockByLocation).reduce((a, b) => a + b, 0);
  }, 0);

  const lowStockItems = products.filter(p => {
    const totalQty = Object.values(p.stockByLocation).reduce((a, b) => a + b, 0);
    return p.reorderPoint && totalQty <= p.reorderPoint;
  }).length;

  const outOfStockItems = products.filter(p => {
    const totalQty = Object.values(p.stockByLocation).reduce((a, b) => a + b, 0);
    return totalQty === 0;
  }).length;

  const pendingReceipts = receipts.filter(r => r.status !== 'done' && r.status !== 'canceled').length;
  const pendingDeliveries = deliveries.filter(d => d.status !== 'done' && d.status !== 'canceled').length;
  const scheduledTransfers = transfers.filter(t => t.status !== 'done' && t.status !== 'canceled').length;

  // Combine all operations for recent activity
  const recentOperations = useMemo(() => {
    const ops: any[] = [
      ...receipts.map(r => ({ ...r, type: 'receipt', icon: PackageOpen })),
      ...deliveries.map(d => ({ ...d, type: 'delivery', icon: TruckIcon })),
      ...transfers.map(t => ({ ...t, type: 'transfer', icon: ArrowRightLeft, date: t.date })),
    ];

    // Apply filters
    let filtered = ops;

    if (filterType !== 'all') {
      filtered = filtered.filter(op => op.type === filterType);
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(op => op.status === filterStatus);
    }

    if (filterWarehouse !== 'all') {
      filtered = filtered.filter(op => {
        if (op.type === 'transfer') {
          return op.fromLocation === filterWarehouse || op.toLocation === filterWarehouse;
        }
        return op.warehouse === filterWarehouse;
      });
    }

    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 10);
  }, [receipts, deliveries, transfers, filterType, filterStatus, filterWarehouse]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'done': return 'bg-green-100 text-green-800';
      case 'waiting': return 'bg-yellow-100 text-yellow-800';
      case 'ready': return 'bg-blue-100 text-blue-800';
      case 'canceled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-gray-900 mb-2">Inventory Dashboard</h1>
        <p className="text-muted-foreground">
          Real-time snapshot of your inventory operations
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Total Products</CardTitle>
            <Package className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-gray-900">{totalProducts}</div>
            <p className="text-xs text-muted-foreground">
              {totalStock} units in stock
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Low Stock</CardTitle>
            <AlertTriangle className="size-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-gray-900">{lowStockItems}</div>
            <p className="text-xs text-muted-foreground">
              {outOfStockItems} out of stock
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Pending Receipts</CardTitle>
            <PackageOpen className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-gray-900">{pendingReceipts}</div>
            <p className="text-xs text-muted-foreground">
              Incoming stock
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Pending Deliveries</CardTitle>
            <TruckIcon className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-gray-900">{pendingDeliveries}</div>
            <p className="text-xs text-muted-foreground">
              Outgoing stock
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Transfers Scheduled</CardTitle>
            <ArrowRightLeft className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-gray-900">{scheduledTransfers}</div>
            <p className="text-xs text-muted-foreground">
              Internal moves
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Operations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm mb-1 block">Document Type</label>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="receipt">Receipts</SelectItem>
                  <SelectItem value="delivery">Deliveries</SelectItem>
                  <SelectItem value="transfer">Internal Transfers</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm mb-1 block">Status</label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="waiting">Waiting</SelectItem>
                  <SelectItem value="ready">Ready</SelectItem>
                  <SelectItem value="done">Done</SelectItem>
                  <SelectItem value="canceled">Canceled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm mb-1 block">Warehouse</label>
              <Select value={filterWarehouse} onValueChange={setFilterWarehouse}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Warehouses</SelectItem>
                  {warehouses.map(w => (
                    <SelectItem key={w.id} value={w.name}>{w.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Operations List */}
          <div className="space-y-2">
            {recentOperations.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No operations found
              </p>
            ) : (
              recentOperations.map((op) => {
                const Icon = op.icon;
                return (
                  <div
                    key={`${op.type}-${op.id}`}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-50 rounded-lg">
                        <Icon className="size-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm">
                          {op.type === 'receipt' && `Receipt from ${op.supplier}`}
                          {op.type === 'delivery' && `Delivery to ${op.customer}`}
                          {op.type === 'transfer' && `Transfer: ${op.fromLocation} → ${op.toLocation}`}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(op.date).toLocaleDateString()} • {op.items.length} items
                        </p>
                      </div>
                    </div>
                    <Badge className={getStatusColor(op.status)}>
                      {op.status}
                    </Badge>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>

      {/* Low Stock Alert */}
      {lowStockItems > 0 && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-800">
              <AlertTriangle className="size-5" />
              Low Stock Alert
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-yellow-800">
              {lowStockItems} product{lowStockItems > 1 ? 's are' : ' is'} below reorder point.
              {outOfStockItems > 0 && ` ${outOfStockItems} item${outOfStockItems > 1 ? 's are' : ' is'} out of stock.`}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
