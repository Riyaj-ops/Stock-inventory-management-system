import { useState } from "react";
import { useInventory } from "../hooks/useInventory";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Plus, Warehouse, Edit } from "lucide-react";
import { Badge } from "../components/ui/badge";
import { toast } from "sonner@2.0.3";
import { Switch } from "../components/ui/switch";

export function Warehouses() {
  const { warehouses, addWarehouse, updateWarehouse } = useInventory();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    isActive: true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingWarehouse) {
      updateWarehouse(editingWarehouse, formData);
      toast.success("Warehouse updated successfully!");
    } else {
      const newWarehouse = {
        id: Math.random().toString(36).substr(2, 9),
        ...formData,
      };
      addWarehouse(newWarehouse);
      toast.success("Warehouse added successfully!");
    }

    setIsAddDialogOpen(false);
    setEditingWarehouse(null);
    setFormData({ name: "", address: "", isActive: true });
  };

  const handleEdit = (warehouse: any) => {
    setEditingWarehouse(warehouse.id);
    setFormData({
      name: warehouse.name,
      address: warehouse.address,
      isActive: warehouse.isActive,
    });
    setIsAddDialogOpen(true);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-gray-900 mb-2">Warehouse Settings</h1>
          <p className="text-muted-foreground">
            Manage warehouse and storage locations
          </p>
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => {
              setEditingWarehouse(null);
              setFormData({ name: "", address: "", isActive: true });
            }}>
              <Plus className="size-4 mr-2" />
              Add Warehouse
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingWarehouse ? "Edit Warehouse" : "Add New Warehouse"}</DialogTitle>
              <DialogDescription>
                {editingWarehouse ? "Update warehouse information" : "Add a new warehouse or storage location"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Warehouse Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Main Warehouse, Production Floor"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address *</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="e.g., 123 Industrial Ave"
                  required
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="isActive">Active Status</Label>
                  <p className="text-xs text-muted-foreground">
                    Inactive warehouses won't appear in operations
                  </p>
                </div>
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingWarehouse ? "Update Warehouse" : "Add Warehouse"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Warehouses List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {warehouses.length === 0 ? (
          <Card className="col-span-2">
            <CardContent className="text-center py-12">
              <Warehouse className="size-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No warehouses yet</p>
              <p className="text-sm text-muted-foreground">Add your first warehouse to get started</p>
            </CardContent>
          </Card>
        ) : (
          warehouses.map((warehouse) => (
            <Card key={warehouse.id} className={!warehouse.isActive ? 'opacity-60' : ''}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <CardTitle>{warehouse.name}</CardTitle>
                      <Badge variant={warehouse.isActive ? "default" : "secondary"}>
                        {warehouse.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{warehouse.address}</p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(warehouse)}>
                    <Edit className="size-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Warehouse className="size-4" />
                  <span>ID: {warehouse.id}</span>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}