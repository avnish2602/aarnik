import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { orderAPI } from '../../services/api'
import {
  Button, Badge, Card, CardHeader, CardTitle, CardContent,
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
  Textarea, Label, Spinner
} from '../../components/ui'
import { useToast } from '../../components/ui/use-toast'
import { ArrowLeft, MessageSquare } from 'lucide-react'

const statusColors: Record<string, string> = {
  pending: 'warning', confirmed: 'info', processing: 'info',
  shipped: 'secondary', delivered: 'success', cancelled: 'error', refunded: 'error',
}

const allStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded']

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const qc = useQueryClient()
  const { toast } = useToast()
  const [note, setNote] = useState('')

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => orderAPI.getById(id!).then(r => r.data.data),
  })

  const statusMutation = useMutation({
    mutationFn: (status: string) => orderAPI.updateStatus(id!, { status }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['order', id] }); toast({ title: 'Status updated', type: 'success' }) },
  })

  const noteMutation = useMutation({
    mutationFn: () => orderAPI.addNote(id!, note),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['order', id] }); setNote(''); toast({ title: 'Note added', type: 'success' }) },
  })

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size={32} /></div>
  if (!order) return <div className="text-center py-20 text-muted-foreground">Order not found</div>

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link to="/orders"><Button variant="ghost" size="icon"><ArrowLeft size={18} /></Button></Link>
        <div>
          <h1 className="text-xl font-semibold">Order {order.orderNumber}</h1>
          <p className="text-sm text-muted-foreground">{new Date(order.createdAt).toLocaleString('en-IN')}</p>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <Badge variant={statusColors[order.status] || 'default'} className="capitalize text-sm px-3 py-1">{order.status}</Badge>
          <Select value={order.status} onValueChange={v => statusMutation.mutate(v)}>
            <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              {allStatuses.map(s => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Items */}
          <Card>
            <CardHeader><CardTitle>Items ({order.items?.length || 0})</CardTitle></CardHeader>
            <CardContent className="p-0">
              {order.items?.length ? (
                <div className="divide-y">
                  {order.items.map((item: any, i: number) => (
                    <div key={i} className="flex items-center gap-4 px-6 py-4">
                      <img
                        src={item.product?.images?.[0]?.url || 'https://placehold.co/48x48?text=P'}
                        alt={item.productName}
                        className="w-12 h-12 rounded-lg object-cover bg-muted flex-shrink-0"
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{item.productName || item.product?.name}</p>
                        <p className="text-xs text-muted-foreground">SKU: {item.productSku || '—'} {item.variant ? `· ${item.variant}` : ''}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">×{item.quantity}</p>
                        {item.price && <p className="text-xs text-muted-foreground">₹{item.price?.toLocaleString()}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground px-6 py-4">No items listed</p>
              )}
            </CardContent>
          </Card>

          {/* Message */}
          {order.message && (
            <Card>
              <CardHeader><CardTitle>Customer Message</CardTitle></CardHeader>
              <CardContent><p className="text-sm text-muted-foreground whitespace-pre-wrap">{order.message}</p></CardContent>
            </Card>
          )}

          {/* Notes */}
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><MessageSquare size={16} />Internal Notes</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3 mb-4">
                {order.notes?.map((n: any, i: number) => (
                  <div key={i} className="bg-muted/50 rounded-lg px-4 py-3">
                    <p className="text-sm">{n.text}</p>
                    <p className="text-xs text-muted-foreground mt-1">{n.author?.name} · {new Date(n.createdAt).toLocaleString('en-IN')}</p>
                  </div>
                ))}
                {!order.notes?.length && <p className="text-sm text-muted-foreground">No notes yet.</p>}
              </div>
              <div className="space-y-2">
                <Textarea value={note} onChange={e => setNote(e.target.value)} rows={3} placeholder="Add a note..." />
                <Button size="sm" onClick={() => noteMutation.mutate()} loading={noteMutation.isPending} disabled={!note.trim()}>
                  Add Note
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Customer</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="font-medium">{order.customer?.name}</p>
              <p className="text-muted-foreground">{order.customer?.email}</p>
              {order.customer?.phone && <p className="text-muted-foreground">{order.customer?.phone}</p>}
              {order.customer?.company && <p className="text-muted-foreground">{order.customer?.company}</p>}
            </CardContent>
          </Card>

          {order.shippingAddress?.street && (
            <Card>
              <CardHeader><CardTitle>Shipping Address</CardTitle></CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-1">
                <p>{order.shippingAddress.street}</p>
                <p>{order.shippingAddress.city}, {order.shippingAddress.state}</p>
                <p>{order.shippingAddress.postalCode}, {order.shippingAddress.country}</p>
              </CardContent>
            </Card>
          )}

          {order.pricing?.total && (
            <Card>
              <CardHeader><CardTitle>Pricing</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>₹{order.pricing.subtotal?.toLocaleString()}</span></div>
                {order.pricing.shipping > 0 && <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>₹{order.pricing.shipping?.toLocaleString()}</span></div>}
                {order.pricing.tax > 0 && <div className="flex justify-between"><span className="text-muted-foreground">Tax</span><span>₹{order.pricing.tax?.toLocaleString()}</span></div>}
                <div className="flex justify-between font-semibold border-t pt-2"><span>Total</span><span>₹{order.pricing.total?.toLocaleString()}</span></div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
