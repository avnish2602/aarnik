import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { productAPI, categoryAPI, mediaAPI } from '../../services/api'
import {
  Button, Input, Textarea, Label, Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
  Card, CardContent, CardHeader, CardTitle, Spinner, Badge
} from '../../components/ui'
import { useToast } from '../../components/ui/use-toast'
import { ArrowLeft, Upload, X, Star } from 'lucide-react'
import { Link } from 'react-router-dom'

const emptyForm = {
  name: '', description: '', shortDescription: '', sku: '', price: '', comparePrice: '',
  category: '', stock: '0', status: 'draft', isFeatured: false, isNewArrival: false,
  tags: '', seo: { metaTitle: '', metaDescription: '' }
}

export default function ProductFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { toast } = useToast()
  const isEdit = !!id

  const [form, setForm] = useState<any>(emptyForm)
  const [images, setImages] = useState<any[]>([])
  const [uploading, setUploading] = useState(false)

  const { data: product, isLoading: loadingProduct } = useQuery({
    queryKey: ['product', id], queryFn: () => productAPI.getById(id!).then(r => r.data.data), enabled: isEdit,
  })

  const { data: categoriesData } = useQuery({
    queryKey: ['categories-flat'], queryFn: () => categoryAPI.getAll().then(r => r.data.data),
  })

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name || '', description: product.description || '',
        shortDescription: product.shortDescription || '', sku: product.sku || '',
        price: product.price || '', comparePrice: product.comparePrice || '',
        category: product.category?._id || '', stock: product.stock ?? 0,
        status: product.status || 'draft', isFeatured: product.isFeatured || false,
        isNewArrival: product.isNewArrival || false,
        tags: product.tags?.join(', ') || '',
        seo: { metaTitle: product.seo?.metaTitle || '', metaDescription: product.seo?.metaDescription || '' }
      })
      setImages(product.images || [])
    }
  }, [product])

  const saveMutation = useMutation({
    mutationFn: (data: any) => isEdit ? productAPI.update(id!, data) : productAPI.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] })
      toast({ title: isEdit ? 'Product updated!' : 'Product created!', type: 'success' })
      navigate('/products')
    },
    onError: (e: any) => toast({ title: e?.response?.data?.message || 'Save failed', type: 'error' }),
  })

  const handleImageUpload = async (files: FileList | null) => {
    if (!files?.length) return
    setUploading(true)
    try {
      const fd = new FormData()
      Array.from(files).forEach(f => fd.append('images', f))
      fd.append('folder', 'aarnik/products')
      const { data } = await productAPI.uploadImages(fd)
      setImages(prev => [...prev, ...data.data])
      toast({ title: `${data.data.length} image(s) uploaded`, type: 'success' })
    } catch {
      toast({ title: 'Image upload failed', type: 'error' })
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const payload = {
      ...form,
      price: Number(form.price),
      comparePrice: form.comparePrice ? Number(form.comparePrice) : undefined,
      stock: Number(form.stock),
      tags: form.tags ? form.tags.split(',').map((t: string) => t.trim()).filter(Boolean) : [],
      images,
    }
    saveMutation.mutate(payload)
  }

  const setMain = (idx: number) => setImages(prev => prev.map((img, i) => ({ ...img, isMain: i === idx })))
  const removeImage = (idx: number) => setImages(prev => prev.filter((_, i) => i !== idx))

  if (isEdit && loadingProduct) return <div className="flex justify-center py-20"><Spinner size={32} /></div>

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex items-center gap-4 mb-6">
        <Link to="/products"><Button variant="ghost" size="icon" type="button"><ArrowLeft size={18} /></Button></Link>
        <div>
          <h1 className="text-xl font-semibold">{isEdit ? 'Edit Product' : 'New Product'}</h1>
          <p className="text-sm text-muted-foreground">{isEdit ? `Editing "${product?.name}"` : 'Add a new product to your store'}</p>
        </div>
        <div className="ml-auto flex gap-2">
          <Button type="button" variant="outline" onClick={() => navigate('/products')}>Cancel</Button>
          <Button type="submit" loading={saveMutation.isPending}>
            {isEdit ? 'Save Changes' : 'Create Product'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle>Basic Information</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="name">Product Name *</Label>
                <Input id="name" value={form.name} onChange={e => setForm((p: any) => ({ ...p, name: e.target.value }))} required placeholder="e.g. Teak Wood Sofa" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="shortDescription">Short Description</Label>
                <Input id="shortDescription" value={form.shortDescription} onChange={e => setForm((p: any) => ({ ...p, shortDescription: e.target.value }))} placeholder="Brief summary (shown on cards)" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="description">Full Description *</Label>
                <Textarea id="description" value={form.description} onChange={e => setForm((p: any) => ({ ...p, description: e.target.value }))} required rows={5} placeholder="Detailed product description..." />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tags">Tags (comma separated)</Label>
                <Input id="tags" value={form.tags} onChange={e => setForm((p: any) => ({ ...p, tags: e.target.value }))} placeholder="wood, handmade, premium" />
              </div>
            </CardContent>
          </Card>

          {/* Images */}
          <Card>
            <CardHeader><CardTitle>Product Images</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-4">
                {images.map((img, i) => (
                  <div key={i} className="relative group aspect-square">
                    <img src={img.url} alt={img.alt} className="w-full h-full object-cover rounded-lg border" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-1">
                      <button type="button" onClick={() => setMain(i)} title="Set as main"
                        className="p-1 rounded bg-white/20 hover:bg-white/40 text-white">
                        <Star size={12} className={img.isMain ? 'fill-amber-400 text-amber-400' : ''} />
                      </button>
                      <button type="button" onClick={() => removeImage(i)}
                        className="p-1 rounded bg-white/20 hover:bg-red-500/80 text-white">
                        <X size={12} />
                      </button>
                    </div>
                    {img.isMain && <span className="absolute top-1 left-1 bg-amber-500 text-white text-[10px] px-1.5 py-0.5 rounded font-medium">Main</span>}
                  </div>
                ))}
                <label className="aspect-square border-2 border-dashed border-muted-foreground/30 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-colors">
                  {uploading ? <Spinner size={20} /> : <><Upload size={20} className="text-muted-foreground mb-1" /><span className="text-xs text-muted-foreground">Upload</span></>}
                  <input type="file" multiple accept="image/*" className="hidden" onChange={e => handleImageUpload(e.target.files)} disabled={uploading} />
                </label>
              </div>
              <p className="text-xs text-muted-foreground">Click the ★ on an image to set it as the main image. JPG, PNG, WebP up to 10MB.</p>
            </CardContent>
          </Card>

          {/* SEO */}
          <Card>
            <CardHeader><CardTitle>SEO</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Meta Title</Label>
                <Input value={form.seo.metaTitle} onChange={e => setForm((p: any) => ({ ...p, seo: { ...p.seo, metaTitle: e.target.value } }))} placeholder="SEO page title" />
              </div>
              <div className="space-y-1.5">
                <Label>Meta Description</Label>
                <Textarea value={form.seo.metaDescription} onChange={e => setForm((p: any) => ({ ...p, seo: { ...p.seo, metaDescription: e.target.value } }))} rows={2} placeholder="SEO meta description (150–160 chars)" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Status & Visibility</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Status</Label>
                <Select value={form.status} onValueChange={v => setForm((p: any) => ({ ...p, status: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" className="rounded" checked={form.isFeatured} onChange={e => setForm((p: any) => ({ ...p, isFeatured: e.target.checked }))} />
                <span className="text-sm">Featured product</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" className="rounded" checked={form.isNewArrival} onChange={e => setForm((p: any) => ({ ...p, isNewArrival: e.target.checked }))} />
                <span className="text-sm">New arrival</span>
              </label>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Pricing</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Price (₹) *</Label>
                <Input type="number" min="0" step="0.01" value={form.price} onChange={e => setForm((p: any) => ({ ...p, price: e.target.value }))} required placeholder="0.00" />
              </div>
              <div className="space-y-1.5">
                <Label>Compare Price (₹)</Label>
                <Input type="number" min="0" step="0.01" value={form.comparePrice} onChange={e => setForm((p: any) => ({ ...p, comparePrice: e.target.value }))} placeholder="Original price (for discount display)" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Inventory</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>SKU</Label>
                <Input value={form.sku} onChange={e => setForm((p: any) => ({ ...p, sku: e.target.value.toUpperCase() }))} placeholder="ARN-001" />
              </div>
              <div className="space-y-1.5">
                <Label>Stock Quantity</Label>
                <Input type="number" min="0" value={form.stock} onChange={e => setForm((p: any) => ({ ...p, stock: e.target.value }))} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Category</CardTitle></CardHeader>
            <CardContent>
              <Select value={form.category} onValueChange={v => setForm((p: any) => ({ ...p, category: v }))}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  {(categoriesData || []).map((c: any) => (
                    <SelectItem key={c._id} value={c._id}>{c.parent ? `— ${c.name}` : c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}
