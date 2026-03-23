import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { settingsAPI } from '../../services/api'
import { Button, Input, Label, Card, CardHeader, CardTitle, CardContent, PageHeader, Spinner } from '../../components/ui'
import { useToast } from '../../components/ui/use-toast'
import { Save } from 'lucide-react'

const settingGroups = [
  {
    group: 'general',
    title: 'General',
    fields: [
      { key: 'site_name', label: 'Site Name', placeholder: 'Aarnik' },
      { key: 'site_tagline', label: 'Tagline', placeholder: 'Crafted with Care' },
      { key: 'currency', label: 'Currency Code', placeholder: 'INR' },
    ],
  },
  {
    group: 'contact',
    title: 'Contact Info',
    fields: [
      { key: 'contact_email', label: 'Email', placeholder: 'hello@aarnik.com' },
      { key: 'contact_phone', label: 'Phone', placeholder: '+91 98765 43210' },
      { key: 'contact_address', label: 'Address', placeholder: 'Mumbai, India' },
    ],
  },
  {
    group: 'social',
    title: 'Social Links',
    fields: [
      { key: 'social_instagram', label: 'Instagram URL', placeholder: 'https://instagram.com/aarnik' },
      { key: 'social_facebook', label: 'Facebook URL', placeholder: 'https://facebook.com/aarnik' },
      { key: 'social_twitter', label: 'Twitter / X URL', placeholder: 'https://twitter.com/aarnik' },
      { key: 'social_youtube', label: 'YouTube URL', placeholder: 'https://youtube.com/@aarnik' },
      { key: 'social_pinterest', label: 'Pinterest URL', placeholder: 'https://pinterest.com/aarnik' },
    ],
  },
  {
    group: 'seo',
    title: 'SEO',
    fields: [
      { key: 'seo_meta_title', label: 'Default Meta Title', placeholder: 'Aarnik — Handcrafted Furniture' },
      { key: 'seo_meta_description', label: 'Default Meta Description', placeholder: '...' },
      { key: 'google_analytics_id', label: 'Google Analytics ID', placeholder: 'G-XXXXXXXXXX' },
    ],
  },
  {
    group: 'shipping',
    title: 'Shipping',
    fields: [
      { key: 'free_shipping_threshold', label: 'Free Shipping Above (₹)', placeholder: '5000' },
      { key: 'default_shipping_cost', label: 'Default Shipping Cost (₹)', placeholder: '299' },
    ],
  },
]

export default function SettingsPage() {
  const qc = useQueryClient()
  const { toast } = useToast()
  const [values, setValues] = useState<Record<string, string>>({})
  const [savingGroup, setSavingGroup] = useState<string | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: () => settingsAPI.getAll().then(r => r.data.data),
  })

  useEffect(() => {
    if (data) {
      const map: Record<string, string> = {}
      data.forEach((s: any) => { map[s.key] = s.value || '' })
      setValues(map)
    }
  }, [data])

  const saveMutation = useMutation({
    mutationFn: (updates: object) => settingsAPI.update(updates),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['settings'] }); toast({ title: 'Settings saved', type: 'success' }) },
    onError: () => toast({ title: 'Failed to save', type: 'error' }),
    onSettled: () => setSavingGroup(null),
  })

  const saveGroup = (group: typeof settingGroups[number]) => {
    setSavingGroup(group.group)
    const updates: Record<string, string> = {}
    group.fields.forEach(f => { updates[f.key] = values[f.key] || '' })
    saveMutation.mutate(updates)
  }

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size={32} /></div>

  return (
    <div>
      <PageHeader title="Settings" description="Configure your website" />
      <div className="space-y-6 max-w-2xl">
        {settingGroups.map(group => (
          <Card key={group.group}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{group.title}</CardTitle>
                <Button size="sm" onClick={() => saveGroup(group)} loading={savingGroup === group.group}>
                  <Save size={14} />Save
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {group.fields.map(field => (
                <div key={field.key} className="space-y-1.5">
                  <Label htmlFor={field.key}>{field.label}</Label>
                  <Input
                    id={field.key}
                    value={values[field.key] || ''}
                    onChange={e => setValues(p => ({ ...p, [field.key]: e.target.value }))}
                    placeholder={field.placeholder}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
