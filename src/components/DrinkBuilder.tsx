import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useCart } from "@/contexts/CartContext";
import { DrinkCustomization } from "@/types/customization";
import { drinkBases, drinkSizes, sweetnessLevels, drinkMilks, drinkSauces, drinkAddons, drinkPowders } from "@/data/customization";
import { Coffee, ArrowLeft, ArrowRight, ShoppingCart } from "lucide-react";
import { toast } from "sonner";

export const DrinkBuilder = () => {
  const [step, setStep] = useState(1);
  const [customization, setCustomization] = useState<DrinkCustomization>({
    sauces: [],
    addons: [],
    powders: [],
  });
  const { addToCart } = useCart();

  const calculateTotal = () => {
    let total = customization.size?.price || 0;
    total += customization.milk?.price || 0;
    total += customization.sauces.reduce((sum, s) => sum + s.price, 0);
    total += customization.addons.reduce((sum, a) => sum + a.price, 0);
    total += customization.powders.reduce((sum, p) => sum + p.price, 0);
    return total;
  };

  const handleAddToCart = () => {
    if (!customization.base || !customization.size) {
      toast.error("Please complete all required selections");
      return;
    }

    const drinkName = `Custom ${customization.base.name}`;
    const description = [
      customization.size.size,
      customization.sweetness || 'Standard sweetness',
      customization.milk?.name || 'Whole Milk',
      customization.sauces.length > 0 && `Sauces: ${customization.sauces.map(s => s.name).join(', ')}`,
      customization.addons.length > 0 && `Add-ons: ${customization.addons.map(a => a.name).join(', ')}`,
      customization.powders.length > 0 && `Powders: ${customization.powders.map(p => p.name).join(', ')}`,
    ].filter(Boolean).join(' • ');

    addToCart({
      id: `custom-drink-${Date.now()}`,
      name: drinkName,
      description,
      price: calculateTotal(),
      image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400&q=80",
      category: 'drink',
      customizations: {
        type: 'drink',
        base: customization.base?.name || null,
        size: customization.size?.name || null,
        temperature: customization.temperature || null,
        sweetness: customization.sweetness || null,
        milk: customization.milk?.name || null,
        sauces: customization.sauces.map(s => s.name),
        addons: customization.addons.map(a => a.name),
        powders: customization.powders.map(p => p.name),
        prices: {
          base: customization.size?.price || 0,
          milk: customization.milk?.price || 0,
          sauces: customization.sauces.reduce((sum, s) => sum + s.price, 0),
          addons: customization.addons.reduce((sum, a) => sum + a.price, 0),
          powders: customization.powders.reduce((sum, p) => sum + p.price, 0),
        }
      }
    });

    toast.success("Added to cart!");
    setCustomization({ sauces: [], addons: [], powders: [] });
    setStep(1);
  };

  const toggleSauce = (sauce: typeof drinkSauces[0]) => {
    setCustomization(prev => ({
      ...prev,
      sauces: prev.sauces.find(s => s.id === sauce.id)
        ? prev.sauces.filter(s => s.id !== sauce.id)
        : [...prev.sauces, sauce]
    }));
  };

  const toggleAddon = (addon: typeof drinkAddons[0]) => {
    setCustomization(prev => ({
      ...prev,
      addons: prev.addons.find(a => a.id === addon.id)
        ? prev.addons.filter(a => a.id !== addon.id)
        : [...prev.addons, addon]
    }));
  };

  const togglePowder = (powder: typeof drinkPowders[0]) => {
    setCustomization(prev => ({
      ...prev,
      powders: prev.powders.find(p => p.id === powder.id)
        ? prev.powders.filter(p => p.id !== powder.id)
        : [...prev.powders, powder]
    }));
  };

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      {/* Main Builder */}
      <div className="lg:col-span-2">
        <Card className="p-6">
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Coffee className="h-6 w-6 text-[hsl(var(--chocolate-dark))]" />
              <h2 className="text-2xl font-bold">Build Your Drink</h2>
            </div>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5, 6, 7].map((s) => (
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
              <RadioGroup
                value={customization.base?.id}
                onValueChange={(value) => setCustomization(prev => ({
                  ...prev,
                  base: drinkBases.find(b => b.id === value)
                }))}
              >
                <div className="grid grid-cols-2 gap-4">
                  {drinkBases.map((base) => (
                    <Label
                      key={base.id}
                      className={`flex items-center space-x-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        customization.base?.id === base.id
                          ? 'border-[hsl(var(--chocolate-dark))] bg-muted'
                          : 'border-border hover:border-[hsl(var(--chocolate-medium))]'
                      }`}
                    >
                      <RadioGroupItem value={base.id} />
                      <span className="font-medium">{base.name}</span>
                    </Label>
                  ))}
                </div>
              </RadioGroup>
            </div>
          )}

          {/* Step 2: Size */}
          {step === 2 && (
            <div className="space-y-4 animate-fade-in">
              <h3 className="text-xl font-semibold">Step 2: Pick Your Size</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium mb-3">Hot Drinks</h4>
                  <RadioGroup
                    value={customization.size?.id}
                    onValueChange={(value) => setCustomization(prev => ({
                      ...prev,
                      size: drinkSizes.find(s => s.id === value)
                    }))}
                  >
                    <div className="grid gap-3">
                      {drinkSizes.filter(s => s.type === 'hot').map((size) => (
                        <Label
                          key={size.id}
                          className={`flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer transition-all ${
                            customization.size?.id === size.id
                              ? 'border-[hsl(var(--chocolate-dark))] bg-muted'
                              : 'border-border hover:border-[hsl(var(--chocolate-medium))]'
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <RadioGroupItem value={size.id} />
                            <span className="font-medium">{size.size}</span>
                          </div>
                          <span className="font-semibold">${size.price.toFixed(2)}</span>
                        </Label>
                      ))}
                    </div>
                  </RadioGroup>
                </div>
                <div>
                  <h4 className="font-medium mb-3">Cold Drinks</h4>
                  <RadioGroup
                    value={customization.size?.id}
                    onValueChange={(value) => setCustomization(prev => ({
                      ...prev,
                      size: drinkSizes.find(s => s.id === value)
                    }))}
                  >
                    <div className="grid gap-3">
                      {drinkSizes.filter(s => s.type === 'cold').map((size) => (
                        <Label
                          key={size.id}
                          className={`flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer transition-all ${
                            customization.size?.id === size.id
                              ? 'border-[hsl(var(--chocolate-dark))] bg-muted'
                              : 'border-border hover:border-[hsl(var(--chocolate-medium))]'
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <RadioGroupItem value={size.id} />
                            <span className="font-medium">{size.size}</span>
                          </div>
                          <span className="font-semibold">${size.price.toFixed(2)}</span>
                        </Label>
                      ))}
                    </div>
                  </RadioGroup>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Sweetness */}
          {step === 3 && (
            <div className="space-y-4 animate-fade-in">
              <h3 className="text-xl font-semibold">Step 3: Adjust Sweetness</h3>
              <RadioGroup
                value={customization.sweetness}
                onValueChange={(value) => setCustomization(prev => ({ ...prev, sweetness: value }))}
              >
                <div className="grid grid-cols-2 gap-4">
                  {sweetnessLevels.map((level) => (
                    <Label
                      key={level}
                      className={`flex items-center space-x-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        customization.sweetness === level
                          ? 'border-[hsl(var(--chocolate-dark))] bg-muted'
                          : 'border-border hover:border-[hsl(var(--chocolate-medium))]'
                      }`}
                    >
                      <RadioGroupItem value={level} />
                      <span className="font-medium">{level}</span>
                    </Label>
                  ))}
                </div>
              </RadioGroup>
            </div>
          )}

          {/* Step 4: Milk */}
          {step === 4 && (
            <div className="space-y-4 animate-fade-in">
              <h3 className="text-xl font-semibold">Step 4: Pick Your Milk</h3>
              <RadioGroup
                value={customization.milk?.id}
                onValueChange={(value) => setCustomization(prev => ({
                  ...prev,
                  milk: drinkMilks.find(m => m.id === value)
                }))}
              >
                <div className="grid gap-3">
                  {drinkMilks.map((milk) => (
                    <Label
                      key={milk.id}
                      className={`flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        customization.milk?.id === milk.id
                          ? 'border-[hsl(var(--chocolate-dark))] bg-muted'
                          : 'border-border hover:border-[hsl(var(--chocolate-medium))]'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <RadioGroupItem value={milk.id} />
                        <span className="font-medium">{milk.name}</span>
                      </div>
                      <span className="font-semibold">
                        {milk.price === 0 ? 'Included' : `+$${milk.price.toFixed(2)}`}
                      </span>
                    </Label>
                  ))}
                </div>
              </RadioGroup>
            </div>
          )}

          {/* Step 5: Sauces */}
          {step === 5 && (
            <div className="space-y-4 animate-fade-in">
              <h3 className="text-xl font-semibold">Step 5: Sauces & Syrups</h3>
              <p className="text-sm text-muted-foreground">Select as many as you'd like (+$0.75 each)</p>
              <div className="grid grid-cols-2 gap-3">
                {drinkSauces.map((sauce) => (
                  <Label
                    key={sauce.id}
                    className={`flex items-center justify-between p-3 rounded-lg border-2 cursor-pointer transition-all ${
                      customization.sauces.find(s => s.id === sauce.id)
                        ? 'border-[hsl(var(--chocolate-dark))] bg-muted'
                        : 'border-border hover:border-[hsl(var(--chocolate-medium))]'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Checkbox
                        checked={!!customization.sauces.find(s => s.id === sauce.id)}
                        onCheckedChange={() => toggleSauce(sauce)}
                      />
                      <span className="text-sm">{sauce.name}</span>
                    </div>
                    <span className="text-sm font-semibold">+${sauce.price.toFixed(2)}</span>
                  </Label>
                ))}
              </div>
            </div>
          )}

          {/* Step 6: Add-ons */}
          {step === 6 && (
            <div className="space-y-4 animate-fade-in">
              <h3 className="text-xl font-semibold">Step 6: Add-Ons</h3>
              <div className="grid gap-3">
                {drinkAddons.map((addon) => (
                  <Label
                    key={addon.id}
                    className={`flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      customization.addons.find(a => a.id === addon.id)
                        ? 'border-[hsl(var(--chocolate-dark))] bg-muted'
                        : 'border-border hover:border-[hsl(var(--chocolate-medium))]'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Checkbox
                        checked={!!customization.addons.find(a => a.id === addon.id)}
                        onCheckedChange={() => toggleAddon(addon)}
                      />
                      <span className="font-medium">{addon.name}</span>
                    </div>
                    <span className="font-semibold">+${addon.price.toFixed(2)}</span>
                  </Label>
                ))}
              </div>
            </div>
          )}

          {/* Step 7: Powders */}
          {step === 7 && (
            <div className="space-y-4 animate-fade-in">
              <h3 className="text-xl font-semibold">Step 7: Powders</h3>
              <div className="grid grid-cols-2 gap-3">
                {drinkPowders.map((powder) => (
                  <Label
                    key={powder.id}
                    className={`flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      customization.powders.find(p => p.id === powder.id)
                        ? 'border-[hsl(var(--chocolate-dark))] bg-muted'
                        : 'border-border hover:border-[hsl(var(--chocolate-medium))]'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Checkbox
                        checked={!!customization.powders.find(p => p.id === powder.id)}
                        onCheckedChange={() => togglePowder(powder)}
                      />
                      <span className="font-medium">{powder.name}</span>
                    </div>
                    <span className="font-semibold">+${powder.price.toFixed(2)}</span>
                  </Label>
                ))}
              </div>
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
            {step < 7 ? (
              <Button
                variant="chocolate"
                onClick={() => setStep(Math.min(7, step + 1))}
                disabled={
                  (step === 1 && !customization.base) ||
                  (step === 2 && !customization.size)
                }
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
          <h3 className="text-xl font-bold mb-4">Your Drink</h3>
          <div className="space-y-3 text-sm">
            {customization.base && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Base:</span>
                <span className="font-medium">{customization.base.name}</span>
              </div>
            )}
            {customization.size && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Size:</span>
                <div className="text-right">
                  <div className="font-medium">{customization.size.size}</div>
                  <div className="text-xs">${customization.size.price.toFixed(2)}</div>
                </div>
              </div>
            )}
            {customization.sweetness && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Sweetness:</span>
                <span className="font-medium">{customization.sweetness}</span>
              </div>
            )}
            {customization.milk && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Milk:</span>
                <div className="text-right">
                  <div className="font-medium">{customization.milk.name}</div>
                  {customization.milk.price > 0 && (
                    <div className="text-xs">+${customization.milk.price.toFixed(2)}</div>
                  )}
                </div>
              </div>
            )}
            {customization.sauces.length > 0 && (
              <div>
                <div className="text-muted-foreground mb-1">Sauces:</div>
                {customization.sauces.map(sauce => (
                  <div key={sauce.id} className="flex justify-between ml-2 mb-1">
                    <span className="font-medium text-xs">{sauce.name}</span>
                    <span className="text-xs">+${sauce.price.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
            {customization.addons.length > 0 && (
              <div>
                <div className="text-muted-foreground mb-1">Add-ons:</div>
                {customization.addons.map(addon => (
                  <div key={addon.id} className="flex justify-between ml-2 mb-1">
                    <span className="font-medium text-xs">{addon.name}</span>
                    <span className="text-xs">+${addon.price.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
            {customization.powders.length > 0 && (
              <div>
                <div className="text-muted-foreground mb-1">Powders:</div>
                {customization.powders.map(powder => (
                  <div key={powder.id} className="flex justify-between ml-2 mb-1">
                    <span className="font-medium text-xs">{powder.name}</span>
                    <span className="text-xs">+${powder.price.toFixed(2)}</span>
                  </div>
                ))}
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
