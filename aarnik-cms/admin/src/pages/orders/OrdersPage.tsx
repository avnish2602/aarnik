import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { orderAPI } from '../../services/api'
import {
  Badge, Input, Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
  PageHeader, Spinner, EmptyState, Button
} from '../../components/ui'
import { Search, ShoppingBag, Eye } from 'lucide-react'

const statusColors: Record<string, string> = {
  pending: 'warning', confirmed: 'info', processing: 'info',
  shipped: 'secondary', delivered: 'success', cancelled: 'error', refunded: 'error',
}

export default function OrdersPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)

  const params: any = { page, limit: 20 }
  if (search) params.search = search
  if (status !== 'all') params.status = status

  const { data, isLoading } = useQuery({
    queryKey: ['orders', params],
    queryFn: () => orderAPI.getAll(params).then(r => r.data),
  })

  return (
    <div>
      <PageHeader title="Orders & Inquiries" description={data ? `${data.total} total` : ''} />

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search orders..." value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} className="pl-9" />
        </div>
        <Select value={status} onValueChange={v => { setStatus(v); setPage(1) }}>
          <SelectTrigger className="w-40"><SelectValue placeholder="All Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="processing">Processing</SelectItem>
            <SelectItem value="shipped">Shipped</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="bg-white rounded-xl border overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center h-48"><Spinner size={28} /></div>
        ) : !data?.data?.length ? (
          <EmptyState icon={<ShoppingBag size={40} />} title="No orders yet" description="Orders and inquiries will appear here." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order #</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="w-16">View</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.data.map((order: any) => (
                <TableRow key={order._id}>
                  <TableCell><span className="font-mono text-sm font-medium">{order.orderNumber}</span></TableCell>
                  <TableCell>
                    <div>
                      <p className="text-sm font-medium">{order.customer?.name}</p>
                      <p className="text-xs text-muted-foreground">{order.customer?.email}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={order.type === 'order' ? 'info' : 'secondary'} className="capitalize">{order.type}</Badge>
                  </TableCell>
                  <TableCell><span className="text-sm">{order.items?.length || 0} item{order.items?.length !== 1 ? 's' : ''}</span></TableCell>
                  <TableCell>
                    <Badge variant={statusColors[order.status] || 'default'} className="capitalize">{order.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{new Date(order.createdAt).toLocaleDateString('en-IN')}</span>
                  </TableCell>
                  <TableCell>
                    <Link to={`/orders/${order._id}`}>
                      <Button variant="ghost" size="icon" className="h-7 w-7"><Eye size={14} /></Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
        {data && data.pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t">
            <span className="text-xs text-muted-foreground">Page {page} of {data.pages}</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
              <Button variant="outline" size="sm" disabled={page >= data.pages} onClick={() => setPage(p => p + 1)}>Next</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
