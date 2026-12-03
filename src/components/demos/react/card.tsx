import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Rocket } from "lucide-react";

function CardDemo() {
  return (
    <Card className="max-w-80">
      <CardTitle>
        <Rocket className="flex-none size-4 me-2.5" /> Next launch
      </CardTitle>
      <CardDescription>Everything is ready. Leaves in 4 hours.</CardDescription>
      <Button className="mt-5 w-full">See details</Button>
    </Card>
  );
}

export { CardDemo };
