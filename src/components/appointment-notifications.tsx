import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { 
  Bell, 
  Clock, 
  Calendar,
  MapPin,
  Phone,
  CheckCircle,
  X
} from "lucide-react";

interface AppointmentReminder {
  id: string;
  doctorName: string;
  specialty: string;
  date: string;
  time: string;
  hospital: string;
  phone: string;
  type: "tomorrow" | "today" | "upcoming";
}

const mockReminders: AppointmentReminder[] = [
  {
    id: "1",
    doctorName: "Dr. Amina Sowah",
    specialty: "Cardiologist",
    date: "2025-01-08",
    time: "10:00 AM",
    hospital: "Korle-Bu Teaching Hospital",
    phone: "+233 20 123 4567",
    type: "tomorrow"
  },
  {
    id: "2",
    doctorName: "Dr. Kwame Mensah",
    specialty: "General Practitioner", 
    date: "2025-01-10",
    time: "2:00 PM",
    hospital: "Ridge Hospital",
    phone: "+233 24 987 6543",
    type: "upcoming"
  }
];

export default function AppointmentNotifications() {
  const [reminders, setReminders] = useState<AppointmentReminder[]>(mockReminders);
  const [showAll, setShowAll] = useState(false);
  const { toast } = useToast();

  const handleTriggerNotification = (reminder: AppointmentReminder) => {
    toast({
      title: "Appointment Reminder",
      description: `Appointment with ${reminder.doctorName} tomorrow at ${reminder.time}`,
    });

    // Show browser notification if supported
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("SmartCare Appointment Reminder", {
        body: `Appointment with ${reminder.doctorName} (${reminder.specialty}) tomorrow at ${reminder.time} at ${reminder.hospital}`,
        icon: "/favicon.ico"
      });
    } else if ("Notification" in window && Notification.permission !== "denied") {
      Notification.requestPermission().then(permission => {
        if (permission === "granted") {
          new Notification("SmartCare Appointment Reminder", {
            body: `Appointment with ${reminder.doctorName} (${reminder.specialty}) tomorrow at ${reminder.time} at ${reminder.hospital}`,
            icon: "/favicon.ico"
          });
        }
      });
    }
  };

  const handleDismissReminder = (reminderId: string) => {
    setReminders(prev => prev.filter(r => r.id !== reminderId));
    toast({
      title: "Reminder Dismissed",
      description: "Appointment reminder removed",
    });
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "today": return "bg-red-100 text-red-800";
      case "tomorrow": return "bg-yellow-100 text-yellow-800";
      case "upcoming": return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "today": return "Today";
      case "tomorrow": return "Tomorrow";
      case "upcoming": return "Upcoming";
      default: return "Scheduled";
    }
  };

  const displayedReminders = showAll ? reminders : reminders.slice(0, 2);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <Bell className="h-6 w-6 text-medical-blue" />
            <span>Appointment Reminders</span>
            {reminders.length > 0 && (
              <Badge className="bg-red-100 text-red-800 ml-2">
                {reminders.length}
              </Badge>
            )}
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              // Trigger all notifications
              reminders.forEach(reminder => {
                setTimeout(() => handleTriggerNotification(reminder), Math.random() * 1000);
              });
            }}
          >
            <Bell className="h-4 w-4 mr-2" />
            Test Notifications
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {reminders.length === 0 ? (
          <div className="text-center py-8">
            <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No upcoming appointments</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Schedule an appointment to get reminders here
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {displayedReminders.map((reminder) => (
              <div key={reminder.id} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-medical-blue text-white text-sm">
                        {reminder.doctorName.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white">
                        {reminder.doctorName}
                      </h4>
                      <p className="text-sm text-medical-blue">{reminder.specialty}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Badge className={getTypeColor(reminder.type)}>
                      {getTypeLabel(reminder.type)}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDismissReminder(reminder.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4" />
                    <span>{reminder.date}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4" />
                    <span>{reminder.time}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MapPin className="h-4 w-4" />
                    <span className="truncate">{reminder.hospital}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Phone className="h-4 w-4" />
                    <span>{reminder.phone}</span>
                  </div>
                </div>

                <div className="flex space-x-2 pt-2 border-t">
                  <Button
                    size="sm"
                    onClick={() => handleTriggerNotification(reminder)}
                    className="bg-yellow-500 hover:bg-yellow-600"
                  >
                    <Bell className="h-4 w-4 mr-2" />
                    Remind Me
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      toast({
                        title: "Calling Doctor",
                        description: `Calling ${reminder.doctorName}...`,
                      });
                    }}
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    Call
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      toast({
                        title: "Marked as Done",
                        description: "Appointment marked as completed",
                      });
                      handleDismissReminder(reminder.id);
                    }}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Done
                  </Button>
                </div>
              </div>
            ))}

            {reminders.length > 2 && (
              <Button
                variant="outline"
                onClick={() => setShowAll(!showAll)}
                className="w-full mt-4"
              >
                {showAll ? 'Show Less' : `Show ${reminders.length - 2} More`}
              </Button>
            )}
          </div>
        )}

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <div className="flex items-start space-x-3">
            <Bell className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-900">Notification Settings</h4>
              <p className="text-sm text-blue-700 mt-1">
                Get reminders 24 hours and 1 hour before your appointments. 
                Click "Test Notifications" to see how they work.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}