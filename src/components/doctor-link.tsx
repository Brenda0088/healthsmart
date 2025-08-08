import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { 
  UserCheck, 
  UserX, 
  Search, 
  CheckCircle, 
  AlertCircle,
  Stethoscope,
  Phone,
  MapPin,
  Star
} from "lucide-react";
import { t } from "@/lib/i18n";

interface LinkedDoctor {
  id: string;
  name: string;
  specialty: string;
  hospital: string;
  phone: string;
  linkedDate: string;
  accessLevel: "full" | "limited" | "view-only";
  lastShared: string;
}

const mockDoctors = {
  "DOC001": {
    id: "DOC001",
    name: "Dr. Amina Sowah",
    specialty: "Cardiologist",
    hospital: "Korle-Bu Teaching Hospital",
    phone: "+233 20 123 4567",
    rating: 4.9,
    verified: true
  },
  "DOC002": {
    id: "DOC002", 
    name: "Dr. Kwame Mensah",
    specialty: "General Practitioner",
    hospital: "Ridge Hospital",
    phone: "+233 24 987 6543",
    rating: 4.7,
    verified: true
  },
  "DOC003": {
    id: "DOC003",
    name: "Dr. Esi Osei",
    specialty: "Endocrinologist",
    hospital: "37 Military Hospital",
    phone: "+233 26 555 1234",
    rating: 4.8,
    verified: true
  }
};

export default function DoctorLink() {
  const [doctorId, setDoctorId] = useState("");
  const [isLinking, setIsLinking] = useState(false);
  const [linkedDoctors, setLinkedDoctors] = useState<LinkedDoctor[]>([
    {
      id: "DOC001",
      name: "Dr. Amina Sowah",
      specialty: "Cardiologist",
      hospital: "Korle-Bu Teaching Hospital",
      phone: "+233 20 123 4567",
      linkedDate: "2025-01-01",
      accessLevel: "full",
      lastShared: "2025-01-07"
    }
  ]);
  const { toast } = useToast();

  const handleLinkDoctor = async () => {
    if (!doctorId.trim()) {
      toast({
        title: "Invalid ID",
        description: "Please enter a valid doctor ID",
        variant: "destructive"
      });
      return;
    }

    setIsLinking(true);

    // Simulate API call
    setTimeout(() => {
      const doctor = mockDoctors[doctorId.toUpperCase() as keyof typeof mockDoctors];
      
      if (doctor) {
        // Check if already linked
        if (linkedDoctors.find(d => d.id === doctor.id)) {
          toast({
            title: "Already Linked",
            description: `${doctor.name} is already linked to your account`,
            variant: "destructive"
          });
        } else {
          const newLinkedDoctor: LinkedDoctor = {
            id: doctor.id,
            name: doctor.name,
            specialty: doctor.specialty,
            hospital: doctor.hospital,
            phone: doctor.phone,
            linkedDate: new Date().toISOString().split('T')[0],
            accessLevel: "full",
            lastShared: "Never"
          };

          setLinkedDoctors(prev => [...prev, newLinkedDoctor]);
          setDoctorId("");
          
          toast({
            title: "Doctor Linked Successfully!",
            description: `${doctor.name} now has access to your health data`,
          });
        }
      } else {
        toast({
          title: "Doctor Not Found",
          description: "Invalid doctor ID. Please check and try again.",
          variant: "destructive"
        });
      }
      
      setIsLinking(false);
    }, 1500);
  };

  const handleUnlinkDoctor = (doctorId: string) => {
    const doctor = linkedDoctors.find(d => d.id === doctorId);
    setLinkedDoctors(prev => prev.filter(d => d.id !== doctorId));
    
    toast({
      title: "Doctor Unlinked",
      description: `${doctor?.name} no longer has access to your health data`,
    });
  };

  const handleUpdateAccess = (doctorId: string, newAccessLevel: "full" | "limited" | "view-only") => {
    setLinkedDoctors(prev => 
      prev.map(doctor => 
        doctor.id === doctorId 
          ? { ...doctor, accessLevel: newAccessLevel }
          : doctor
      )
    );
    
    toast({
      title: "Access Updated",
      description: `Access level changed to ${newAccessLevel}`,
    });
  };

  const getAccessColor = (level: string) => {
    switch (level) {
      case "full": return "bg-green-100 text-green-800";
      case "limited": return "bg-yellow-100 text-yellow-800";
      case "view-only": return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const handleShareData = (doctorId: string) => {
    setLinkedDoctors(prev => 
      prev.map(doctor => 
        doctor.id === doctorId 
          ? { ...doctor, lastShared: new Date().toISOString().split('T')[0] }
          : doctor
      )
    );
    
    const doctor = linkedDoctors.find(d => d.id === doctorId);
    toast({
      title: "Data Shared",
      description: `Latest health data shared with ${doctor?.name}`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Link with Doctor</h2>
        <p className="text-gray-600 dark:text-gray-400">Connect with your healthcare providers to share health data securely</p>
      </div>

      {/* Link New Doctor */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <UserCheck className="h-6 w-6 text-medical-blue" />
            <span>Link New Doctor</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex space-x-4">
            <div className="flex-1">
              <Input
                placeholder="Enter Doctor ID (e.g., DOC001, DOC002, DOC003)"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                className="uppercase"
              />
              <p className="text-sm text-gray-500 mt-1">
                Your doctor will provide you with their unique ID
              </p>
            </div>
            <Button 
              onClick={handleLinkDoctor}
              disabled={isLinking || !doctorId.trim()}
              className="bg-medical-blue hover:bg-blue-700"
            >
              {isLinking ? (
                <>
                  <Search className="h-4 w-4 mr-2 animate-spin" />
                  Linking...
                </>
              ) : (
                <>
                  <UserCheck className="h-4 w-4 mr-2" />
                  Link Doctor
                </>
              )}
            </Button>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Sample Doctor IDs for Testing:</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
              <div className="bg-white p-2 rounded border">
                <strong>DOC001:</strong> Dr. Amina Sowah (Cardiologist)
              </div>
              <div className="bg-white p-2 rounded border">
                <strong>DOC002:</strong> Dr. Kwame Mensah (GP)
              </div>
              <div className="bg-white p-2 rounded border">
                <strong>DOC003:</strong> Dr. Esi Osei (Endocrinologist)
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Linked Doctors */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Stethoscope className="h-6 w-6 text-green-600" />
              <span>Linked Doctors ({linkedDoctors.length})</span>
            </div>
            {linkedDoctors.length > 0 && (
              <Badge className="bg-green-100 text-green-800">
                <CheckCircle className="h-3 w-3 mr-1" />
                Active
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {linkedDoctors.length === 0 ? (
            <div className="text-center py-8">
              <UserX className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No doctors linked</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Link with your healthcare providers to share your health data
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {linkedDoctors.map((doctor) => (
                <div key={doctor.id} className="border rounded-lg p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback className="bg-medical-blue text-white">
                          {doctor.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div>
                        <h3 className="font-semibold text-lg">{doctor.name}</h3>
                        <p className="text-medical-blue">{doctor.specialty}</p>
                        <div className="flex items-center space-x-4 mt-1 text-sm text-gray-600">
                          <div className="flex items-center space-x-1">
                            <MapPin className="h-3 w-3" />
                            <span>{doctor.hospital}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Phone className="h-3 w-3" />
                            <span>{doctor.phone}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Badge className={getAccessColor(doctor.accessLevel)}>
                        {doctor.accessLevel.replace('-', ' ').toUpperCase()}
                      </Badge>
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="font-medium text-gray-700">Linked Date</p>
                      <p className="text-gray-600">{doctor.linkedDate}</p>
                    </div>
                    <div>
                      <p className="font-medium text-gray-700">Last Data Share</p>
                      <p className="text-gray-600">{doctor.lastShared}</p>
                    </div>
                    <div>
                      <p className="font-medium text-gray-700">Access Level</p>
                      <select 
                        value={doctor.accessLevel}
                        onChange={(e) => handleUpdateAccess(doctor.id, e.target.value as any)}
                        className="text-gray-600 border rounded px-2 py-1 text-xs"
                      >
                        <option value="view-only">View Only</option>
                        <option value="limited">Limited</option>
                        <option value="full">Full Access</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t">
                    <div className="flex space-x-2">
                      <Button 
                        size="sm"
                        onClick={() => handleShareData(doctor.id)}
                        className="bg-blue-500 hover:bg-blue-600"
                      >
                        Share Latest Data
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => toast({ title: "Contact", description: `Calling ${doctor.name}...` })}
                      >
                        <Phone className="h-4 w-4 mr-1" />
                        Contact
                      </Button>
                    </div>
                    <Button 
                      size="sm" 
                      variant="destructive"
                      onClick={() => handleUnlinkDoctor(doctor.id)}
                    >
                      <UserX className="h-4 w-4 mr-1" />
                      Unlink
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Privacy Notice */}
      <Card className="bg-yellow-50 border-yellow-200">
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-yellow-800">Privacy & Security</h4>
              <p className="text-sm text-yellow-700 mt-1">
                Your health data is encrypted and only shared with explicitly linked doctors. 
                You can revoke access at any time and control what information each doctor can see.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}