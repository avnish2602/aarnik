import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { authAPI } from '../../services/api'
import {
  Button, Input, Label, Badge, Card,
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
  PageHeader, Spinner
} from '../../components/ui'
import { useToast } from '../../components/ui/use-toast'
import { Plus, Pencil, Trash2, Users } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'

const empty = { name: '', email: '', password: '', role: 'editor', isActive: true }

export default function UsersPage() {
  const qc = useQueryClient()
  const { toast } = useToast()
  const { user: me } = useAuthStore()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState<any>(empty)

  const { data, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => authAPI.getUsers().then(r => r.data.data),
  })

  const saveMutation = useMutation({
    mutationFn: (d: any) => editing ? authAPI.updateUser(editing._id, d) : authAPI.createUser(d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); toast({ title: editing ? 'User updated' : 'User created', type: 'success' }); closeDialog() },
    onError: (e: any) => toast({ title: e?.response?.data?.message || 'Save failed', type: 'error' }),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => authAPI.deleteUser(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); toast({ title: 'User deleted', type: 'success' }) },
    onError: (e: any) => toast({ title: e?.response?.data?.message || 'Delete failed', type: 'error' }),
  })

  const openCreate = () => { setEditing(null); setForm(empty); setOpen(true) }
  const openEdit = (u: any) => { setEditing(u); setForm({ name: u.name, email: u.email, password: '', role: u.role, isActive: u.isActive }); setOpen(true) }
  const closeDialog = () => { setOpen(false); setEditing(null); setForm(empty) }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const payload: any = { name: form.name, email: form.email, role: form.role, isActive: form.isActive }
    if (!editing || form.password) payload.password = form.password
    saveMutation.mutate(payload)
  }

  return (
    <div>
      <PageHeader title="Team Members" description="Manage admin panel access"
        actions={<Button size="sm" onClick={openCreate}><Plus size={15} />Add User</Button>} />

      <div className="bg-white rounded-xl border overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-12"><Spinner size={28} /></div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Login</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="w-20">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data || []).map((u: any) => (
                <TableRow key={u._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-amber-500 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                        {u.name?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{u.name} {u._id === me?.id && <span className="text-xs text-muted-foreground">(you)</span>}</p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell><Badge variant={u.role === 'admin' ? 'info' : 'secondary'} className="capitalize">{u.role}</Badge></TableCell>
                  <TableCell><Badge variant={u.isActive ? 'success' : 'error'}>{u.isActive ? 'Active' : 'Inactive'}</Badge></TableCell>
                  <TableCell><span className="text-xs text-muted-foreground">{u.lastLogin ? new Date(u.lastLogin).toLocaleDateString('en-IN') : 'Never'}</span></TableCell>
                  <TableCell><span className="text-xs text-muted-foreground">{new Date(u.createdAt).toLocaleDateString('en-IN')}</span></TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(u)}><Pencil size={13} /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive"
                        disabled={u._id === me?.id}
                        onClick={() => confirm(`Delete user "${u.name}"?`) && deleteMutation.mutate(u._id)}>
                        <Trash2 size={13} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit User' : 'New Team Member'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="px-6 space-y-4">
              <div className="space-y-1.5">
                <Label>Full Name *</Label>
                <Input value={form.name} onChange={e => setForm((p: any) => ({ ...p, name: e.target.value }))} required />
              </div>
              <div className="space-y-1.5">
                <Label>Email *</Label>
                <Input type="email" value={form.email} onChange={e => setForm((p: any) => ({ ...p, email: e.target.value }))} required />
              </div>
              <div className="space-y-1.5">
                <Label>{editing ? 'New Password (leave blank to keep current)' : 'Password *'}</Label>
                <Input type="password" value={form.password} onChange={e => setForm((p: any) => ({ ...p, password: e.target.value }))} required={!editing} minLength={8} placeholder={editing ? 'Leave blank to keep current' : 'Min 8 characters'} />
              </div>
              <div className="space-y-1.5">
                <Label>Role</Label>
                <select className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                  value={form.role} onChange={e => setForm((p: any) => ({ ...p, role: e.target.value }))}>
                  <option value="editor">Editor — Can manage products & content</option>
                  <option value="admin">Admin — Full access</option>
                </select>
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={form.isActive} onChange={e => setForm((p: any) => ({ ...p, isActive: e.target.checked }))} />
                Account active
              </label>
            </div>
            <DialogFooter>
              <Button variant="outline" type="button" onClick={closeDialog}>Cancel</Button>
              <Button type="submit" loading={saveMutation.isPending}>{editing ? 'Save Changes' : 'Create User'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
