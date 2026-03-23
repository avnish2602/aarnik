import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { categoryAPI } from '../../services/api'
import {
  Button, Input, Label, Textarea, Badge, Card,
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
  PageHeader, Spinner, EmptyState
} from '../../components/ui'
import { useToast } from '../../components/ui/use-toast'
import { Plus, Pencil, Trash2, Tag, ChevronRight } from 'lucide-react'

const empty = { name: '', description: '', parent: '', isActive: true }

export default function CategoriesPage() {
  const qc = useQueryClient()
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState<any>(empty)

  const { data, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryAPI.getAll({ tree: 'false' }).then(r => r.data.data),
  })

  const saveMutation = useMutation({
    mutationFn: (d: any) => editing ? categoryAPI.update(editing._id, d) : categoryAPI.create(d),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['categories'] })
      toast({ title: editing ? 'Category updated' : 'Category created', type: 'success' })
      closeDialog()
    },
    onError: (e: any) => toast({ title: e?.response?.data?.message || 'Save failed', type: 'error' }),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => categoryAPI.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['categories'] }); toast({ title: 'Category deleted', type: 'success' }) },
    onError: (e: any) => toast({ title: e?.response?.data?.message || 'Cannot delete', type: 'error' }),
  })

  const openCreate = () => { setEditing(null); setForm(empty); setOpen(true) }
  const openEdit = (cat: any) => {
    setEditing(cat)
    setForm({ name: cat.name, description: cat.description || '', parent: cat.parent || '', isActive: cat.isActive })
    setOpen(true)
  }
  const closeDialog = () => { setOpen(false); setEditing(null); setForm(empty) }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    saveMutation.mutate({ ...form, parent: form.parent || null })
  }

  const rootCats = data?.filter((c: any) => !c.parent) || []
  const getChildren = (parentId: string) => data?.filter((c: any) => c.parent === parentId || c.parent?._id === parentId) || []

  return (
    <div>
      <PageHeader title="Categories" description={`${data?.length || 0} categories`}
        actions={<Button size="sm" onClick={openCreate}><Plus size={15} />Add Category</Button>} />

      <div className="bg-white rounded-xl border overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center h-48"><Spinner size={28} /></div>
        ) : !rootCats.length ? (
          <EmptyState icon={<Tag size={40} />} title="No categories yet"
            description="Create your first category to organise products."
            action={<Button size="sm" onClick={openCreate}><Plus size={14} />Add Category</Button>} />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Subcategories</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-20">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rootCats.map((cat: any) => {
                const children = getChildren(cat._id)
                return (
                  <>
                    <TableRow key={cat._id} className="bg-muted/20">
                      <TableCell>
                        <span className="font-semibold text-sm">{cat.name}</span>
                        <p className="text-xs text-muted-foreground font-mono">{cat.slug}</p>
                      </TableCell>
                      <TableCell><span className="text-sm text-muted-foreground">{cat.description || '—'}</span></TableCell>
                      <TableCell><Badge variant="secondary">{children.length}</Badge></TableCell>
                      <TableCell><Badge variant={cat.isActive ? 'success' : 'secondary'}>{cat.isActive ? 'Active' : 'Inactive'}</Badge></TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(cat)}><Pencil size={13} /></Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive"
                            onClick={() => confirm(`Delete "${cat.name}"?`) && deleteMutation.mutate(cat._id)}>
                            <Trash2 size={13} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                    {children.map((child: any) => (
                      <TableRow key={child._id}>
                        <TableCell>
                          <div className="flex items-center gap-2 pl-4">
                            <ChevronRight size={12} className="text-muted-foreground" />
                            <span className="text-sm">{child.name}</span>
                            <p className="text-xs text-muted-foreground font-mono hidden sm:block">{child.slug}</p>
                          </div>
                        </TableCell>
                        <TableCell><span className="text-sm text-muted-foreground">{child.description || '—'}</span></TableCell>
                        <TableCell>—</TableCell>
                        <TableCell><Badge variant={child.isActive ? 'success' : 'secondary'}>{child.isActive ? 'Active' : 'Inactive'}</Badge></TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(child)}><Pencil size={13} /></Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive"
                              onClick={() => confirm(`Delete "${child.name}"?`) && deleteMutation.mutate(child._id)}>
                              <Trash2 size={13} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </>
                )
              })}
            </TableBody>
          </Table>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Category' : 'New Category'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="px-6 space-y-4">
              <div className="space-y-1.5">
                <Label>Name *</Label>
                <Input value={form.name} onChange={e => setForm((p: any) => ({ ...p, name: e.target.value }))} required placeholder="Category name" />
              </div>
              <div className="space-y-1.5">
                <Label>Description</Label>
                <Textarea value={form.description} onChange={e => setForm((p: any) => ({ ...p, description: e.target.value }))} rows={2} placeholder="Brief description" />
              </div>
              <div className="space-y-1.5">
                <Label>Parent Category</Label>
                <select className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                  value={form.parent} onChange={e => setForm((p: any) => ({ ...p, parent: e.target.value }))}>
                  <option value="">— None (root category) —</option>
                  {rootCats.filter((c: any) => c._id !== editing?._id).map((c: any) => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={form.isActive} onChange={e => setForm((p: any) => ({ ...p, isActive: e.target.checked }))} />
                <span className="text-sm">Active</span>
              </label>
            </div>
            <DialogFooter>
              <Button variant="outline" type="button" onClick={closeDialog}>Cancel</Button>
              <Button type="submit" loading={saveMutation.isPending}>{editing ? 'Save Changes' : 'Create'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
