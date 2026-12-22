import { useState } from 'react';
import { Download, RotateCcw, Upload, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { exportFullBackup, restoreFullBackup } from '@/database/db';
import { resetAndReseedDatabase } from '@/database/seed';
import { Button, Card, Input, PageHeader } from '@/components/ui/primitives';

export function BackupRestorePage({ importMode = false }: { importMode?: boolean }) {
  const [resetText, setResetText] = useState('');
  const [busy, setBusy] = useState(false);

  const handleExport = async () => {
    setBusy(true);
    try {
      const json = await exportFullBackup();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `LEO-Furniture-Backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Full IndexedDB JSON backup downloaded.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Backup export failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleRestoreFile = async (file: File | null) => {
    if (!file) return;
    setBusy(true);
    try {
      const text = await file.text();
      const res = await restoreFullBackup(text);
      toast.success(`Restored ${res.totalRecords} records across ${res.restoredTables} tables.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Backup restoration failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    if (resetText.trim() !== 'RESET') {
      toast.error('Please type RESET in uppercase to confirm.');
      return;
    }
    setBusy(true);
    try {
      await resetAndReseedDatabase();
      setResetText('');
      toast.success('Demonstration data has been reset and reseeded cleanly.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Reset failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4 max-w-3xl">
      <PageHeader
        title={importMode ? 'Data Import & Export' : 'Backup & Restore'}
        description="Local browser IndexedDB backup, schema-validated JSON restore, and controlled demonstration reset."
      />

      <Card className="p-5 space-y-3">
        <h2 className="font-heading text-[15px] font-semibold">Export Complete Backup</h2>
        <p className="text-[13px] text-[var(--text-secondary)]">
          Downloads all local products, variants, custom orders, invoices, payments, stock movements, and settings as a single versioned JSON file.
        </p>
        <Button size="sm" onClick={handleExport} disabled={busy}>
          <Download className="h-3.5 w-3.5" /> Download JSON Backup
        </Button>
      </Card>

      <Card className="p-5 space-y-3">
        <h2 className="font-heading text-[15px] font-semibold">Restore from Backup</h2>
        <p className="text-[13px] text-[var(--text-secondary)]">
          Validates schema version before overwriting existing local records inside a single IndexedDB transaction.
        </p>
        <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] text-[13px] font-medium cursor-pointer hover:bg-[#E4E3DC] dark:hover:bg-[#374239]">
          <Upload className="h-3.5 w-3.5" />
          Choose JSON Backup File
          <input
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => handleRestoreFile(e.target.files?.[0] ?? null)}
          />
        </label>
      </Card>

      <Card className="p-5 space-y-3 border-[#BC4545]/35 bg-[#BC4545]/[0.03]">
        <div className="flex items-center gap-2 text-[#BC4545]">
          <AlertTriangle className="h-4 w-4" />
          <h2 className="font-heading text-[15px] font-semibold">Reset Demonstration Data</h2>
        </div>
        <p className="text-[13px] text-[var(--text-secondary)]">
          Clears all local changes in your browser and restores the initial interconnected fictional furniture dataset. Type <strong>RESET</strong> to confirm.
        </p>
        <div className="flex items-center gap-2 max-w-sm">
          <Input value={resetText} onChange={(e) => setResetText(e.target.value)} placeholder="Type RESET" />
          <Button variant="danger" size="sm" disabled={busy || resetText.trim() !== 'RESET'} onClick={handleReset}>
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </Button>
        </div>
      </Card>
    </div>
  );
}
