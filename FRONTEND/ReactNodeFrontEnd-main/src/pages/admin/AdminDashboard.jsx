import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/hooks/useRedux";
import { fetchUsers, fetchSpecialties, fetchAppointments } from "@/store/adminSlice";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Stethoscope, CalendarDays, UserCheck, ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

const AdminDashboard = () => {
  const dispatch = useAppDispatch();
  const { users, specialties, appointments } = useAppSelector((state) => state.admin);
  const { user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchUsers());
    dispatch(fetchSpecialties());
    dispatch(fetchAppointments());
  }, [dispatch]);

  const doctors = users.filter((u) => u.role === "doctor");
  const patients = users.filter((u) => u.role === "patient");
  const pendingDoctors = doctors.filter((d) => !d.isApproved);
  const pendingAppointments = appointments.filter((a) => a.status === "pending");
  const completedAppointments = appointments.filter((a) => a.status === "completed");

  const stats = [
    { label: "Total Users", value: users.length, icon: Users, iconBg: "bg-primary/10", iconColor: "text-primary" },
    { label: "Doctors", value: doctors.length, icon: Stethoscope, iconBg: "bg-secondary", iconColor: "text-secondary-foreground" },
    { label: "Appointments", value: appointments.length, icon: CalendarDays, iconBg: "bg-accent", iconColor: "text-accent-foreground" },
    { label: "Pending Approvals", value: pendingDoctors.length, icon: UserCheck, iconBg: "bg-warning/10", iconColor: "text-warning" },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="gradient-hero rounded-2xl p-8 text-primary-foreground relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-foreground/5 rounded-full -translate-y-1/2 translate-x-1/4" />
        <div className="absolute bottom-0 left-1/2 w-40 h-40 bg-primary-foreground/5 rounded-full translate-y-1/2" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-primary-foreground/80 mb-2">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">Your Admin Dashboard</span>
          </div>
          <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.name || "admin"}</h1>
          <p className="text-primary-foreground/80 max-w-lg">
            Manage your appointments and connect with the best healthcare professionals.
          </p>
          <Link to="/admin/users">
            <Button className="mt-6 bg-primary-foreground/20 hover:bg-primary-foreground/30 text-primary-foreground border-primary-foreground/20 border">
              Manage Users <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="glass-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl ${stat.iconBg} flex items-center justify-center`}>
                  <stat.icon className={`w-6 h-6 ${stat.iconColor}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick overview cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">Recent Activity</h3>
              <Link to="/admin/appointments" className="text-sm text-primary hover:underline">View All</Link>
            </div>
            {appointments.length === 0 ? (
              <div className="text-center py-8">
                <CalendarDays className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No appointments yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {appointments.slice(0, 4).map((apt) => (
                  <div key={apt._id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div>
                      <p className="text-sm font-medium text-foreground">{apt.patient?.name || "Patient"}</p>
                      <p className="text-xs text-muted-foreground">with Dr. {apt.doctor?.name || "Doctor"}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full capitalize ${
                      apt.status === "confirmed" ? "bg-primary/10 text-primary" :
                      apt.status === "completed" ? "bg-success/10 text-success" :
                      apt.status === "cancelled" ? "bg-destructive/10 text-destructive" :
                      "bg-warning/10 text-warning"
                    }`}>{apt.status}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">Specialties Overview</h3>
              <Link to="/admin/specialties" className="text-sm text-primary hover:underline">Manage</Link>
            </div>
            {specialties.length === 0 ? (
              <div className="text-center py-8">
                <Stethoscope className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No specialties configured</p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {specialties.map((s) => (
                  <span key={s._id} className="px-3 py-1.5 bg-secondary text-secondary-foreground rounded-full text-sm">
                    {s.name}
                  </span>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
