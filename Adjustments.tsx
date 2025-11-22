import { useState } from "react";
import { useInventory } from "../hooks/useInventory";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Plus, FileEdit } from "lucide-react";
import { Badge } from "../components/ui/badge";
import { toast } from "sonner@2.0.3";
import { Textarea } from "../components/ui/textarea";

export function Adjustments() {
  const { adjustments, products, warehouses, addAdjustment } = useInventory();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    location: "",
    reason: "",
  });
  const [items, setItems] = useState<{ productId: string; countedQty: number; systemQty: number; difference: number }[]>([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [countedQty, setCountedQty] = useState("");

  const allLocations = Array.from(
    new Set([
      ...warehouses.map(w => w.name),
      ...products.flatMap(p => Object.keys(p.stockByLocation))
    ])
  );

  const handleAddItem = () => {
    if (!selectedProduct || !countedQty || !formData.location) {
      toast.error("Please select a product, location, and enter counted quantity");
      return;
    }

    const product = products.find(p => p.id === selectedProduct);
    if (!product) return;

    const systemQty = product.stockByLocation[formData.location] || 0;
    const counted = parseInt(countedQty);
    const difference = counted - systemQty;

    setItems([...items, { 
      productId: selectedProduct, 
      countedQty: counted, 
      systemQty, 
      difference 
    }]);
    setSelectedProduct("");
    setCountedQty("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (items.length === 0) {
      toast.error("Please add at least one product");
      return;
    }

    const newAdjustment = {
      id: `ADJ-${Date.now()}`,
      location: formData.location,
      date: new Date().toISOString(),
      reason: formData.reason,
      items: items,
    };

    addAdjustment(newAdjustment);
    toast.success("Inventory adjustment completed! Stock has been updated.");

    setIsAddDialogOpen(false);
    setFormData({ location: "", reason: "" });
    setItems([]);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-gray-900 mb-2">Inventory Adjustments</h1>
          <p className="text-muted-foreground">
            Fix discrepancies between recorded and physical stock
          </p>
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="size-4 mr-2" />
              New Adjustment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Inventory Adjustment</DialogTitle>
              <DialogDescription>
                Fix discrepancies between recorded and physical stock counts
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="location">Location *</Label>
                <Select 
                  value={formData.location} 
                  onValueChange={(value) => setFormData({ ...formData, location: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select location" />
                  </SelectTrigger>
                  <SelectContent>
                    {allLocations.map(loc => (
                      <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reason">Reason for Adjustment *</Label>
                <Textarea
                  id="reason"
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  placeholder="e.g., Physical inventory count, damaged goods, etc."
                  required
                />
              </div>

              <div className="border-t pt-4">
                <h3 className="mb-3">Add Products to Adjust</h3>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                    <SelectTrigger className="col-span-2">
                      <SelectValue placeholder="Select product" />
                    </SelectTrigger>
                    <SelectContent>
                      {products.filter(p => formData.location ? p.stockByLocation[formData.location] !== undefined : true).map(p => {
                        const systemQty = formData.location ? (p.stockByLocation[formData.location] || 0) : 0;
                        return (
                          <SelectItem key={p.id} value={p.id}>
                            {p.name} (System: {systemQty} {p.unitOfMeasure})
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    min="0"
                    placeholder="Counted Qty"
                    value={countedQty}
                    onChange={(e) => setCountedQty(e.target.value)}
                  />
                </div>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleAddItem} 
                  className="w-full"
                  disabled={!formData.location}
                >
                  Add Item
                </Button>
              </div>

              {items.length > 0 && (
                <div className="border rounded-lg p-3 space-y-2">
                  <h4 className="text-sm">Adjustments ({items.length})</h4>
                  {items.map((item, index) => {
                    const product = products.find(p => p.id === item.productId);
                    return (
                      <div key={index} className="p-3 bg-gray-50 rounded space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">{product?.name}</span>
                          <Badge className={item.difference >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                            {item.difference >= 0 ? '+' : ''}{item.difference} {product?.unitOfMeasure}
                          </Badge>
                        </div>
                        <div className="flex gap-4 text-xs text-muted-foreground">
                          <span>System: {item.systemQty}</span>
                          <span>Counted: {item.countedQty}</span>
                          <span>Difference: {item.difference}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Create Adjustment</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Adjustments List */}
      <Card>
        <CardHeader>
          <CardTitle>All Adjustments ({adjustments.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {adjustments.length === 0 ? (
              <div className="text-center py-12">
                <FileEdit className="size-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No adjustments yet</p>
                <p className="text-sm text-muted-foreground">Create adjustments to fix stock discrepancies</p>
              </div>
            ) : (
              adjustments.map((adjustment) => (
                <div
                  key={adjustment.id}
                  className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="mb-3">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-gray-900">{adjustment.id}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Location: {adjustment.location}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Reason: {adjustment.reason}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(adjustment.date).toLocaleString()}
                    </p>
                  </div>
                  <div className="space-y-1">
                    {adjustment.items.map((item, idx) => {
                      const product = products.find(p => p.id === item.productId);
                      return (
                        <div key={idx} className="flex items-center justify-between text-sm p-2 bg-white rounded border">
                          <div>
                            <p>{product?.name}</p>
                            <p className="text-xs text-muted-foreground">
                              System: {item.systemQty} → Counted: {item.countedQty}
                            </p>
                          </div>
                          <Badge className={item.difference >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                            {item.difference >= 0 ? '+' : ''}{item.difference} {product?.unitOfMeasure}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}