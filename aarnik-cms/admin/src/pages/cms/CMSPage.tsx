import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { cmsAPI } from '../../services/api'
import {
  Button, Input, Textarea, Label, Badge, Card, CardHeader, CardTitle, CardContent,
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
  PageHeader, Spinner
} from '../../components/ui'
import { useToast } from '../../components/ui/use-toast'
import { Plus, Pencil, Trash2, Globe, Image as ImageIcon, Star, FileText } from 'lucide-react'

type Tab = 'homepage' | 'banners' | 'testimonials' | 'pages'

export default function CMSPage() {
  const [tab, setTab] = useState<Tab>('homepage')

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'homepage', label: 'Homepage', icon: <Globe size={15} /> },
    { key: 'banners', label: 'Banners', icon: <ImageIcon size={15} /> },
    { key: 'testimonials', label: 'Testimonials', icon: <Star size={15} /> },
    { key: 'pages', label: 'Pages', icon: <FileText size={15} /> },
  ]

  return (
    <div>
      <PageHeader title="CMS" description="Manage website content" />
      <div className="flex gap-1 mb-6 bg-muted p-1 rounded-lg w-fit">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium transition-all ${tab === t.key ? 'bg-white shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
            {t.icon}{t.label}
          </button>
        ))}
      </div>
      {tab === 'homepage' && <HomepageTab />}
      {tab === 'banners' && <BannersTab />}
      {tab === 'testimonials' && <TestimonialsTab />}
      {tab === 'pages' && <PagesTab />}
    </div>
  )
}

// ─── Homepage Section Editor ──────────────────────────────────
function HomepageTab() {
  const qc = useQueryClient()
  const { toast } = useToast()
  const [saving, setSaving] = useState<string | null>(null)
  const [sections, setSections] = useState<Record<string, any>>({})

  const { data, isLoading } = useQuery({
    queryKey: ['cms-homepage'],
    queryFn: () => cmsAPI.getHomepage().then(r => {
      const d = r.data.data; setSections(d); return d
    }),
  })

  const sectionKeys = ['hero', 'features', 'new_arrivals', 'about', 'cta']

  const save = async (key: string) => {
    setSaving(key)
    try {
      await cmsAPI.updateHomepageSection(key, sections[key] || {})
      qc.invalidateQueries({ queryKey: ['cms-homepage'] })
      toast({ title: `"${key}" section saved`, type: 'success' })
    } catch { toast({ title: 'Save failed', type: 'error' }) }
    finally { setSaving(null) }
  }

  const update = (key: string, field: string, value: string) =>
    setSections(p => ({ ...p, [key]: { ...p[key], [field]: value } }))

  if (isLoading) return <div className="flex justify-center py-16"><Spinner size={28} /></div>

  return (
    <div className="space-y-6">
      {sectionKeys.map(key => {
        const s = sections[key] || {}
        return (
          <Card key={key}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="capitalize">{key.replace('_', ' ')} Section</CardTitle>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" checked={s.isActive !== false} onChange={e => update(key, 'isActive', e.target.checked as any)} />
                    Active
                  </label>
                  <Button size="sm" onClick={() => save(key)} loading={saving === key}>Save</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Title</Label>
                <Input value={s.title || ''} onChange={e => update(key, 'title', e.target.value)} placeholder="Section title" />
              </div>
              <div className="space-y-1.5">
                <Label>Subtitle</Label>
                <Input value={s.subtitle || ''} onChange={e => update(key, 'subtitle', e.target.value)} placeholder="Subtitle or tagline" />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Description</Label>
                <Textarea value={s.description || ''} onChange={e => update(key, 'description', e.target.value)} rows={2} placeholder="Section description" />
              </div>
              <div className="space-y-1.5">
                <Label>Button Text</Label>
                <Input value={s.buttonText || ''} onChange={e => update(key, 'buttonText', e.target.value)} placeholder="e.g. Shop Now" />
              </div>
              <div className="space-y-1.5">
                <Label>Button Link</Label>
                <Input value={s.buttonLink || ''} onChange={e => update(key, 'buttonLink', e.target.value)} placeholder="/products" />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Background Image URL</Label>
                <Input value={s.backgroundImage || ''} onChange={e => update(key, 'backgroundImage', e.target.value)} placeholder="https://..." />
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

// ─── Banners ──────────────────────────────────────────────────
function BannersTab() {
  const qc = useQueryClient()
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState({ title: '', subtitle: '', image: '', link: '', buttonText: '', position: 'hero', isActive: true })

  const { data, isLoading } = useQuery({ queryKey: ['banners-admin'], queryFn: () => cmsAPI.getAllBanners().then(r => r.data.data) })

  const saveMutation = useMutation({
    mutationFn: (d: any) => editing ? cmsAPI.updateBanner(editing._id, d) : cmsAPI.createBanner(d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['banners-admin'] }); toast({ title: 'Banner saved', type: 'success' }); setOpen(false) },
    onError: () => toast({ title: 'Save failed', type: 'error' }),
  })
  const deleteMutation = useMutation({
    mutationFn: (id: string) => cmsAPI.deleteBanner(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['banners-admin'] }); toast({ title: 'Banner deleted', type: 'success' }) },
  })

  const openCreate = () => { setEditing(null); setForm({ title: '', subtitle: '', image: '', link: '', buttonText: '', position: 'hero', isActive: true }); setOpen(true) }
  const openEdit = (b: any) => { setEditing(b); setForm({ title: b.title || '', subtitle: b.subtitle || '', image: b.image || '', link: b.link || '', buttonText: b.buttonText || '', position: b.position || 'hero', isActive: b.isActive }); setOpen(true) }

  return (
    <div>
      <div className="flex justify-end mb-4"><Button size="sm" onClick={openCreate}><Plus size={15} />Add Banner</Button></div>
      <div className="bg-white rounded-xl border overflow-hidden">
        {isLoading ? <div className="flex justify-center py-12"><Spinner size={24} /></div> : (
          <Table>
            <TableHeader><TableRow><TableHead>Banner</TableHead><TableHead>Position</TableHead><TableHead>Status</TableHead><TableHead className="w-20">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {(data || []).map((b: any) => (
                <TableRow key={b._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {b.image && <img src={b.image} alt={b.title} className="w-16 h-10 object-cover rounded-md bg-muted" />}
                      <div><p className="text-sm font-medium">{b.title || 'Untitled'}</p><p className="text-xs text-muted-foreground">{b.subtitle}</p></div>
                    </div>
                  </TableCell>
                  <TableCell><Badge variant="secondary" className="capitalize">{b.position}</Badge></TableCell>
                  <TableCell><Badge variant={b.isActive ? 'success' : 'secondary'}>{b.isActive ? 'Active' : 'Inactive'}</Badge></TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(b)}><Pencil size={13} /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => confirm('Delete banner?') && deleteMutation.mutate(b._id)}><Trash2 size={13} /></Button>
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
          <DialogHeader><DialogTitle>{editing ? 'Edit Banner' : 'New Banner'}</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); saveMutation.mutate(form) }}>
            <div className="px-6 space-y-4">
              {[['title', 'Title'], ['subtitle', 'Subtitle'], ['image', 'Image URL *'], ['link', 'Link URL'], ['buttonText', 'Button Text']].map(([field, label]) => (
                <div key={field} className="space-y-1.5">
                  <Label>{label}</Label>
                  <Input value={(form as any)[field]} onChange={e => setForm(p => ({ ...p, [field]: e.target.value }))} required={field === 'image'} placeholder={field === 'image' ? 'https://...' : ''} />
                </div>
              ))}
              <div className="space-y-1.5">
                <Label>Position</Label>
                <select className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                  value={form.position} onChange={e => setForm(p => ({ ...p, position: e.target.value }))}>
                  {['hero', 'top', 'middle', 'bottom', 'sidebar'].map(p => <option key={p} value={p} className="capitalize">{p}</option>)}
                </select>
              </div>
              <label className="flex items-center gap-2 cursor-pointer text-sm">
                <input type="checkbox" checked={form.isActive} onChange={e => setForm(p => ({ ...p, isActive: e.target.checked }))} />Active
              </label>
            </div>
            <DialogFooter>
              <Button variant="outline" type="button" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" loading={saveMutation.isPending}>Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── Testimonials ─────────────────────────────────────────────
function TestimonialsTab() {
  const qc = useQueryClient()
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState({ name: '', role: '', company: '', content: '', rating: 5, isActive: true, isFeatured: false })

  const { data, isLoading } = useQuery({ queryKey: ['testimonials-admin'], queryFn: () => cmsAPI.getAllTestimonials().then(r => r.data.data) })

  const saveMutation = useMutation({
    mutationFn: (d: any) => editing ? cmsAPI.updateTestimonial(editing._id, d) : cmsAPI.createTestimonial(d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['testimonials-admin'] }); toast({ title: 'Testimonial saved', type: 'success' }); setOpen(false) },
  })
  const deleteMutation = useMutation({
    mutationFn: (id: string) => cmsAPI.deleteTestimonial(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['testimonials-admin'] }); toast({ title: 'Deleted', type: 'success' }) },
  })

  const openCreate = () => { setEditing(null); setForm({ name: '', role: '', company: '', content: '', rating: 5, isActive: true, isFeatured: false }); setOpen(true) }
  const openEdit = (t: any) => { setEditing(t); setForm({ name: t.name, role: t.role || '', company: t.company || '', content: t.content, rating: t.rating, isActive: t.isActive, isFeatured: t.isFeatured }); setOpen(true) }

  return (
    <div>
      <div className="flex justify-end mb-4"><Button size="sm" onClick={openCreate}><Plus size={15} />Add Testimonial</Button></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? <div className="flex justify-center py-12 col-span-3"><Spinner size={24} /></div> :
          (data || []).map((t: any) => (
            <Card key={t._id}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex text-amber-400">{Array.from({ length: t.rating }).map((_, i) => <Star key={i} size={13} fill="currentColor" />)}</div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => openEdit(t)}><Pencil size={11} /></Button>
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => confirm('Delete?') && deleteMutation.mutate(t._id)}><Trash2 size={11} /></Button>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-3 line-clamp-3">"{t.content}"</p>
                <div className="flex items-center justify-between">
                  <div><p className="text-sm font-medium">{t.name}</p><p className="text-xs text-muted-foreground">{t.role}{t.company && `, ${t.company}`}</p></div>
                  <div className="flex gap-1">
                    {t.isFeatured && <Badge variant="warning" className="text-[10px]">Featured</Badge>}
                    <Badge variant={t.isActive ? 'success' : 'secondary'} className="text-[10px]">{t.isActive ? 'Active' : 'Off'}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit Testimonial' : 'New Testimonial'}</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); saveMutation.mutate(form) }}>
            <div className="px-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5"><Label>Name *</Label><Input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required /></div>
                <div className="space-y-1.5"><Label>Role</Label><Input value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))} /></div>
              </div>
              <div className="space-y-1.5"><Label>Company</Label><Input value={form.company} onChange={e => setForm(p => ({ ...p, company: e.target.value }))} /></div>
              <div className="space-y-1.5"><Label>Content *</Label><Textarea value={form.content} onChange={e => setForm(p => ({ ...p, content: e.target.value }))} required rows={3} /></div>
              <div className="space-y-1.5">
                <Label>Rating</Label>
                <select className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                  value={form.rating} onChange={e => setForm(p => ({ ...p, rating: Number(e.target.value) }))}>
                  {[5,4,3,2,1].map(r => <option key={r} value={r}>{r} stars</option>)}
                </select>
              </div>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={form.isActive} onChange={e => setForm(p => ({ ...p, isActive: e.target.checked }))} />Active</label>
                <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={form.isFeatured} onChange={e => setForm(p => ({ ...p, isFeatured: e.target.checked }))} />Featured</label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" type="button" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" loading={saveMutation.isPending}>Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── Pages ────────────────────────────────────────────────────
function PagesTab() {
  const qc = useQueryClient()
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState({ title: '', content: '', excerpt: '', isPublished: false, metaTitle: '', metaDescription: '' })

  const { data, isLoading } = useQuery({ queryKey: ['pages'], queryFn: () => cmsAPI.getPages().then(r => r.data.data) })

  const saveMutation = useMutation({
    mutationFn: (d: any) => editing ? cmsAPI.updatePage(editing._id, d) : cmsAPI.createPage(d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['pages'] }); toast({ title: 'Page saved', type: 'success' }); setOpen(false) },
  })
  const deleteMutation = useMutation({
    mutationFn: (id: string) => cmsAPI.deletePage(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['pages'] }); toast({ title: 'Page deleted', type: 'success' }) },
  })

  const openCreate = () => { setEditing(null); setForm({ title: '', content: '', excerpt: '', isPublished: false, metaTitle: '', metaDescription: '' }); setOpen(true) }
  const openEdit = (p: any) => {
    setEditing(p)
    cmsAPI.getPage(p._id).then(r => {
      const pg = r.data.data
      setForm({ title: pg.title, content: pg.content || '', excerpt: pg.excerpt || '', isPublished: pg.isPublished, metaTitle: pg.metaTitle || '', metaDescription: pg.metaDescription || '' })
    })
    setOpen(true)
  }

  return (
    <div>
      <div className="flex justify-end mb-4"><Button size="sm" onClick={openCreate}><Plus size={15} />Add Page</Button></div>
      <div className="bg-white rounded-xl border overflow-hidden">
        {isLoading ? <div className="flex justify-center py-12"><Spinner size={24} /></div> : (
          <Table>
            <TableHeader><TableRow><TableHead>Title</TableHead><TableHead>Slug</TableHead><TableHead>Status</TableHead><TableHead>Updated</TableHead><TableHead className="w-20">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {(data || []).map((p: any) => (
                <TableRow key={p._id}>
                  <TableCell><span className="font-medium text-sm">{p.title}</span></TableCell>
                  <TableCell><span className="text-xs font-mono text-muted-foreground">/{p.slug}</span></TableCell>
                  <TableCell><Badge variant={p.isPublished ? 'success' : 'warning'}>{p.isPublished ? 'Published' : 'Draft'}</Badge></TableCell>
                  <TableCell><span className="text-xs text-muted-foreground">{new Date(p.updatedAt).toLocaleDateString()}</span></TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(p)}><Pencil size={13} /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => confirm('Delete page?') && deleteMutation.mutate(p._id)}><Trash2 size={13} /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>{editing ? 'Edit Page' : 'New Page'}</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); saveMutation.mutate(form) }}>
            <div className="px-6 space-y-4">
              <div className="space-y-1.5"><Label>Title *</Label><Input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required /></div>
              <div className="space-y-1.5"><Label>Excerpt</Label><Textarea value={form.excerpt} onChange={e => setForm(p => ({ ...p, excerpt: e.target.value }))} rows={2} placeholder="Short summary" /></div>
              <div className="space-y-1.5"><Label>Content (HTML/Markdown)</Label><Textarea value={form.content} onChange={e => setForm(p => ({ ...p, content: e.target.value }))} rows={8} placeholder="<h2>About Us</h2><p>...</p>" className="font-mono text-xs" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5"><Label>Meta Title</Label><Input value={form.metaTitle} onChange={e => setForm(p => ({ ...p, metaTitle: e.target.value }))} /></div>
                <div className="space-y-1.5"><Label>Meta Description</Label><Input value={form.metaDescription} onChange={e => setForm(p => ({ ...p, metaDescription: e.target.value }))} /></div>
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={form.isPublished} onChange={e => setForm(p => ({ ...p, isPublished: e.target.checked }))} />Published</label>
            </div>
            <DialogFooter>
              <Button variant="outline" type="button" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" loading={saveMutation.isPending}>Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
