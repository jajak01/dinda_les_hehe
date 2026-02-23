'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Activity, DollarSign, Calendar, Users, AlertCircle } from 'lucide-react'

interface Stats {
  total_students: number
  today_sessions: number
  this_week_sessions: number
  this_month_revenue: number
  pending_payments: number
}

interface Props {
  stats: Stats
}

export default function StatsCards({ stats }: Props) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value)
  }

  const cards = [
    {
      title: 'Total Siswa',
      value: stats.total_students,
      icon: Users,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
    {
      title: 'Sesi Hari Ini',
      value: stats.today_sessions,
      icon: Activity,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
    },
    {
      title: 'Sesi Minggu Ini',
      value: stats.this_week_sessions,
      icon: Calendar,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
    },
    {
      // Perubahan 1: Judul Pendapatan Selesai
      title: 'Pendapatan Bulan ini Selesai',
      value: stats.this_month_revenue,
      icon: DollarSign,
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-500/10',
    },
    {
      // Perubahan 2: Judul Pendapatan Pending
      title: 'Pendapatan Bulan ini Pending',
      value: stats.pending_payments,
      icon: AlertCircle,
      color: 'text-red-500',
      bgColor: 'bg-red-500/10',
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
              <Icon className={`h-4 w-4 ${card.color}`} />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${card.color}`}>
                {/* Perubahan 3: Logika pengecekan agar kedua kartu menggunakan format mata uang */}
                {card.title === 'Pendapatan Bulan ini Selesai' || card.title === 'Pendapatan Bulan ini Pending' 
                  ? formatCurrency(card.value) 
                  : card.value}
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}