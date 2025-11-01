import { useEffect, useState } from "react";
import { Navigation } from "@/components/Navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Calendar, FileText, Activity, Users } from "lucide-react";

const PatientDashboard = () => {
  const navigate = useNavigate();
  const [userName, setUserName] = useState("");
  const [upcomingAppointments, setUpcomingAppointments] = useState<any[]>([]);
  const [healthRecordsCount, setHealthRecordsCount] = useState(0);

  useEffect(() => {
    checkAuth();
    fetchDashboardData();
  }, []);

  const checkAuth = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate('/login');
      return;
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .single();

    if (profile) {
      setUserName(profile.full_name);
    }
  };

  const fetchDashboardData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Fetch upcoming appointments
    const { data: appointments } = await supabase
      .from('appointments')
      .select(`
        *,
        doctor:doctor_id (
          id,
          profiles!doctor_profiles_user_id_fkey (full_name)
        )
      `)
      .eq('patient_id', user.id)
      .gte('appointment_date', new Date().toISOString())
      .order('appointment_date', { ascending: true })
      .limit(3);

    if (appointments) {
      setUpcomingAppointments(appointments);
    }

    // Fetch health records count
    const { count } = await supabase
      .from('health_records')
      .select('*', { count: 'exact', head: true })
      .eq('patient_id', user.id);

    setHealthRecordsCount(count || 0);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Welcome, {userName || 'Patient'}
          </h1>
          <p className="text-muted-foreground">Manage your health and appointments</p>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card 
            className="p-6 cursor-pointer hover:shadow-elevated transition-all"
            onClick={() => navigate('/find-doctors')}
          >
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Find Doctors</h3>
                <p className="text-sm text-muted-foreground">Browse specialists</p>
              </div>
            </div>
          </Card>

          <Card 
            className="p-6 cursor-pointer hover:shadow-elevated transition-all"
            onClick={() => navigate('/symptom-checker')}
          >
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-secondary/10 flex items-center justify-center">
                <Activity className="h-6 w-6 text-secondary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Symptom Checker</h3>
                <p className="text-sm text-muted-foreground">Check symptoms</p>
              </div>
            </div>
          </Card>

          <Card 
            className="p-6 cursor-pointer hover:shadow-elevated transition-all"
            onClick={() => navigate('/appointments')}
          >
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-success/10 flex items-center justify-center">
                <Calendar className="h-6 w-6 text-success" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">My Appointments</h3>
                <p className="text-sm text-muted-foreground">View & manage</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6 bg-gradient-card shadow-card">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-sm font-medium text-muted-foreground">Total Appointments</h3>
              <Calendar className="h-4 w-4 text-primary" />
            </div>
            <p className="text-3xl font-bold text-foreground">{upcomingAppointments.length}</p>
            <p className="text-xs text-muted-foreground mt-1">Upcoming</p>
          </Card>

          <Card className="p-6 bg-gradient-card shadow-card">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-sm font-medium text-muted-foreground">Health Records</h3>
              <FileText className="h-4 w-4 text-secondary" />
            </div>
            <p className="text-3xl font-bold text-foreground">{healthRecordsCount}</p>
            <p className="text-xs text-muted-foreground mt-1">Total records</p>
          </Card>

          <Card className="p-6 bg-gradient-card shadow-card">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-sm font-medium text-muted-foreground">Prescriptions</h3>
              <FileText className="h-4 w-4 text-success" />
            </div>
            <p className="text-3xl font-bold text-foreground">0</p>
            <p className="text-xs text-muted-foreground mt-1">Active prescriptions</p>
          </Card>
        </div>

        {/* Upcoming Appointments */}
        <Card className="p-6 shadow-elevated">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-foreground">Upcoming Appointments</h2>
            <Button variant="outline" onClick={() => navigate('/appointments')}>
              View All
            </Button>
          </div>
          {upcomingAppointments.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">No upcoming appointments</p>
              <Button onClick={() => navigate('/find-doctors')} className="bg-gradient-primary">
                Book an Appointment
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingAppointments.map((apt) => (
                <Card key={apt.id} className="p-4 border-l-4 border-l-primary">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-foreground">
                        Dr. {apt.doctor?.profiles?.full_name || 'Unknown'}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        {new Date(apt.appointment_date).toLocaleDateString()} at{' '}
                        {new Date(apt.appointment_date).toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">
                        Reason: {apt.reason || 'General consultation'}
                      </p>
                    </div>
                    <span className="text-xs px-3 py-1 rounded-full bg-success/10 text-success font-medium">
                      {apt.status}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default PatientDashboard;