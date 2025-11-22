import { useState } from "react";
import { useInventory } from "../hooks/useInventory";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { History, PackageOpen, TruckIcon, ArrowRightLeft, FileEdit } from "lucide-react";
import { Badge } from "../components/ui/badge";

export function MoveHistory() {
  const { moveHistory, products, warehouses } = useInventory();
  const [filterType, setFilterType] = useState("all");
  const [filterLocation, setFilterLocation] = useState("all");

  const allLocations = Array.from(
    new Set([
      ...warehouses.map(w => w.name),
      ...products.flatMap(p => Object.keys(p.stockByLocation))
    ])
  );

  const filteredHistory = moveHistory
    .filter(entry => filterType === "all" || entry.type === filterType)
    .filter(entry => filterLocation === "all" || entry.location === filterLocation)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'receipt': return PackageOpen;
      case 'delivery': return TruckIcon;
      case 'transfer': return ArrowRightLeft;
      case 'adjustment': return FileEdit;
      default: return History;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'receipt': return 'bg-green-100 text-green-800';
      case 'delivery': return 'bg-blue-100 text-blue-800';
      case 'transfer': return 'bg-purple-100 text-purple-800';
      case 'adjustment': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-gray-900 mb-2">Stock Move History</h1>
        <p className="text-muted-foreground">
          Complete ledger of all stock movements
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm mb-1 block">Movement Type</label>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="receipt">Receipts</SelectItem>
                  <SelectItem value="delivery">Deliveries</SelectItem>
                  <SelectItem value="transfer">Transfers</SelectItem>
                  <SelectItem value="adjustment">Adjustments</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm mb-1 block">Location</label>
              <Select value={filterLocation} onValueChange={setFilterLocation}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Locations</SelectItem>
                  {allLocations.map(loc => (
                    <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Move History */}
      <Card>
        <CardHeader>
          <CardTitle>Movement Ledger ({filteredHistory.length} entries)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {filteredHistory.length === 0 ? (
              <div className="text-center py-12">
                <History className="size-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No movements recorded yet</p>
                <p className="text-sm text-muted-foreground">
                  Stock movements will appear here when you validate operations
                </p>
              </div>
            ) : (
              filteredHistory.map((entry) => {
                const product = products.find(p => p.id === entry.productId);
                const Icon = getTypeIcon(entry.type);
                
                return (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div className="p-2 bg-gray-50 rounded-lg">
                        <Icon className="size-4 text-gray-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-sm">{product?.name || 'Unknown Product'}</p>
                          <Badge className={getTypeColor(entry.type)}>
                            {entry.type}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {entry.reference} • {entry.location}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(entry.date).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`${entry.quantity >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {entry.quantity >= 0 ? '+' : ''}{entry.quantity} {product?.unitOfMeasure}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
