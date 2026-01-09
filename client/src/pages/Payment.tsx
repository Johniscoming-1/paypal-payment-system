import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { trpc } from "@/lib/trpc";
import { CreditCard, DollarSign, Loader2, Smartphone } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function Payment() {
  const [amount, setAmount] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<"paypal" | "alipay">("paypal");
  const [payerName, setPayerName] = useState<string>("");
  const [payerEmail, setPayerEmail] = useState<string>("");
  const [, setLocation] = useLocation();

  const createPaymentMutation = trpc.payment.create.useMutation({
    onSuccess: (data) => {
      if (data.success && data.paymentUrl) {
        // Redirect to payment URL
        window.location.href = data.paymentUrl;
      }
    },
    onError: (error) => {
      toast.error("Payment creation failed", {
        description: error.message,
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      toast.error("Invalid amount", {
        description: "Please enter a valid amount greater than 0",
      });
      return;
    }

    if (!payerEmail) {
      toast.error("Email required", {
        description: "Please enter your email address",
      });
      return;
    }

    createPaymentMutation.mutate({
      amount: amountNum,
      paymentMethod,
      payerName: payerName || undefined,
      payerEmail: payerEmail || undefined,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-xl">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">
            Make a Payment
          </CardTitle>
          <CardDescription className="text-center">
            Choose your preferred payment method and complete the transaction
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Amount Input */}
            <div className="space-y-2">
              <Label htmlFor="amount" className="text-base font-semibold">
                Payment Amount
              </Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="pl-10 text-lg h-12"
                  required
                />
              </div>
              <p className="text-sm text-muted-foreground">
                Enter the amount in USD
              </p>
            </div>

            {/* Payer Information */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="payerName" className="text-base font-semibold">
                  Your Name (Optional)
                </Label>
                <Input
                  id="payerName"
                  type="text"
                  placeholder="John Doe"
                  value={payerName}
                  onChange={(e) => setPayerName(e.target.value)}
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="payerEmail" className="text-base font-semibold">
                  Your Email <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="payerEmail"
                  type="email"
                  placeholder="john@example.com"
                  value={payerEmail}
                  onChange={(e) => setPayerEmail(e.target.value)}
                  className="h-11"
                  required
                />
              </div>
            </div>

            {/* Payment Method Selection */}
            <div className="space-y-3">
              <Label className="text-base font-semibold">Payment Method</Label>
              <RadioGroup
                value={paymentMethod}
                onValueChange={(value) =>
                  setPaymentMethod(value as "paypal" | "alipay")
                }
                className="grid grid-cols-2 gap-4"
              >
                <div>
                  <RadioGroupItem
                    value="paypal"
                    id="paypal"
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor="paypal"
                    className="flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-all"
                  >
                    <CreditCard className="mb-3 h-8 w-8" />
                    <span className="font-semibold">PayPal</span>
                  </Label>
                </div>

                <div>
                  <RadioGroupItem
                    value="alipay"
                    id="alipay"
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor="alipay"
                    className="flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-all"
                  >
                    <Smartphone className="mb-3 h-8 w-8" />
                    <span className="font-semibold">Alipay</span>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full h-12 text-base font-semibold"
              disabled={createPaymentMutation.isPending}
            >
              {createPaymentMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  Continue to {paymentMethod === "paypal" ? "PayPal" : "Alipay"}
                </>
              )}
            </Button>

            {/* Admin Link */}
            <div className="text-center pt-4">
              <Button
                type="button"
                variant="link"
                onClick={() => setLocation("/admin")}
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                Admin Dashboard →
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
