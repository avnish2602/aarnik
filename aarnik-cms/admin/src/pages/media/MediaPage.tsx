import { useState, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { mediaAPI } from '../../services/api'
import { Button, Input, Badge, PageHeader, Spinner, EmptyState } from '../../components/ui'
import { useToast } from '../../components/ui/use-toast'
import { Upload, Trash2, Search, Image as ImageIcon, Copy, Check } from 'lucide-react'

export default function MediaPage() {
  const qc = useQueryClient()
  const { toast } = useToast()
  const fileRef = useRef<HTMLInputElement>(null)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [uploading, setUploading] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const [page, setPage] = useState(1)

  const params: any = { page, limit: 30 }
  if (search) params.search = search

  const { data, isLoading } = useQuery({
    queryKey: ['media', params],
    queryFn: () => mediaAPI.getAll(params).then(r => r.data),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => mediaAPI.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['media'] }); toast({ title: 'Deleted', type: 'success' }) },
  })

  const bulkDeleteMutation = useMutation({
    mutationFn: (ids: string[]) => mediaAPI.bulkDelete(ids),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['media'] }); setSelected(new Set()); toast({ title: `${selected.size} items deleted`, type: 'success' }) },
  })

  const handleUpload = async (files: FileList | null) => {
    if (!files?.length) return
    setUploading(true)
    try {
      const fd = new FormData()
      Array.from(files).forEach(f => fd.append('files', f))
      fd.append('folder', 'aarnik/general')
      await mediaAPI.upload(fd)
      qc.invalidateQueries({ queryKey: ['media'] })
      toast({ title: `${files.length} file(s) uploaded`, type: 'success' })
    } catch { toast({ title: 'Upload failed', type: 'error' }) }
    finally { setUploading(false) }
  }

  const toggleSelect = (id: string) => {
    setSelected(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s })
  }

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url)
    setCopied(url)
    setTimeout(() => setCopied(null), 2000)
  }

  const formatSize = (bytes: number) => {
    if (!bytes) return '—'
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <div>
      <PageHeader
        title="Media Library"
        description={data ? `${data.total} files` : ''}
        actions={
          <div className="flex gap-2">
            {selected.size > 0 && (
              <Button variant="destructive" size="sm" onClick={() => confirm(`Delete ${selected.size} items?`) && bulkDeleteMutation.mutate([...selected])} loading={bulkDeleteMutation.isPending}>
                <Trash2 size={14} />Delete ({selected.size})
              </Button>
            )}
            <Button size="sm" onClick={() => fileRef.current?.click()} loading={uploading}>
              <Upload size={15} />Upload Files
            </Button>
            <input ref={fileRef} type="file" multiple accept="image/*" className="hidden" onChange={e => handleUpload(e.target.files)} />
          </div>
        }
      />

      {/* Drop zone */}
      <label
        className="block border-2 border-dashed border-muted-foreground/25 rounded-xl p-8 text-center mb-6 cursor-pointer hover:border-primary/40 hover:bg-muted/30 transition-all"
        onDragOver={e => e.preventDefault()}
        onDrop={e => { e.preventDefault(); handleUpload(e.dataTransfer.files) }}
      >
        {uploading ? (
          <div className="flex flex-col items-center gap-2"><Spinner size={28} /><p className="text-sm text-muted-foreground">Uploading...</p></div>
        ) : (
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <Upload size={28} /><p className="text-sm font-medium">Drop images here or click to upload</p>
            <p className="text-xs">JPG, PNG, WebP up to 10MB each</p>
          </div>
        )}
        <input type="file" multiple accept="image/*" className="hidden" onChange={e => handleUpload(e.target.files)} />
      </label>

      {/* Search */}
      <div className="relative max-w-xs mb-5">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search files..." value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} className="pl-9" />
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="flex justify-center py-16"><Spinner size={32} /></div>
      ) : !data?.data?.length ? (
        <EmptyState icon={<ImageIcon size={40} />} title="No media yet" description="Upload your first images." />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {data.data.map((item: any) => (
            <div
              key={item._id}
              className={`group relative aspect-square rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${selected.has(item._id) ? 'border-primary ring-2 ring-primary/20' : 'border-transparent hover:border-muted-foreground/30'}`}
              onClick={() => toggleSelect(item._id)}
            >
              <img src={item.url} alt={item.alt || item.filename} className="w-full h-full object-cover bg-muted" />
              {selected.has(item._id) && (
                <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                  <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                    <Check size={13} className="text-white" />
                  </div>
                </div>
              )}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all opacity-0 group-hover:opacity-100 flex items-end">
                <div className="w-full p-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={e => { e.stopPropagation(); copyUrl(item.url) }}
                    className="p-1.5 rounded-md bg-white/20 hover:bg-white/40 text-white"
                    title="Copy URL"
                  >
                    {copied === item.url ? <Check size={12} /> : <Copy size={12} />}
                  </button>
                  <button
                    type="button"
                    onClick={e => { e.stopPropagation(); confirm('Delete this file?') && deleteMutation.mutate(item._id) }}
                    className="p-1.5 rounded-md bg-white/20 hover:bg-red-500/80 text-white"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {data && data.pages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-6">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
          <span className="text-sm text-muted-foreground">Page {page} of {data.pages}</span>
          <Button variant="outline" size="sm" disabled={page >= data.pages} onClick={() => setPage(p => p + 1)}>Next</Button>
        </div>
      )}
    </div>
  )
}
