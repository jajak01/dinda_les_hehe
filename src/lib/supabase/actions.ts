'use server'

import { revalidatePath } from 'next/cache'
import { supabaseServer } from './server'
import type { Student, Session } from '@/types/database'

// Student Actions
export async function getStudents() {
  const { data, error } = await supabaseServer
    .from('students')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data as Student[]
}

export async function createStudent(formData: FormData) {
  const name = formData.get('name') as string

  // Validate required fields
  if (!name || name.trim() === '') {
    throw new Error('Nama wajib diisi!')
  }

  const school = formData.get('school') as string || null
  const grade = formData.get('grade') as string || null
  const contact = formData.get('contact') as string || null
  const address = formData.get('address') as string || null

  const { data, error } = await supabaseServer
    .from('students')
    .insert({
      name: name.trim(),
      school,
      grade,
      contact,
      address,
    })
    .select()
    .single()

  if (error) throw error
  revalidatePath('/students')
  return data as Student
}

export async function updateStudent(id: string, formData: FormData) {
  const name = formData.get('name') as string
  const school = formData.get('school') as string
  const grade = formData.get('grade') as string
  const contact = formData.get('contact') as string
  const address = formData.get('address') as string

  const { data, error } = await supabaseServer
    .from('students')
    .update({
      name,
      school,
      grade,
      contact,
      address,
    })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  revalidatePath('/students')
  revalidatePath(`/students/${id}`)
  return data as Student
}

export async function deleteStudent(id: string) {
  const { error } = await supabaseServer
    .from('students')
    .delete()
    .eq('id', id)

  if (error) throw error
  revalidatePath('/students')
}

// Session Actions
export async function getSessions(filters?: {
  startDate?: string
  endDate?: string
  status?: string
  paymentStatus?: string
  search?: string
}) {
  // 1. CHANGE: Use "!inner" to allow filtering by student fields
  let query = supabaseServer
    .from('sessions')
    .select('*, student:students!inner(*)') 
    .order('date', { ascending: true })
    .order('time', { ascending: true })

  if (filters?.startDate) {
    query = query.gte('date', filters.startDate)
  }
  if (filters?.endDate) {
    query = query.lte('date', filters.endDate)
  }
  
  // 2. FIX: Ensure these match your database column names exactly
  if (filters?.status && filters.status !== 'all') {
    query = query.eq('status', filters.status)
  }
  if (filters?.paymentStatus && filters.paymentStatus !== 'all') {
    query = query.eq('payment_status', filters.paymentStatus)
  }

  // 3. FIX: Relational filtering requires the !inner join above
  if (filters?.search) {
    query = query.or(`name.ilike.%${filters.search}%,contact.ilike.%${filters.search}%`, { foreignTable: 'students' })
  }

  const { data, error } = await query

  if (error) throw error
  return data as Session[]
}

export async function getSession(id: string) {
  const { data, error } = await supabaseServer
    .from('sessions')
    .select('*, students(*)')
    .eq('id', id)
    .single()

  if (error) throw error
  return data as Session
}

export async function createSession(formData: FormData) {
  const student_id = formData.get('student_id') as string
  const date = formData.get('date') as string
  const time = formData.get('time') as string
  const subject = formData.get('subject') as string || 'Matematika'
  const notes = formData.get('notes') as string
  const priceStr = formData.get('price') as string
  const price = priceStr ? parseFloat(priceStr) : 50000

  // Validate required fields
  if (!student_id || !date || !time) {
    throw new Error('Student ID, Date, and Time are required!')
  }

  const { data, error } = await supabaseServer
    .from('sessions')
    .insert({
      student_id,
      date,
      time,
      subject,
      notes,
      price,
    })
    .select()
    .single()

  if (error) throw error
  revalidatePath('/sessions')
  return data as Session
}

export async function updateSession(id: string, formData: FormData) {
  const date = formData.get('date') as string
  const time = formData.get('time') as string
  const subject = formData.get('subject') as string
  const notes = formData.get('notes') as string
  const status = formData.get('status') as string
  const payment_status = formData.get('payment_status') as string
  const payment_date = formData.get('payment_date') as string
  const priceStr = formData.get('price') as string
  const price = priceStr ? parseFloat(priceStr) : 50000

  const updateData: any = {
    price,
  }

  // Only include fields that have valid values
  if (date) updateData.date = date
  if (time) updateData.time = time
  if (subject) updateData.subject = subject
  if (notes) updateData.notes = notes
  if (status) updateData.status = status
  if (payment_status) updateData.payment_status = payment_status
  if (payment_date) updateData.payment_date = payment_date

  // If no fields to update, return early
  if (Object.keys(updateData).length === 1) {
    return await getSession(id)
  }

  const { data, error } = await supabaseServer
    .from('sessions')
    .update(updateData)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  revalidatePath('/sessions')
  return data as Session
}

export async function deleteSession(id: string) {
  const { error } = await supabaseServer
    .from('sessions')
    .delete()
    .eq('id', id)

  if (error) throw error
  revalidatePath('/sessions')
}

// Dashboard Stats
// Dashboard Stats
export async function getDashboardStats() {
  // Ambil semua sesi dan data siswa
  const { data: sessions, error: sessionsError } = await supabaseServer.from('sessions').select('*')
  const { data: students, error: studentsError } = await supabaseServer.from('students').select('id')

  if (sessionsError || studentsError) throw sessionsError || studentsError

  const now = new Date()
  const todayStr = now.toISOString().split('T')[0]
  
  // Ambil tanggal awal bulan ini (1st of current month)
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  
  // 1. Sesi Hari Ini
  const todaySessions = sessions?.filter(s => s.date === todayStr) || []

  // 2. Sesi Minggu Ini
  const startOfWeek = new Date(now)
  startOfWeek.setDate(now.getDate() - now.getDay())
  startOfWeek.setHours(0, 0, 0, 0)
  const thisWeekSessions = sessions?.filter(s => new Date(s.date) >= startOfWeek) || []

  // 3. Filter Sesi Bulan Ini (untuk perhitungan uang)
  const thisMonthSessions = sessions?.filter(s => {
    const sessionDate = new Date(s.date)
    return sessionDate >= startOfMonth
  }) || []

  // FIX PENDAPATAN SELESAI: Menjumlahkan harga yang statusnya 'paid'
  const thisMonthRevenue = thisMonthSessions
    .filter(s => s.payment_status === 'paid')
    .reduce((sum, s) => sum + (Number(s.price) || 0), 0)

  // FIX PENDAPATAN PENDING: Menjumlahkan harga yang statusnya 'pending'
  // Sebelumnya Anda menggunakan .length (yang menghasilkan angka 2), sekarang menggunakan .reduce (untuk uang)
  const pendingPaymentsAmount = thisMonthSessions
    .filter(s => s.payment_status === 'pending')
    .reduce((sum, s) => sum + (Number(s.price) || 0), 0)

  return {
    total_students: students?.length || 0,
    today_sessions: todaySessions.length,
    this_week_sessions: thisWeekSessions.length,
    this_month_revenue: thisMonthRevenue, // Nilai uang
    pending_payments: pendingPaymentsAmount, // Nilai uang, bukan jumlah sesi
  }
}
