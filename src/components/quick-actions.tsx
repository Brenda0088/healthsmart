import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  Zap, 
  Target, 
  Timer, 
  Camera, 
  Share2, 
  Download,
  Bell,
  Smartphone
} from "lucide-react";
import { t } from "@/lib/i18n";

export default function QuickActions() {
  const [activeReminder, setActiveReminder] = useState(false);
  const { toast } = useToast();

  const quickActions = [
    {
      icon: Timer,
      title: "Quick Log",
      description: "Log current vitals instantly",
      color: "bg-blue-500",
      action: () => {
        toast({ title: "Quick Log", description: "Vitals logged successfully!" });
      }
    },
    {
      icon: Camera,
      title: "Scan Report",
      description: "Upload lab report photo",
      color: "bg-green-500",
      action: () => {
        toast({ title: "Photo Upload", description: "Coming soon - Camera integration!" });
      }
    },
    {
      icon: Bell,
      title: "Set Reminder",
      description: "Medication or checkup alert",
      color: "bg-yellow-500",
      action: () => {
        setActiveReminder(!activeReminder);
        toast({ 
          title: activeReminder ? "Reminder Off" : "Reminder On", 
          description: activeReminder ? "Daily reminders disabled" : "Daily health reminders enabled!"
        });
      }
    },
    {
      icon: Share2,
      title: "Share Progress",
      description: "Share with family/doctor",
      color: "bg-purple-500",
      action: () => {
        if (navigator.share) {
          navigator.share({
            title: 'My Health Progress - SmartCare',
            text: 'Check out my health journey with SmartCare!',
            url: window.location.href,
          });
        } else {
          toast({ title: "Share", description: "Link copied to clipboard!" });
          navigator.clipboard.writeText(window.location.href);
        }
      }
    },
    {
      icon: Download,
      title: "Export Data",
      description: "Download health report",
      color: "bg-indigo-500",
      action: () => {
        toast({ title: "Export", description: "Health report downloaded!" });
        // Mock download
        const element = document.createElement('a');
        element.href = 'data:text/plain;charset=utf-8,SmartCare Health Report - Sample Data';
        element.download = 'health-report.txt';
        element.click();
      }
    },
    {
      icon: Smartphone,
      title: "Mobile App",
      description: "Get the mobile app",
      color: "bg-pink-500",
      action: () => {
        toast({ title: "Mobile App", description: "Coming soon to App Store & Google Play!" });
      }
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Zap className="h-6 w-6 text-yellow-500" />
          <span>Quick Actions</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {quickActions.map((action, index) => (
            <div
              key={index}
              className="relative group cursor-pointer"
              onClick={action.action}
            >
              <div className="bg-gray-50 hover:bg-white border-2 border-transparent hover:border-gray-200 rounded-lg p-4 transition-all duration-200 hover:shadow-md">
                <div className={`${action.color} w-12 h-12 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                  <action.icon className="h-6 w-6 text-white" />
                </div>
                <h4 className="font-medium text-gray-900 mb-1">{action.title}</h4>
                <p className="text-xs text-gray-600">{action.description}</p>
                
                {action.title === "Set Reminder" && activeReminder && (
                  <Badge className="mt-2 bg-yellow-100 text-yellow-800 text-xs">
                    Active
                  </Badge>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
          <div className="flex items-center space-x-2">
            <Target className="h-5 w-5 text-blue-600" />
            <div className="flex-1">
              <h4 className="font-medium text-blue-900">Pro Tip</h4>
              <p className="text-sm text-blue-700">
                Use voice commands: "Hey SmartCare, log my blood pressure" (coming soon!)
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}