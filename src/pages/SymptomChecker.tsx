import { useState } from "react";
import { Navigation } from "@/components/Navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Activity } from "lucide-react";

const SymptomChecker = () => {
  const [symptoms, setSymptoms] = useState("");

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-2xl mx-auto p-8 shadow-elevated">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                <Activity className="h-8 w-8 text-primary" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Symptom Checker</h1>
            <p className="text-muted-foreground">Describe your symptoms for AI-powered triage</p>
          </div>

          <div className="space-y-6">
            <Textarea
              placeholder="Describe your symptoms in detail..."
              rows={6}
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
            />
            <Button className="w-full bg-gradient-primary" size="lg">
              Analyze Symptoms
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default SymptomChecker;