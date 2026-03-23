import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { productAPI } from '../../services/api'
import {
  Button, Badge, Input, Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell, PageHeader, Spinner, EmptyState
} from '../../components/ui'
import { Plus, Search, Pencil, Trash2, Star, Package } from 'lucide-react'
import { useToast } from '../../components/ui/use-toast'

const statusColors: Record<string, string> = { active: 'success', draft: 'warning', archived: 'secondary' }

function formatCurrency(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0)
}

export default function ProductsPage() {
  const qc = useQueryClient()
  const { toast } = useToast()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)

  const params: any = { page, limit: 20 }
  if (search) params.search = search
  if (status !== 'all') params.status = status

  const { data, isLoading } = useQuery({
    queryKey: ['products', params],
    queryFn: () => productAPI.getAll(params).then(r => r.data),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => productAPI.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] })
      toast({ title: 'Product deleted', type: 'success' })
    },
    onError: () => toast({ title: 'Failed to delete product', type: 'error' }),
  })

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Delete "${name}"? This cannot be undone.`)) deleteMutation.mutate(id)
  }

  return (
    <div>
      <PageHeader
        title="Products"
        description={data ? `${data.total} products total` : ''}
        actions={<Link to="/products/new"><Button size="sm"><Plus size={15} />Add Product</Button></Link>}
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search products..." value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} className="pl-9" />
        </div>
        <Select value={status} onValueChange={v => { setStatus(v); setPage(1) }}>
          <SelectTrigger className="w-36"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center h-48"><Spinner size={28} /></div>
        ) : !data?.data?.length ? (
          <EmptyState icon={<Package size={40} />} title="No products found"
            description="Start by adding your first product."
            action={<Link to="/products/new"><Button size="sm"><Plus size={14} />Add Product</Button></Link>} />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-20">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.data.map((p: any) => (
                <TableRow key={p._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <img src={p.images?.[0]?.url || 'https://placehold.co/48x48?text=P'} alt={p.name}
                        className="w-10 h-10 rounded-lg object-cover bg-muted flex-shrink-0" />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-medium text-sm">{p.name}</span>
                          {p.isFeatured && <Star size={11} className="text-amber-400 fill-amber-400" />}
                        </div>
                        <span className="text-xs text-muted-foreground">{p.slug}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell><span className="text-xs font-mono text-muted-foreground">{p.sku || '—'}</span></TableCell>
                  <TableCell><span className="text-sm">{p.category?.name || '—'}</span></TableCell>
                  <TableCell>
                    <div>
                      <span className="font-medium text-sm">{formatCurrency(p.price)}</span>
                      {p.comparePrice > p.price && <span className="text-xs text-muted-foreground line-through ml-1">{formatCurrency(p.comparePrice)}</span>}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className={`text-sm font-medium ${p.stock === 0 ? 'text-red-600' : p.stock <= 5 ? 'text-amber-600' : 'text-green-600'}`}>
                      {p.stock}
                    </span>
                  </TableCell>
                  <TableCell><Badge variant={statusColors[p.status] || 'default'} className="capitalize">{p.status}</Badge></TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Link to={`/products/${p._id}/edit`}>
                        <Button variant="ghost" size="icon" className="h-7 w-7"><Pencil size={13} /></Button>
                      </Link>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => handleDelete(p._id, p.name)} loading={deleteMutation.isPending}>
                        <Trash2 size={13} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {/* Pagination */}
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
