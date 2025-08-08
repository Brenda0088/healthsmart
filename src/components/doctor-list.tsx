import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { 
  Search, 
  MapPin, 
  Phone, 
  Star, 
  Calendar,
  Stethoscope,
  Heart,
  Brain,
  Eye,
  Pill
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
  image?: string;
  languages: string[];
  description: string;
}

const mockDoctors: Doctor[] = [
  {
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
    description: "Specialized in cardiovascular disease prevention and treatment with over 15 years of experience."
  },
  {
    id: "DOC002", 
    name: "Dr. Kwame Mensah",
    specialty: "General Practitioner",
    location: "Accra",
    hospital: "Ridge Hospital",
    rating: 4.7,
    experience: 12,
    phone: "+233 24 987 6543",
    availability: ["Tue", "Thu", "Sat"],
    languages: ["English", "Ga"],
    description: "Comprehensive primary care with focus on preventive medicine and family health."
  },
  {
    id: "DOC003",
    name: "Dr. Esi Osei",
    specialty: "Endocrinologist", 
    location: "Accra",
    hospital: "37 Military Hospital",
    rating: 4.8,
    experience: 10,
    phone: "+233 26 555 1234",
    availability: ["Mon", "Wed", "Thu"],
    languages: ["English", "Twi", "French"],
    description: "Expert in diabetes management and hormonal disorders with international training."
  },
  {
    id: "DOC004",
    name: "Dr. Kofi Asante",
    specialty: "Neurologist",
    location: "Accra",
    hospital: "University of Ghana Medical Centre",
    rating: 4.9,
    experience: 18,
    phone: "+233 23 444 5678",
    availability: ["Tue", "Wed", "Fri"],
    languages: ["English", "Asante Twi"],
    description: "Leading neurologist specializing in stroke prevention and brain health optimization."
  },
  {
    id: "DOC005",
    name: "Dr. Akosua Darko",
    specialty: "Ophthalmologist",
    location: "Accra", 
    hospital: "Eye Care Centre",
    rating: 4.6,
    experience: 8,
    phone: "+233 27 789 0123",
    availability: ["Mon", "Tue", "Thu"],
    languages: ["English", "Ewe"],
    description: "Comprehensive eye care including laser surgery and diabetic retinopathy treatment."
  }
];

const specialtyIcons = {
  "Cardiologist": Heart,
  "General Practitioner": Stethoscope,
  "Endocrinologist": Pill,
  "Neurologist": Brain,
  "Ophthalmologist": Eye
};

export default function DoctorList({ onSelectDoctor }: { onSelectDoctor?: (doctor: Doctor) => void }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSpecialty, setSelectedSpecialty] = useState("all");
  const [selectedLocation, setSelectedLocation] = useState("all");
  const { toast } = useToast();

  const filteredDoctors = mockDoctors.filter(doctor => {
    const matchesSearch = doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doctor.specialty.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doctor.hospital.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpecialty = selectedSpecialty === "all" || doctor.specialty === selectedSpecialty;
    const matchesLocation = selectedLocation === "all" || doctor.location === selectedLocation;
    
    return matchesSearch && matchesSpecialty && matchesLocation;
  });

  const specialties = Array.from(new Set(mockDoctors.map(d => d.specialty)));
  const locations = Array.from(new Set(mockDoctors.map(d => d.location)));

  const handleBookAppointment = (doctor: Doctor) => {
    if (onSelectDoctor) {
      onSelectDoctor(doctor);
    } else {
      toast({
        title: "Appointment Request",
        description: `Booking appointment with ${doctor.name}...`,
      });
    }
  };

  const getSpecialtyIcon = (specialty: string) => {
    const IconComponent = specialtyIcons[specialty as keyof typeof specialtyIcons] || Stethoscope;
    return <IconComponent className="h-5 w-5" />;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Find a Doctor</h2>
        <p className="text-gray-600 dark:text-gray-400">Connect with qualified healthcare professionals in your area</p>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search doctors, specialties..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
              <SelectTrigger>
                <SelectValue placeholder="All Specialties" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Specialties</SelectItem>
                {specialties.map(specialty => (
                  <SelectItem key={specialty} value={specialty}>{specialty}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedLocation} onValueChange={setSelectedLocation}>
              <SelectTrigger>
                <SelectValue placeholder="All Locations" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                {locations.map(location => (
                  <SelectItem key={location} value={location}>{location}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button 
              onClick={() => {
                setSearchTerm("");
                setSelectedSpecialty("all");
                setSelectedLocation("all");
              }}
              variant="outline"
            >
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results Count */}
      <div className="flex justify-between items-center">
        <p className="text-gray-600 dark:text-gray-400">
          Found {filteredDoctors.length} doctor{filteredDoctors.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Doctor Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDoctors.map((doctor) => (
          <Card key={doctor.id} className="overflow-hidden hover:shadow-lg transition-shadow duration-200">
            <CardHeader className="pb-4">
              <div className="flex items-start space-x-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="bg-medical-blue text-white text-lg font-semibold">
                    {doctor.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-lg text-gray-900 dark:text-white truncate">
                    {doctor.name}
                  </h3>
                  <div className="flex items-center space-x-2 mt-1">
                    {getSpecialtyIcon(doctor.specialty)}
                    <span className="text-medical-blue font-medium">{doctor.specialty}</span>
                  </div>
                  <div className="flex items-center space-x-1 mt-2">
                    <Star className="h-4 w-4 text-yellow-500 fill-current" />
                    <span className="text-sm font-medium">{doctor.rating}</span>
                    <span className="text-sm text-gray-500">• {doctor.experience} years</span>
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                  <MapPin className="h-4 w-4" />
                  <span>{doctor.hospital}, {doctor.location}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                  <Phone className="h-4 w-4" />
                  <span>{doctor.phone}</span>
                </div>
              </div>

              <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                {doctor.description}
              </p>

              <div className="flex flex-wrap gap-1">
                {doctor.languages.map(lang => (
                  <Badge key={lang} variant="secondary" className="text-xs">
                    {lang}
                  </Badge>
                ))}
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Available:</p>
                <div className="flex flex-wrap gap-1">
                  {doctor.availability.map(day => (
                    <Badge key={day} className="bg-green-100 text-green-800 text-xs">
                      {day}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex space-x-2 pt-2">
                <Button 
                  onClick={() => handleBookAppointment(doctor)}
                  className="flex-1 bg-medical-blue hover:bg-blue-700"
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  Book Appointment
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => toast({ title: "Contact", description: `Calling ${doctor.name}...` })}
                >
                  <Phone className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredDoctors.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <Stethoscope className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No doctors found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Try adjusting your search criteria or clearing the filters
            </p>
            <Button 
              onClick={() => {
                setSearchTerm("");
                setSelectedSpecialty("all");
                setSelectedLocation("all");
              }}
              variant="outline"
            >
              Clear All Filters
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}