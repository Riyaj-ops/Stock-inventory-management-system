import { useState } from "react";
import { useInventory } from "../hooks/useInventory";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Plus, ArrowRightLeft, Check, X } from "lucide-react";
import { Badge } from "../components/ui/badge";
import { toast } from "sonner@2.0.3";

export function InternalTransfers() {
  const { transfers, products, warehouses, addTransfer, updateTransfer, validateTransfer } = useInventory();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    fromLocation: "",
    toLocation: "",
    status: "draft" as const,
  });
  const [items, setItems] = useState<{ productId: string; quantity: number }[]>([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState("");

  const allLocations = Array.from(
    new Set([
      ...warehouses.map(w => w.name),
      ...products.flatMap(p => Object.keys(p.stockByLocation))
    ])
  );

  const handleAddItem = () => {
    if (!selectedProduct || !quantity) {
      toast.error("Please select a product and enter quantity");
      return;
    }

    setItems([...items, { productId: selectedProduct, quantity: parseInt(quantity) }]);
    setSelectedProduct("");
    setQuantity("");
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (items.length === 0) {
      toast.error("Please add at least one product");
      return;
    }

    if (formData.fromLocation === formData.toLocation) {
      toast.error("Source and destination locations must be different");
      return;
    }

    const newTransfer = {
      id: `TRF-${Date.now()}`,
      fromLocation: formData.fromLocation,
      toLocation: formData.toLocation,
      date: new Date().toISOString(),
      status: formData.status,
      items: items,
    };

    addTransfer(newTransfer);
    toast.success("Transfer created successfully!");

    setIsAddDialogOpen(false);
    setFormData({ fromLocation: "", toLocation: "", status: "draft" });
    setItems([]);
  };

  const handleValidate = (transferId: string) => {
    validateTransfer(transferId);
    toast.success("Transfer completed! Stock has been moved.");
  };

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-gray-900 mb-2">Internal Transfers</h1>
          <p className="text-muted-foreground">
            Move stock between warehouses and locations
          </p>
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="size-4 mr-2" />
              New Transfer
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Internal Transfer</DialogTitle>
              <DialogDescription>
                Move stock between warehouses and locations
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fromLocation">From Location *</Label>
                  <Select 
                    value={formData.fromLocation} 
                    onValueChange={(value) => setFormData({ ...formData, fromLocation: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select source location" />
                    </SelectTrigger>
                    <SelectContent>
                      {allLocations.map(loc => (
                        <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="toLocation">To Location *</Label>
                  <Select 
                    value={formData.toLocation} 
                    onValueChange={(value) => setFormData({ ...formData, toLocation: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select destination" />
                    </SelectTrigger>
                    <SelectContent>
                      {allLocations.map(loc => (
                        <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select 
                  value={formData.status} 
                  onValueChange={(value: any) => setFormData({ ...formData, status: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="waiting">Waiting</SelectItem>
                    <SelectItem value="ready">Ready</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="border-t pt-4">
                <h3 className="mb-3">Add Products</h3>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                    <SelectTrigger className="col-span-2">
                      <SelectValue placeholder="Select product" />
                    </SelectTrigger>
                    <SelectContent>
                      {products.map(p => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name} ({p.sku})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    min="1"
                    placeholder="Qty"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                </div>
                <Button type="button" variant="outline" onClick={handleAddItem} className="w-full">
                  Add Item
                </Button>
              </div>

              {items.length > 0 && (
                <div className="border rounded-lg p-3 space-y-2">
                  <h4 className="text-sm">Items ({items.length})</h4>
                  {items.map((item, index) => {
                    const product = products.find(p => p.id === item.productId);
                    return (
                      <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span className="text-sm">
                          {product?.name} - {item.quantity} {product?.unitOfMeasure}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveItem(index)}
                        >
                          <X className="size-4" />
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Create Transfer</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Transfers List */}
      <Card>
        <CardHeader>
          <CardTitle>All Transfers ({transfers.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {transfers.length === 0 ? (
              <div className="text-center py-12">
                <ArrowRightLeft className="size-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No transfers yet</p>
                <p className="text-sm text-muted-foreground">Create your first transfer to move stock between locations</p>
              </div>
            ) : (
              transfers.map((transfer) => (
                <div
                  key={transfer.id}
                  className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-gray-900">{transfer.id}</h3>
                        <Badge className={getStatusColor(transfer.status)}>
                          {transfer.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {transfer.fromLocation} → {transfer.toLocation}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(transfer.date).toLocaleString()}
                      </p>
                    </div>
                    {transfer.status !== 'done' && transfer.status !== 'canceled' && (
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateTransfer(transfer.id, { status: 'canceled' })}
                        >
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleValidate(transfer.id)}
                        >
                          <Check className="size-4 mr-1" />
                          Complete
                        </Button>
                      </div>
                    )}
                  </div>
                  <div className="space-y-1">
                    {transfer.items.map((item, idx) => {
                      const product = products.find(p => p.id === item.productId);
                      return (
                        <div key={idx} className="flex items-center justify-between text-sm p-2 bg-white rounded border">
                          <span>{product?.name}</span>
                          <span className="text-muted-foreground">
                            {item.quantity} {product?.unitOfMeasure}
                          </span>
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