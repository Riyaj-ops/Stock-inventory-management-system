import { useState } from "react";
import { useInventory } from "../hooks/useInventory";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Plus, PackageOpen, Check, X } from "lucide-react";
import { Badge } from "../components/ui/badge";
import { toast } from "sonner@2.0.3";

export function Receipts() {
  const { receipts, products, warehouses, addReceipt, updateReceipt, validateReceipt } = useInventory();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    supplier: "",
    warehouse: "",
    status: "draft" as const,
  });
  const [items, setItems] = useState<{ productId: string; quantity: number }[]>([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState("");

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

    const newReceipt = {
      id: `RCP-${Date.now()}`,
      supplier: formData.supplier,
      warehouse: formData.warehouse,
      date: new Date().toISOString(),
      status: formData.status,
      items: items,
    };

    addReceipt(newReceipt);
    toast.success("Receipt created successfully!");

    setIsAddDialogOpen(false);
    setFormData({ supplier: "", warehouse: "", status: "draft" });
    setItems([]);
  };

  const handleValidate = (receiptId: string) => {
    validateReceipt(receiptId);
    toast.success("Receipt validated! Stock has been updated.");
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
          <h1 className="text-gray-900 mb-2">Receipts (Incoming Stock)</h1>
          <p className="text-muted-foreground">
            Manage incoming goods from suppliers
          </p>
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="size-4 mr-2" />
              New Receipt
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Receipt</DialogTitle>
              <DialogDescription>
                Record incoming stock from suppliers
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="supplier">Supplier Name *</Label>
                  <Input
                    id="supplier"
                    value={formData.supplier}
                    onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                    placeholder="Enter supplier name"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="warehouse">Warehouse *</Label>
                  <Select 
                    value={formData.warehouse} 
                    onValueChange={(value) => setFormData({ ...formData, warehouse: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select warehouse" />
                    </SelectTrigger>
                    <SelectContent>
                      {warehouses.map(w => (
                        <SelectItem key={w.id} value={w.name}>{w.name}</SelectItem>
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
                <Button type="submit">Create Receipt</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Receipts List */}
      <Card>
        <CardHeader>
          <CardTitle>All Receipts ({receipts.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {receipts.length === 0 ? (
              <div className="text-center py-12">
                <PackageOpen className="size-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No receipts yet</p>
                <p className="text-sm text-muted-foreground">Create your first receipt to track incoming stock</p>
              </div>
            ) : (
              receipts.map((receipt) => (
                <div
                  key={receipt.id}
                  className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-gray-900">{receipt.id}</h3>
                        <Badge className={getStatusColor(receipt.status)}>
                          {receipt.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Supplier: {receipt.supplier} • Warehouse: {receipt.warehouse}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(receipt.date).toLocaleString()}
                      </p>
                    </div>
                    {receipt.status !== 'done' && receipt.status !== 'canceled' && (
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateReceipt(receipt.id, { status: 'canceled' })}
                        >
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleValidate(receipt.id)}
                        >
                          <Check className="size-4 mr-1" />
                          Validate
                        </Button>
                      </div>
                    )}
                  </div>
                  <div className="space-y-1">
                    {receipt.items.map((item, idx) => {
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