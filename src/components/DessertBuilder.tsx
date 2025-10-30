import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useCart } from "@/contexts/CartContext";
import { DessertCustomization } from "@/types/customization";
import { dessertBases, dessertSpreads, dessertToppings, dessertIceCreams } from "@/data/customization";
import { Cake, ArrowLeft, ArrowRight, ShoppingCart } from "lucide-react";
import { toast } from "sonner";

export const DessertBuilder = () => {
  const [step, setStep] = useState(1);
  const [customization, setCustomization] = useState<DessertCustomization>({
    spreads: [],
    toppings: [],
  });
  const { addToCart } = useCart();

  const calculateTotal = () => {
    let total = customization.base?.price || 0;
    total += customization.spreads.reduce((sum, s) => sum + s.price, 0);
    total += customization.toppings.reduce((sum, t) => sum + t.price, 0);
    total += customization.iceCream?.price || 0;
    return total;
  };

  const handleAddToCart = () => {
    if (!customization.base) {
      toast.error("Please select a base");
      return;
    }

    const dessertName = `Custom ${customization.base.name}`;
    const description = [
      customization.spreads.length > 0 && `Spreads: ${customization.spreads.map(s => s.name).join(', ')}`,
      customization.toppings.length > 0 && `Toppings: ${customization.toppings.map(t => t.name).join(', ')}`,
      customization.iceCream && `Ice Cream: ${customization.iceCream.name}`,
    ].filter(Boolean).join(' • ');

    addToCart({
      id: `custom-dessert-${Date.now()}`,
      name: dessertName,
      description,
      price: calculateTotal(),
      image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=400&q=80",
      category: 'dessert',
      customizations: {
        type: 'dessert',
        base: customization.base?.name || null,
        spreads: customization.spreads.map(s => s.name),
        toppings: customization.toppings.map(t => t.name),
        iceCream: customization.iceCream?.name || null,
        prices: {
          base: customization.base?.price || 0,
          spreads: customization.spreads.reduce((sum, s) => sum + s.price, 0),
          toppings: customization.toppings.reduce((sum, t) => sum + t.price, 0),
          iceCream: customization.iceCream?.price || 0,
        }
      }
    });

    toast.success("Added to cart!");
    setCustomization({ spreads: [], toppings: [] });
    setStep(1);
  };

  const toggleSpread = (spread: typeof dessertSpreads[0]) => {
    setCustomization(prev => ({
      ...prev,
      spreads: prev.spreads.find(s => s.id === spread.id)
        ? prev.spreads.filter(s => s.id !== spread.id)
        : [...prev.spreads, spread]
    }));
  };

  const toggleTopping = (topping: typeof dessertToppings[0]) => {
    setCustomization(prev => ({
      ...prev,
      toppings: prev.toppings.find(t => t.id === topping.id)
        ? prev.toppings.filter(t => t.id !== topping.id)
        : [...prev.toppings, topping]
    }));
  };

  const getToppingsByCategory = (category: string) => {
    return dessertToppings.filter(t => t.category === category);
  };

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      {/* Main Builder */}
      <div className="lg:col-span-2">
        <Card className="p-6">
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Cake className="h-6 w-6 text-[hsl(var(--chocolate-dark))]" />
              <h2 className="text-2xl font-bold">Build Your Dessert</h2>
            </div>
            <div className="flex gap-2">
              {[1, 2, 3, 4].map((s) => (
                <div
                  key={s}
                  className={`h-2 flex-1 rounded ${
                    s <= step ? 'bg-[hsl(var(--chocolate-dark))]' : 'bg-muted'
                  } transition-colors`}
                />
              ))}
            </div>
          </div>

          {/* Step 1: Base */}
          {step === 1 && (
            <div className="space-y-4 animate-fade-in">
              <h3 className="text-xl font-semibold">Step 1: Choose Your Base</h3>
              <p className="text-sm text-muted-foreground">Base price: $7.99</p>
              <RadioGroup
                value={customization.base?.id}
                onValueChange={(value) => setCustomization(prev => ({
                  ...prev,
                  base: dessertBases.find(b => b.id === value)
                }))}
              >
                <div className="grid grid-cols-2 gap-4">
                  {dessertBases.map((base) => (
                    <Label
                      key={base.id}
                      className={`flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        customization.base?.id === base.id
                          ? 'border-[hsl(var(--chocolate-dark))] bg-muted'
                          : 'border-border hover:border-[hsl(var(--chocolate-medium))]'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <RadioGroupItem value={base.id} />
                        <span className="font-medium">{base.name}</span>
                      </div>
                      <span className="font-semibold">${base.price.toFixed(2)}</span>
                    </Label>
                  ))}
                </div>
              </RadioGroup>
            </div>
          )}

          {/* Step 2: Spreads */}
          {step === 2 && (
            <div className="space-y-4 animate-fade-in">
              <h3 className="text-xl font-semibold">Step 2: Chocolate & Spreads</h3>
              <p className="text-sm text-muted-foreground">Select as many as you'd like</p>
              <div className="grid grid-cols-2 gap-3">
                {dessertSpreads.map((spread) => (
                  <Label
                    key={spread.id}
                    className={`flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      customization.spreads.find(s => s.id === spread.id)
                        ? 'border-[hsl(var(--chocolate-dark))] bg-muted'
                        : 'border-border hover:border-[hsl(var(--chocolate-medium))]'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Checkbox
                        checked={!!customization.spreads.find(s => s.id === spread.id)}
                        onCheckedChange={() => toggleSpread(spread)}
                      />
                      <span className="font-medium">{spread.name}</span>
                    </div>
                    <span className="font-semibold">+${spread.price.toFixed(2)}</span>
                  </Label>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Toppings */}
          {step === 3 && (
            <div className="space-y-6 animate-fade-in">
              <h3 className="text-xl font-semibold">Step 3: Toppings & Add-Ons</h3>
              
              {/* Fruits */}
              <div>
                <h4 className="font-medium mb-3 text-[hsl(var(--chocolate-medium))]">Fruits</h4>
                <div className="grid grid-cols-2 gap-3">
                  {getToppingsByCategory('fruit').map((topping) => (
                    <Label
                      key={topping.id}
                      className={`flex items-center justify-between p-3 rounded-lg border-2 cursor-pointer transition-all ${
                        customization.toppings.find(t => t.id === topping.id)
                          ? 'border-[hsl(var(--chocolate-dark))] bg-muted'
                          : 'border-border hover:border-[hsl(var(--chocolate-medium))]'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <Checkbox
                          checked={!!customization.toppings.find(t => t.id === topping.id)}
                          onCheckedChange={() => toggleTopping(topping)}
                        />
                        <span className="text-sm">{topping.name}</span>
                      </div>
                      <span className="text-sm font-semibold">+${topping.price.toFixed(2)}</span>
                    </Label>
                  ))}
                </div>
              </div>

              {/* Cakes & Bites */}
              <div>
                <h4 className="font-medium mb-3 text-[hsl(var(--chocolate-medium))]">Cakes & Bites</h4>
                <div className="grid grid-cols-2 gap-3">
                  {getToppingsByCategory('cake').map((topping) => (
                    <Label
                      key={topping.id}
                      className={`flex items-center justify-between p-3 rounded-lg border-2 cursor-pointer transition-all ${
                        customization.toppings.find(t => t.id === topping.id)
                          ? 'border-[hsl(var(--chocolate-dark))] bg-muted'
                          : 'border-border hover:border-[hsl(var(--chocolate-medium))]'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <Checkbox
                          checked={!!customization.toppings.find(t => t.id === topping.id)}
                          onCheckedChange={() => toggleTopping(topping)}
                        />
                        <span className="text-sm">{topping.name}</span>
                      </div>
                      <span className="text-sm font-semibold">+${topping.price.toFixed(2)}</span>
                    </Label>
                  ))}
                </div>
              </div>

              {/* Nuts */}
              <div>
                <h4 className="font-medium mb-3 text-[hsl(var(--chocolate-medium))]">Nuts</h4>
                <div className="grid grid-cols-2 gap-3">
                  {getToppingsByCategory('nut').map((topping) => (
                    <Label
                      key={topping.id}
                      className={`flex items-center justify-between p-3 rounded-lg border-2 cursor-pointer transition-all ${
                        customization.toppings.find(t => t.id === topping.id)
                          ? 'border-[hsl(var(--chocolate-dark))] bg-muted'
                          : 'border-border hover:border-[hsl(var(--chocolate-medium))]'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <Checkbox
                          checked={!!customization.toppings.find(t => t.id === topping.id)}
                          onCheckedChange={() => toggleTopping(topping)}
                        />
                        <span className="text-sm">{topping.name}</span>
                      </div>
                      <span className="text-sm font-semibold">+${topping.price.toFixed(2)}</span>
                    </Label>
                  ))}
                </div>
              </div>

              {/* Candy & Cookies */}
              <div>
                <h4 className="font-medium mb-3 text-[hsl(var(--chocolate-medium))]">Candy & Cookies</h4>
                <div className="grid grid-cols-2 gap-3">
                  {getToppingsByCategory('candy').map((topping) => (
                    <Label
                      key={topping.id}
                      className={`flex items-center justify-between p-3 rounded-lg border-2 cursor-pointer transition-all ${
                        customization.toppings.find(t => t.id === topping.id)
                          ? 'border-[hsl(var(--chocolate-dark))] bg-muted'
                          : 'border-border hover:border-[hsl(var(--chocolate-medium))]'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <Checkbox
                          checked={!!customization.toppings.find(t => t.id === topping.id)}
                          onCheckedChange={() => toggleTopping(topping)}
                        />
                        <span className="text-sm">{topping.name}</span>
                      </div>
                      <span className="text-sm font-semibold">+${topping.price.toFixed(2)}</span>
                    </Label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Ice Cream */}
          {step === 4 && (
            <div className="space-y-4 animate-fade-in">
              <h3 className="text-xl font-semibold">Step 4: Add Ice Cream (Optional)</h3>
              <RadioGroup
                value={customization.iceCream?.id || 'none'}
                onValueChange={(value) => setCustomization(prev => ({
                  ...prev,
                  iceCream: value === 'none' ? undefined : dessertIceCreams.find(i => i.id === value)
                }))}
              >
                <div className="grid gap-3">
                  <Label
                    className={`flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      !customization.iceCream
                        ? 'border-[hsl(var(--chocolate-dark))] bg-muted'
                        : 'border-border hover:border-[hsl(var(--chocolate-medium))]'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <RadioGroupItem value="none" />
                      <span className="font-medium">No Ice Cream</span>
                    </div>
                  </Label>
                  {dessertIceCreams.map((iceCream) => (
                    <Label
                      key={iceCream.id}
                      className={`flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        customization.iceCream?.id === iceCream.id
                          ? 'border-[hsl(var(--chocolate-dark))] bg-muted'
                          : 'border-border hover:border-[hsl(var(--chocolate-medium))]'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <RadioGroupItem value={iceCream.id} />
                        <span className="font-medium">{iceCream.name}</span>
                      </div>
                      <span className="font-semibold">+${iceCream.price.toFixed(2)}</span>
                    </Label>
                  ))}
                </div>
              </RadioGroup>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8">
            <Button
              variant="outline"
              onClick={() => setStep(Math.max(1, step - 1))}
              disabled={step === 1}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
            {step < 4 ? (
              <Button
                variant="chocolate"
                onClick={() => setStep(Math.min(4, step + 1))}
                disabled={step === 1 && !customization.base}
              >
                Next
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button variant="chocolate" onClick={handleAddToCart}>
                <ShoppingCart className="mr-2 h-4 w-4" />
                Add to Cart
              </Button>
            )}
          </div>
        </Card>
      </div>

      {/* Summary Panel */}
      <div className="lg:col-span-1">
        <Card className="p-6 sticky top-24">
          <h3 className="text-xl font-bold mb-4">Your Dessert</h3>
          <div className="space-y-3 text-sm">
            {customization.base && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Base:</span>
                <div className="text-right">
                  <div className="font-medium">{customization.base.name}</div>
                  <div className="text-xs">${customization.base.price.toFixed(2)}</div>
                </div>
              </div>
            )}
            {customization.spreads.length > 0 && (
              <div>
                <div className="text-muted-foreground mb-1">Spreads:</div>
                {customization.spreads.map(spread => (
                  <div key={spread.id} className="flex justify-between ml-2 mb-1">
                    <span className="font-medium text-xs">{spread.name}</span>
                    <span className="text-xs">+${spread.price.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
            {customization.toppings.length > 0 && (
              <div>
                <div className="text-muted-foreground mb-1">Toppings:</div>
                {customization.toppings.map(topping => (
                  <div key={topping.id} className="flex justify-between ml-2 mb-1">
                    <span className="font-medium text-xs">{topping.name}</span>
                    <span className="text-xs">+${topping.price.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
            {customization.iceCream && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Ice Cream:</span>
                <div className="text-right">
                  <div className="font-medium">{customization.iceCream.name}</div>
                  <div className="text-xs">+${customization.iceCream.price.toFixed(2)}</div>
                </div>
              </div>
            )}
          </div>
          <div className="border-t mt-4 pt-4">
            <div className="flex justify-between items-center">
              <span className="text-lg font-bold">Total:</span>
              <span className="text-2xl font-bold text-[hsl(var(--chocolate-dark))]">
                ${calculateTotal().toFixed(2)}
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
