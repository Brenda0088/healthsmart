import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import DoctorList from "@/components/doctor-list";
import Navigation from "@/components/navigation";
import { 
  Calendar,
  Clock,
  MapPin,
  Phone,
  CheckCircle,
  AlertCircle,
  Stethoscope,
  User,
  Bell
} from "lucide-react";
import { t } from "@/lib/i18n";

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  location: string;
  hospital: string;
  rating: number;
  experience: number;
  phone: string;
  availability: string[];
  languages: string[];
  description: string;
}

interface TimeSlot {
  id: string;
  date: string;
  time: string;
  available: boolean;
}

interface Appointment {
  id: string;
  doctor: Doctor;
  date: string;
  time: string;
  status: "confirmed" | "pending" | "completed" | "cancelled";
  type: "consultation" | "follow-up" | "checkup";
  notes?: string;
}

const mockTimeSlots: TimeSlot[] = [
  { id: "1", date: "2025-01-08", time: "10:00 AM", available: true },
  { id: "2", date: "2025-01-08", time: "11:30 AM", available: false },
  { id: "3", date: "2025-01-08", time: "2:00 PM", available: true },
  { id: "4", date: "2025-01-08", time: "3:30 PM", available: true },
  { id: "5", date: "2025-01-09", time: "9:00 AM", available: true },
  { id: "6", date: "2025-01-09", time: "10:30 AM", available: true },
  { id: "7", date: "2025-01-09", time: "2:00 PM", available: true },
  { id: "8", date: "2025-01-09", time: "4:00 PM", available: false },
  { id: "9", date: "2025-01-10", time: "8:30 AM", available: true },
  { id: "10", date: "2025-01-10", time: "11:00 AM", available: true },
];

export default function AppointmentsPage() {
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([
    {
      id: "1",
      doctor: {
        id: "DOC001",
        name: "Dr. Amina Sowah",
        specialty: "Cardiologist",
        location: "Accra",
        hospital: "Korle-Bu Teaching Hospital",
        rating: 4.9,
        experience: 15,
        phone: "+233 20 123 4567",
        availability: ["Mon", "Wed", "Fri"],
        languages: ["English", "Twi"],
        description: "Specialized in cardiovascular disease prevention and treatment."
      },
      date: "2025-01-09",
      time: "10:00 AM",
      status: "confirmed",
      type: "consultation",
      notes: "Follow-up on blood pressure monitoring"
    }
  ]);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const { toast } = useToast();

  const handleDoctorSelect = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setSelectedSlot(null);
    setShowConfirmation(false);
  };

  const handleSlotSelect = (slot: TimeSlot) => {
    if (!slot.available) return;
    setSelectedSlot(slot);
  };

  const handleBookAppointment = () => {
    if (!selectedDoctor || !selectedSlot) return;

    const newAppointment: Appointment = {
      id: Date.now().toString(),
      doctor: selectedDoctor,
      date: selectedSlot.date,
      time: selectedSlot.time,
      status: "confirmed",
      type: "consultation",
    };

    setAppointments(prev => [...prev, newAppointment]);
    setShowConfirmation(true);
    
    toast({
      title: "Appointment Booked!",
      description: `Your appointment with ${selectedDoctor.name} is confirmed for ${selectedSlot.date} at ${selectedSlot.time}`,
    });
  };

  const handleCancelAppointment = (appointmentId: string) => {
    setAppointments(prev => 
      prev.map(apt => 
        apt.id === appointmentId 
          ? { ...apt, status: "cancelled" as const }
          : apt
      )
    );
    toast({
      title: "Appointment Cancelled",
      description: "Your appointment has been cancelled successfully.",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed": return "bg-green-100 text-green-800";
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "completed": return "bg-blue-100 text-blue-800";
      case "cancelled": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "confirmed": return <CheckCircle className="h-4 w-4" />;
      case "pending": return <Clock className="h-4 w-4" />;
      case "completed": return <CheckCircle className="h-4 w-4" />;
      case "cancelled": return <AlertCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="book" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="book" className="flex items-center space-x-2">
              <Calendar className="h-4 w-4" />
              <span>Book Appointment</span>
            </TabsTrigger>
            <TabsTrigger value="my-appointments" className="flex items-center space-x-2">
              <Stethoscope className="h-4 w-4" />
              <span>My Appointments</span>
            </TabsTrigger>
          </TabsList>

          {/* Book Appointment Tab */}
          <TabsContent value="book">
            {!selectedDoctor ? (
              <DoctorList onSelectDoctor={handleDoctorSelect} />
            ) : showConfirmation ? (
              <Card className="max-w-2xl mx-auto">
                <CardHeader className="text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                  <CardTitle className="text-2xl text-green-800">Appointment Confirmed!</CardTitle>
                </CardHeader>
                <CardContent className="text-center space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-center space-x-3">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback className="bg-medical-blue text-white">
                          {selectedDoctor.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold text-lg">{selectedDoctor.name}</h3>
                        <p className="text-gray-600">{selectedDoctor.specialty}</p>
                      </div>
                    </div>
                    
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-4 w-4 text-blue-600" />
                          <span>{selectedSlot?.date}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Clock className="h-4 w-4 text-blue-600" />
                          <span>{selectedSlot?.time}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <MapPin className="h-4 w-4 text-blue-600" />
                          <span>{selectedDoctor.hospital}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Phone className="h-4 w-4 text-blue-600" />
                          <span>{selectedDoctor.phone}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex space-x-4">
                    <Button 
                      onClick={() => {
                        setSelectedDoctor(null);
                        setShowConfirmation(false);
                      }}
                      className="flex-1"
                    >
                      Book Another
                    </Button>
                    <Button 
                      onClick={() => {
                        // Navigate to my appointments
                        document.querySelector('[value="my-appointments"]')?.click();
                      }}
                      variant="outline"
                      className="flex-1"
                    >
                      View Appointments
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {/* Selected Doctor */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Selected Doctor</CardTitle>
                      <Button 
                        variant="outline" 
                        onClick={() => setSelectedDoctor(null)}
                      >
                        Change Doctor
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center space-x-4">
                      <Avatar className="h-16 w-16">
                        <AvatarFallback className="bg-medical-blue text-white text-lg">
                          {selectedDoctor.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold text-lg">{selectedDoctor.name}</h3>
                        <p className="text-medical-blue">{selectedDoctor.specialty}</p>
                        <p className="text-gray-600 text-sm">{selectedDoctor.hospital}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Time Slots */}
                <Card>
                  <CardHeader>
                    <CardTitle>Available Time Slots</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {Object.entries(
                        mockTimeSlots.reduce((acc, slot) => {
                          if (!acc[slot.date]) acc[slot.date] = [];
                          acc[slot.date].push(slot);
                          return acc;
                        }, {} as Record<string, TimeSlot[]>)
                      ).map(([date, slots]) => (
                        <div key={date}>
                          <h4 className="font-medium mb-2">{new Date(date).toLocaleDateString('en-US', { 
                            weekday: 'long', 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                          })}</h4>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                            {slots.map(slot => (
                              <Button
                                key={slot.id}
                                variant={selectedSlot?.id === slot.id ? "default" : "outline"}
                                disabled={!slot.available}
                                onClick={() => handleSlotSelect(slot)}
                                className={`
                                  ${!slot.available ? 'opacity-50 cursor-not-allowed' : ''}
                                  ${selectedSlot?.id === slot.id ? 'bg-medical-blue' : ''}
                                `}
                              >
                                {slot.time}
                              </Button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>

                    {selectedSlot && (
                      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">Selected Time</p>
                            <p className="text-sm text-gray-600">
                              {selectedSlot.date} at {selectedSlot.time}
                            </p>
                          </div>
                          <Button onClick={handleBookAppointment}>
                            Confirm Booking
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          {/* My Appointments Tab */}
          <TabsContent value="my-appointments">
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">My Appointments</h2>
                <p className="text-gray-600 dark:text-gray-400">Manage your upcoming and past appointments</p>
              </div>

              {appointments.length === 0 ? (
                <Card className="text-center py-12">
                  <CardContent>
                    <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No appointments yet</h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      Book your first appointment to get started
                    </p>
                    <Button onClick={() => document.querySelector('[value="book"]')?.click()}>
                      Book Appointment
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {appointments.map(appointment => (
                    <Card key={appointment.id}>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <Avatar className="h-12 w-12">
                              <AvatarFallback className="bg-medical-blue text-white">
                                {appointment.doctor.name.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            
                            <div>
                              <h3 className="font-semibold text-lg">{appointment.doctor.name}</h3>
                              <p className="text-medical-blue">{appointment.doctor.specialty}</p>
                              <div className="flex items-center space-x-4 mt-1 text-sm text-gray-600">
                                <div className="flex items-center space-x-1">
                                  <Calendar className="h-4 w-4" />
                                  <span>{appointment.date}</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                  <Clock className="h-4 w-4" />
                                  <span>{appointment.time}</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                  <MapPin className="h-4 w-4" />
                                  <span>{appointment.doctor.hospital}</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center space-x-4">
                            <Badge className={getStatusColor(appointment.status)}>
                              {getStatusIcon(appointment.status)}
                              <span className="ml-1 capitalize">{appointment.status}</span>
                            </Badge>
                            
                            {appointment.status === "confirmed" && (
                              <div className="flex space-x-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => toast({
                                    title: "Reminder Set",
                                    description: `You'll be reminded about your appointment with ${appointment.doctor.name} tomorrow at 10:00 AM`,
                                  })}
                                >
                                  <Bell className="h-4 w-4 mr-1" />
                                  Reminder
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => handleCancelAppointment(appointment.id)}
                                >
                                  Cancel
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>

                        {appointment.notes && (
                          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                            <p className="text-sm text-gray-600">
                              <strong>Notes:</strong> {appointment.notes}
                            </p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}