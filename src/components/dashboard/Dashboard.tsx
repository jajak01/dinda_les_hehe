'use client'

import { useState, useEffect } from 'react'
import StatsCards from './StatsCards'
import UpcomingSessions from './UpcomingSessions'
import SessionFilters from '@/components/sessions/SessionFilters'
import SessionList from '@/components/sessions/SessionList'
import SessionForm from '@/components/sessions/SessionForm'
import StudentList from '@/components/students/StudentList'
import StudentForm from '@/components/students/StudentForm'
import DailyCheckIn from './DailyCheckIn'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { UserPlus, Calendar } from 'lucide-react'
import { getDashboardStats, getStudents, getSessions } from '@/lib/supabase/actions'

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null)
  const [students, setStudents] = useState<any[]>([])
  const [sessions, setSessions] = useState<any[]>([])
  const [selectedTab, setSelectedTab] = useState('dashboard')
  
  // States for Editing
  const [selectedSession, setSelectedSession] = useState<any>(null)
  const [selectedStudent, setSelectedStudent] = useState<any>(null)
  const [isStudentFormOpen, setIsStudentFormOpen] = useState(false) // Added this
  const [isSessionFormOpen, setIsSessionFormOpen] = useState(false) // Added this
  
  const [filters, setFilters] = useState<any>({})

  const loading = !stats && !students.length && !sessions.length

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (selectedTab === 'sessions') {
      loadSessions()
    }
  }, [selectedTab, filters])

  const loadData = async () => {
    try {
      const statsData = await getDashboardStats()
      setStats(statsData)

      const studentsData = await getStudents()
      setStudents(studentsData)

      if (selectedTab === 'sessions') {
        const sessionsData = await getSessions(filters)
        setSessions(sessionsData)
      }
    } catch (error) {
      console.error('Error loading data:', error)
    }
  }

  const loadSessions = async () => {
    try {
      const sessionsData = await getSessions(filters)
      setSessions(sessionsData)
    } catch (error) {
      console.error('Error loading sessions:', error)
    }
  }

  const handleEditSession = (session: any) => {
    setSelectedSession(session)
    setIsSessionFormOpen(true)
  }

  const handleDeleteSession = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus sesi ini?')) {
      const { deleteSession } = await import('@/lib/supabase/actions')
      await deleteSession(id)
      loadSessions()
      loadData()
    }
  }

  const handleEditStudent = (student: any) => {
    setSelectedStudent(student) // Load JAJAK data
    setIsStudentFormOpen(true)  // Force form to open
  }

  const handleDeleteStudent = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus siswa ini?')) {
      const { deleteStudent } = await import('@/lib/supabase/actions')
      await deleteStudent(id)
      setStudents(students.filter((s) => s.id !== id))
    }
  }

  const refreshData = () => {
    loadData()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-xl">Memuat data...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Les Dinda</h1>
          <p className="text-gray-600">Aplikasi Pelacakan Les Privat</p>
        </div>

        {/* Stats */}
        <StatsCards stats={stats} />

        {/* Quick Actions / Controlled Forms */}
        <StudentForm 
          open={isStudentFormOpen} 
          setOpen={setIsStudentFormOpen} 
          student={selectedStudent} 
          onSuccess={() => {
            setIsStudentFormOpen(false)
            refreshData()
          }} 
        />
        
        <SessionForm 
          session={selectedSession} 
          onSuccess={() => {
            setSelectedSession(null)
            refreshData()
          }} 
        />

        {/* Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="grid w-full max-w-md grid-cols-4">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="checkin">Laporan Harian</TabsTrigger>
            <TabsTrigger value="students">Siswa</TabsTrigger>
            <TabsTrigger value="sessions">Sesi</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6 mt-6">
            <div className="grid gap-4 md:grid-cols-2">
              <UpcomingSessions />
              <Card>
                <CardHeader>
                  <CardTitle>Informasi</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-lg border">
                    <div>
                      <p className="text-sm text-gray-600">Total Pendapatan</p>
                      <p className="text-2xl font-bold text-green-600">
                        Rp {stats?.this_month_revenue?.toLocaleString('id-ID') || 0}
                      </p>
                    </div>
                    <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
                      <span className="text-2xl">💰</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg border">
                    <div>
                      <p className="text-sm text-gray-600">Total Sesi</p>
                      <p className="text-2xl font-bold text-blue-600">
                        {stats?.this_week_sessions || 0} Sesi
                      </p>
                    </div>
                    <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                      <span className="text-2xl">📅</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="checkin" className="mt-6">
            <DailyCheckIn onSuccess={refreshData} />
          </TabsContent>

          <TabsContent value="students" className="mt-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Daftar Siswa</h2>
              <Button onClick={() => {
                setSelectedStudent(null) // Clear for new entry
                setIsStudentFormOpen(true)
              }}>
                <UserPlus className="mr-2 h-4 w-4" />
                Tambah Siswa
              </Button>
            </div>
            <StudentList
              students={students}
              onEdit={handleEditStudent}
              onDelete={handleDeleteStudent}
            />
          </TabsContent>

          <TabsContent value="sessions" className="mt-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Daftar Sesi</h2>
              <Button onClick={() => setSelectedSession(null)}>
                <Calendar className="mr-2 h-4 w-4" />
                Tambah Sesi
              </Button>
            </div>
            <SessionFilters onFilterChange={setFilters} />
            <SessionList
              sessions={sessions}
              onEdit={handleEditSession}
              onDelete={handleDeleteSession}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}