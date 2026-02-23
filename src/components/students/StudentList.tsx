'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Edit, Trash2 } from 'lucide-react'

interface StudentListProps {
  students: any[]
  onEdit: (student: any) => void
  onDelete: (id: string) => void
}

export default function StudentList({ students, onEdit, onDelete }: StudentListProps) {
  const [selectedStudent, setSelectedStudent] = useState<any>(null)

  const getInitials = (name: string) => {
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
  }

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {students.map((student) => (
          <Card 
            key={student.id} 
            className="hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => setSelectedStudent(student)} // Opens the Detail View (Image 2)
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-lg">
                {getInitials(student.name)}
              </div>
              <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                <Button variant="ghost" size="icon" onClick={() => onEdit(student)}>
                  <Edit className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => onDelete(student.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <CardTitle className="text-lg">{student.name}</CardTitle>
              <p className="text-sm text-gray-500">{student.school}</p>
              <p className="text-xs text-gray-400">{student.grade}</p>
              <p className="text-sm text-gray-600 mt-2 truncate">{student.contact}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* DETAIL MODAL (The one from your 2nd image) */}
      <Dialog open={!!selectedStudent} onOpenChange={() => setSelectedStudent(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Detail Siswa</DialogTitle>
          </DialogHeader>
          {selectedStudent && (
            <div className="space-y-6 pt-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-2xl">
                  {getInitials(selectedStudent.name)}
                </div>
                <div>
                  <h3 className="text-xl font-bold uppercase">{selectedStudent.name}</h3>
                  <p className="text-gray-500">{selectedStudent.school}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-y py-4">
                <div>
                  <h4 className="text-sm font-semibold text-gray-400">Tingkat</h4>
                  <p className="font-medium">{selectedStudent.grade}</p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-400">Kontak</h4>
                  <p className="font-medium">{selectedStudent.contact}</p>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button 
                  className="bg-black text-white hover:bg-gray-800"
                  onClick={() => {
                    onEdit(selectedStudent); // Trigger the edit form
                    setSelectedStudent(null); // Close this detail view
                  }}
                >
                  <Edit className="mr-2 h-4 w-4" /> Edit Siswa
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}