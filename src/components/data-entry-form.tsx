import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Upload, FileUp } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { getAuthHeaders } from "@/lib/auth";
import { t } from "@/lib/i18n";

const healthDataSchema = z.object({
  weight: z.string().optional().transform(val => val ? parseFloat(val) : undefined),
  systolic: z.string().optional().transform(val => val ? parseInt(val) : undefined),
  diastolic: z.string().optional().transform(val => val ? parseInt(val) : undefined),
  glucose: z.string().optional().transform(val => val ? parseFloat(val) : undefined),
});

type HealthDataForm = z.infer<typeof healthDataSchema>;

export default function DataEntryForm() {
  const [csvDialogOpen, setCsvDialogOpen] = useState(false);
  const [csvData, setCsvData] = useState<string>("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<HealthDataForm>({
    resolver: zodResolver(healthDataSchema),
    defaultValues: {
      weight: undefined,
      systolic: undefined,
      diastolic: undefined,
      glucose: undefined,
    },
  });

  const healthDataMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/health', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to add health data');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: t('common.success'), description: "Health data added successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/health'] });
      form.reset();
    },
    onError: (error) => {
      toast({ 
        title: t('common.error'), 
        description: error.message,
        variant: "destructive" 
      });
    },
  });

  const csvUploadMutation = useMutation({
    mutationFn: async (csvData: string) => {
      const response = await fetch('/api/health/csv', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify({ csvData }),
      });
      if (!response.ok) throw new Error('Failed to upload CSV');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: t('common.success'), description: "CSV data uploaded successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/health'] });
      setCsvDialogOpen(false);
      setCsvData("");
    },
    onError: (error) => {
      toast({ 
        title: t('common.error'), 
        description: error.message,
        variant: "destructive" 
      });
    },
  });

  const onSubmit = async (data: HealthDataForm) => {
    const entries = [];

    if (data.weight) {
      entries.push({
        type: 'weight',
        value: data.weight.toString(),
        unit: 'kg',
        source: 'manual'
      });
    }

    if (data.systolic && data.diastolic) {
      entries.push({
        type: 'blood_pressure',
        systolic: data.systolic,
        diastolic: data.diastolic,
        unit: 'mmHg',
        source: 'manual'
      });
    }

    if (data.glucose) {
      entries.push({
        type: 'glucose',
        value: data.glucose.toString(),
        unit: 'mg/dL',
        source: 'manual'
      });
    }

    for (const entry of entries) {
      await healthDataMutation.mutateAsync(entry);
    }
  };

  const handleCsvUpload = () => {
    if (csvData.trim()) {
      csvUploadMutation.mutate(csvData);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-gray-900">
          {t('entry.title')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="weight"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    {t('entry.weight')}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.1"
                      placeholder="Enter your weight"
                      className="w-full"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="systolic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-700">
                      {t('entry.systolic')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="120"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="diastolic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-700">
                      {t('entry.diastolic')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="80"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="glucose"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    {t('entry.glucose')}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="Enter glucose level"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
                )}
              />

            <div className="flex space-x-3">
              <Button
                type="submit"
                className="flex-1 bg-medical-blue hover:bg-blue-700"
                disabled={healthDataMutation.isPending}
              >
                <Plus className="h-4 w-4 mr-2" />
                {healthDataMutation.isPending ? t('entry.uploading') : t('entry.addData')}
              </Button>

              <Dialog open={csvDialogOpen} onOpenChange={setCsvDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="border-medical-blue text-medical-blue hover:bg-medical-blue hover:text-white"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    {t('entry.uploadCsv')}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{t('entry.uploadCsv')}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">
                        CSV Data (paste your CSV content)
                      </label>
                      <p className="text-xs text-gray-500">
                        Format: date,type,value,systolic,diastolic,unit
                      </p>
                      <Textarea
                        placeholder="2024-01-01,heart_rate,75,,bpm&#10;2024-01-01,blood_pressure,,120,80,mmHg&#10;2024-01-01,weight,70,,,kg"
                        value={csvData}
                        onChange={(e) => setCsvData(e.target.value)}
                        rows={8}
                        className="font-mono text-sm"
                      />
                    </div>
                    <Button
                      onClick={handleCsvUpload}
                      disabled={!csvData.trim() || csvUploadMutation.isPending}
                      className="w-full bg-medical-blue hover:bg-blue-700"
                    >
                      {csvUploadMutation.isPending ? t('entry.uploading') : t('entry.upload')}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
