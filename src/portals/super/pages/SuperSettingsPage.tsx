import { useState } from 'react'
import { Save, ToggleLeft, ToggleRight } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { DataCard } from '@/components/ui/DataCard'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { SUPER_MOCK_SETTINGS, type SuperMockSetting } from '@/mock/super.mock'
import { cn } from '@/lib/cn'

function groupBy<T>(arr: T[], key: (item: T) => string): Record<string, T[]> {
  return arr.reduce<Record<string, T[]>>((acc, item) => {
    const k = key(item)
    if (!acc[k]) acc[k] = []
    acc[k].push(item)
    return acc
  }, {})
}

function SettingRow({
  setting,
  value,
  onChange,
}: {
  setting: SuperMockSetting
  value: string
  onChange: (v: string) => void
}) {
  if (setting.type === 'toggle') {
    const isOn = value === 'true'
    return (
      <div className="flex items-start justify-between gap-4 py-3 border-b border-slate-100 last:border-0">
        <div className="flex-1">
          <p className="text-sm font-medium text-slate-800">{setting.label}</p>
          <p className="text-xs text-slate-500 mt-0.5">{setting.description}</p>
        </div>
        <button
          onClick={() => onChange(isOn ? 'false' : 'true')}
          className={cn('flex-shrink-0 transition-colors', isOn ? 'text-primary-600' : 'text-slate-400')}
        >
          {isOn ? <ToggleRight className="h-6 w-6" /> : <ToggleLeft className="h-6 w-6" />}
        </button>
      </div>
    )
  }

  if (setting.type === 'select' && setting.options) {
    return (
      <div className="flex items-start gap-4 py-3 border-b border-slate-100 last:border-0">
        <div className="flex-1">
          <p className="text-sm font-medium text-slate-800">{setting.label}</p>
          <p className="text-xs text-slate-500 mt-0.5">{setting.description}</p>
        </div>
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-300"
        >
          {setting.options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>
    )
  }

  return (
    <div className="flex items-start gap-4 py-3 border-b border-slate-100 last:border-0">
      <div className="flex-1">
        <p className="text-sm font-medium text-slate-800">{setting.label}</p>
        <p className="text-xs text-slate-500 mt-0.5">{setting.description}</p>
      </div>
      <div className="w-52">
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          type={setting.type === 'number' ? 'number' : 'text'}
        />
      </div>
    </div>
  )
}

export function SuperSettingsPage() {
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(SUPER_MOCK_SETTINGS.map((s) => [s.key, s.value])),
  )
  const [saved, setSaved] = useState(false)

  const grouped = groupBy(SUPER_MOCK_SETTINGS, (s) => s.group)

  function handleSave() {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <Breadcrumb items={[{ label: '슈퍼 어드민' }, { label: '시스템 설정' }]} />
      <PageHeader
        title="시스템 설정"
        subtitle="플랫폼 전반 설정을 관리합니다"
        actions={
          <Button
            variant="primary"
            leftIcon={<Save className="h-4 w-4" />}
            onClick={handleSave}
          >
            {saved ? '저장됨 ✓' : '저장'}
          </Button>
        }
      />

      {Object.entries(grouped).map(([group, settings]) => (
        <DataCard key={group} title={group}>
          {settings.map((setting) => (
            <SettingRow
              key={setting.key}
              setting={setting}
              value={values[setting.key] ?? setting.value}
              onChange={(v) => setValues((prev) => ({ ...prev, [setting.key]: v }))}
            />
          ))}
        </DataCard>
      ))}

      <p className="text-xs text-slate-400 text-center">
        설정 저장은 Supabase 연결 후 실제 반영됩니다. 현재는 로컬 상태만 변경됩니다.
      </p>
    </div>
  )
}

