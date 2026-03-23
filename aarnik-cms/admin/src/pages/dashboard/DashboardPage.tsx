import { useQuery } from '@tanstack/react-query'
import { dashboardAPI } from '../../services/api'
import { Card, CardContent, CardHeader, CardTitle, StatCard, Badge, Spinner } from '../../components/ui'
import { Package, ShoppingBag, Tag, Users, TrendingUp, AlertTriangle } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'

const statusColors: Record<string, string> = {
  pending: 'warning', confirmed: 'info', processing: 'info',
  shipped: 'secondary', delivered: 'success', cancelled: 'error',
}

function formatCurrency(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0)
}

export default function DashboardPage() {
  const { data, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: () => dashboardAPI.getStats().then(r => r.data.data) })

  if (isLoading) return (
    <div className="flex items-center justify-center h-64"><Spinner size={32} /></div>
  )

  const s = data?.stats
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Welcome back. Here's what's happening.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Total Products" value={s?.products?.total ?? 0} icon={<Package size={20} />}
          trend={`${s?.products?.active ?? 0} active`} />
        <StatCard title="Total Orders" value={s?.orders?.total ?? 0} icon={<ShoppingBag size={20} />}
          trend={`${s?.orders?.pending ?? 0} pending`} />
        <StatCard title="Categories" value={s?.categories ?? 0} icon={<Tag size={20} />} />
        <StatCard title="Team Members" value={s?.users ?? 0} icon={<Users size={20} />} />
      </div>

      {/* Alerts */}
      {s?.products?.lowStock > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 flex items-center gap-3 mb-6">
          <AlertTriangle size={16} className="text-amber-600 flex-shrink-0" />
          <p className="text-sm text-amber-800 font-medium">{s.products.lowStock} products are running low on stock</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Trend */}
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="flex items-center gap-2"><TrendingUp size={16} />Orders (Last 30 Days)</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={data?.orderTrend || []}>
                <defs>
                  <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="_id" tick={{ fontSize: 11 }} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="count" stroke="#f59e0b" fill="url(#colorOrders)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Orders by Status */}
        <Card>
          <CardHeader><CardTitle>Orders by Status</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(data?.ordersByStatus || {}).map(([status, count]) => (
                <div key={status} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant={statusColors[status] || 'default'} className="capitalize">{status}</Badge>
                  </div>
                  <span className="text-sm font-medium">{count as number}</span>
                </div>
              ))}
              {Object.keys(data?.ordersByStatus || {}).length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No orders yet</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Recent Orders</CardTitle></CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {(data?.recentOrders || []).map((order: any) => (
                <div key={order._id} className="flex items-center justify-between px-6 py-3">
                  <div>
                    <p className="text-sm font-medium">{order.orderNumber}</p>
                    <p className="text-xs text-muted-foreground">{order.customer?.name}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant={statusColors[order.status] || 'default'} className="capitalize mb-1">{order.status}</Badge>
                    <p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
              {!data?.recentOrders?.length && (
                <p className="text-sm text-muted-foreground text-center py-8">No orders yet</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Products */}
        <Card>
          <CardHeader><CardTitle>Recent Products</CardTitle></CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {(data?.recentProducts || []).map((p: any) => (
                <div key={p._id} className="flex items-center gap-3 px-6 py-3">
                  <img src={p.images?.[0]?.url || 'https://placehold.co/40x40?text=P'} alt={p.name}
                    className="w-9 h-9 rounded-md object-cover flex-shrink-0 bg-muted" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{formatCurrency(p.price)}</p>
                  </div>
                  <Badge variant={p.status === 'active' ? 'success' : 'secondary'} className="capitalize text-xs">{p.status}</Badge>
                </div>
              ))}
              {!data?.recentProducts?.length && (
                <p className="text-sm text-muted-foreground text-center py-8">No products yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
