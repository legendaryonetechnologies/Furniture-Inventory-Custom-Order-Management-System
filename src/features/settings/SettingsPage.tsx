import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Save } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/database/db';
import { useAppStore } from '@/stores/appStore';
import { Button, Card, Input, Label, PageHeader, Select } from '@/components/ui/primitives';
import { paiseToRupees, rupeesToPaise } from '@/utils/format';

export function SettingsPage() {
  const settings = useLiveQuery(() => db.settings.get('default'));
  const { theme, setTheme } = useAppStore();

  const [businessName, setBusinessName] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [taxPercent, setTaxPercent] = useState('18');
  const [deliveryRs, setDeliveryRs] = useState('750');
  const [installRs, setInstallRs] = useState('1200');
  const [advancePct, setAdvancePct] = useState('40');
  const [wastagePct, setWastagePct] = useState('8');

  useEffect(() => {
    if (settings) {
      setBusinessName(settings.businessName);
      setBusinessAddress(settings.businessAddress);
      setTaxPercent(String(settings.defaultTaxPercent));
      setDeliveryRs(String(paiseToRupees(settings.defaultDeliveryChargePaise)));
      setInstallRs(String(paiseToRupees(settings.defaultInstallationChargePaise)));
      setAdvancePct(String(settings.defaultAdvancePercent));
      setWastagePct(String(settings.defaultWastagePercent));
    }
  }, [settings]);

  const handleSave = async () => {
    if (!settings) return;
    await db.settings.put({
      ...settings,
      businessName,
      businessAddress,
      defaultTaxPercent: Number(taxPercent) || 0,
      defaultDeliveryChargePaise: rupeesToPaise(Number(deliveryRs) || 0),
      defaultInstallationChargePaise: rupeesToPaise(Number(installRs) || 0),
      defaultAdvancePercent: Number(advancePct) || 0,
      defaultWastagePercent: Number(wastagePct) || 0,
      updatedAt: new Date().toISOString(),
    });
    toast.success('Application settings saved locally.');
  };

  return (
    <div className="space-y-4 max-w-4xl">
      <PageHeader
        title="Settings"
        description="Configure business profile, illustrative demonstration tax defaults, delivery fees, and appearance."
        actions={
          <Button size="sm" onClick={handleSave}>
            <Save className="h-3.5 w-3.5" /> Save Settings
          </Button>
        }
      />

      <Card className="p-5 space-y-4">
        <h2 className="font-heading text-[15px] font-semibold border-b border-[var(--border-color)] pb-2">Business Profile</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div><Label>Business Name</Label><Input value={businessName} onChange={(e) => setBusinessName(e.target.value)} /></div>
          <div><Label>Business Address (Demo)</Label><Input value={businessAddress} onChange={(e) => setBusinessAddress(e.target.value)} /></div>
        </div>
      </Card>

      <Card className="p-5 space-y-4">
        <h2 className="font-heading text-[15px] font-semibold border-b border-[var(--border-color)] pb-2">Sales, Tax & Custom Order Defaults</h2>
        <p className="text-[12px] text-[var(--text-muted)]">Tax defaults are illustrative demonstration values, not verified legal requirements.</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div><Label>Demo Tax (%)</Label><Input type="number" value={taxPercent} onChange={(e) => setTaxPercent(e.target.value)} /></div>
          <div><Label>Default Delivery Fee (₹)</Label><Input type="number" value={deliveryRs} onChange={(e) => setDeliveryRs(e.target.value)} /></div>
          <div><Label>Default Installation Fee (₹)</Label><Input type="number" value={installRs} onChange={(e) => setInstallRs(e.target.value)} /></div>
          <div><Label>Default Advance (%)</Label><Input type="number" value={advancePct} onChange={(e) => setAdvancePct(e.target.value)} /></div>
          <div><Label>BOM Wastage Default (%)</Label><Input type="number" value={wastagePct} onChange={(e) => setWastagePct(e.target.value)} /></div>
        </div>
      </Card>

      <Card className="p-5 space-y-3">
        <h2 className="font-heading text-[15px] font-semibold border-b border-[var(--border-color)] pb-2">Appearance</h2>
        <div className="max-w-xs">
          <Label>Theme Preference</Label>
          <Select value={theme} onChange={(e) => setTheme(e.target.value as typeof theme)}>
            <option value="light">Light — Warm Architectural</option>
            <option value="dark">Dark — Forest Night</option>
            <option value="system">System Default</option>
          </Select>
        </div>
      </Card>
    </div>
  );
}
