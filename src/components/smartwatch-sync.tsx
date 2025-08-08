import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Watch, RefreshCw, Download, Settings } from "lucide-react";
import { getAuthHeaders } from "@/lib/auth";

interface SmartwatchData {
  id: string;
  deviceName: string;
  batteryLevel: number;
  lastSync: string;
  isConnected: boolean;
}

export default function SmartwatchSync() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: smartwatch, isLoading } = useQuery<SmartwatchData>({
    queryKey: ['/api/smartwatch'],
    queryFn: async () => {
      const response = await fetch('/api/smartwatch', {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error('Failed to fetch smartwatch data');
      return response.json();
    },
  });

  const syncMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/smartwatch/sync', {
        method: 'POST',
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error('Failed to sync smartwatch');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Smartwatch data synced successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/smartwatch'] });
      queryClient.invalidateQueries({ queryKey: ['/api/health'] });
    },
    onError: (error) => {
      toast({ 
        title: "Error", 
        description: error.message,
        variant: "destructive" 
      });
    },
  });

  const formatLastSync = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)} hours ago`;
    return `${Math.floor(diffMins / 1440)} days ago`;
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-10 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-gray-900 flex items-center">
          <Watch className="h-5 w-5 mr-2" />
          Smartwatch Sync
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {smartwatch ? (
          <>
            <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
              <div className="flex items-center">
                <Watch className="text-medical-blue h-5 w-5 mr-3" />
                <div>
                  <p className="font-medium text-gray-900">{smartwatch.deviceName}</p>
                  <p className="text-sm text-success-green">
                    {smartwatch.isConnected ? "Connected" : "Disconnected"}
                  </p>
                </div>
              </div>
              <Badge variant={smartwatch.isConnected ? "default" : "destructive"}>
                {smartwatch.isConnected ? "Online" : "Offline"}
              </Badge>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Last sync:</span>
                <span className="text-sm font-medium text-gray-900">
                  {formatLastSync(smartwatch.lastSync)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Battery level:</span>
                <span className="text-sm font-medium text-gray-900">
                  {smartwatch.batteryLevel}%
                </span>
              </div>
            </div>

            <Button
              onClick={() => syncMutation.mutate()}
              disabled={syncMutation.isPending}
              className="w-full bg-medical-blue hover:bg-blue-700"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${syncMutation.isPending ? 'animate-spin' : ''}`} />
              {syncMutation.isPending ? "Syncing..." : "Sync Now"}
            </Button>
          </>
        ) : (
          <div className="text-center py-6">
            <Watch className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">No smartwatch connected</p>
            <Button
              onClick={() => syncMutation.mutate()}
              disabled={syncMutation.isPending}
              className="bg-medical-blue hover:bg-blue-700"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${syncMutation.isPending ? 'animate-spin' : ''}`} />
              {syncMutation.isPending ? "Connecting..." : "Connect Device"}
            </Button>
          </div>
        )}

        <div className="pt-4 border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Quick Actions</h4>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              className="text-xs"
            >
              <Download className="h-3 w-3 mr-1" />
              Export Data
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-xs"
            >
              <Settings className="h-3 w-3 mr-1" />
              Configure
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
