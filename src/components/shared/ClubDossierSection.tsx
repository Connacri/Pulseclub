import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { uploadMediaWithFallback } from '../../lib/supabaseStorage';
import { REQUIRED_CLUB_DOSSIER_DOCS } from '../../utils/roleRequestLogic';
import type { ClubVerificationDossier, ClubVerificationDocument } from '../../types/pulseclub';

/** Réduit une image quand le stockage distant n’est pas configuré (limite Firestore). */
async function shrink(file: File): Promise<string | undefined> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1100 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  return [0.72, 0.52].map((q) => c.toDataURL('image/jpeg', q)).find((u) => u.length <= 215_000);
}

const FIELDS = [
  ['registrationNumber', 'N° de registre de commerce'],
  ['taxId', 'Identifiant fiscal'],
  ['address', 'Adresse du club'],
  ['phone', 'Téléphone du club'],
] as const;

export function ClubDossierSection({ value, ownerId, onChange }: {
  value: ClubVerificationDossier;
  ownerId: string;
  onChange: (update: (prev: ClubVerificationDossier) => ClubVerificationDossier) => void;
}) {
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  const upload = async (kind: ClubVerificationDocument['kind'], label: string, file: File) => {
    setBusy(kind);
    setError('');
    try {
      const res = await uploadMediaWithFallback(file, 'verification', { ownerId, allowPdf: true });
      let url = res.url || undefined;
      if (res.storage === 'local_fallback' && file.type.startsWith('image/') && (!url || url.length > 200_000)) {
        url = (await shrink(file)) || url;
      }
      const doc: ClubVerificationDocument = {
        kind, label, url, storagePath: res.path, fileName: file.name,
        fileSizeKb: Math.max(1, Math.round(file.size / 1024)),
        mimeType: file.type || 'application/octet-stream',
        uploadedAt: new Date().toISOString(),
      };
      onChange((d) => ({ ...d, documents: [...d.documents.filter((x) => x.kind !== kind), doc] }));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Échec de l’envoi du justificatif.');
    } finally {
      setBusy('');
    }
  };

  return (
    <fieldset className="space-y-4 rounded-2xl border border-petrol-900/10 bg-petrol-50/45 p-4 text-sm text-petrol-950">
      <legend className="inline-flex items-center gap-2 px-1 font-display text-sm font-extrabold text-petrol-950">
        <ShieldCheck className="h-4 w-4 text-petrol-700 shrink-0" />
        <span>Dossier de vérification</span>
      </legend>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {FIELDS.map(([key, label]) => (
          <label key={key} className="block">
            <span className="field-label">{label}</span>
            <input
              value={value[key] || ''}
              onChange={(e) => { const v = e.target.value; onChange((d) => ({ ...d, [key]: v })); }}
              className="field-input"
            />
          </label>
        ))}
      </div>

      <div className="space-y-2.5 pt-1">
        {REQUIRED_CLUB_DOSSIER_DOCS.map((req) => {
          const doc = value.documents.find((x) => x.kind === req.kind);
          const isUploading = busy === req.kind;
          const inputId = `club-dossier-file-${req.kind}`;
          return (
            <div
              key={req.kind}
              className={`rounded-2xl border p-3.5 transition-colors ${
                doc
                  ? 'border-emerald-200 bg-emerald-50/60'
                  : 'border-petrol-900/12 bg-white'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      doc
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-petrol-100/80 text-petrol-700'
                    }`}
                  >
                    {isUploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : doc ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <FileText className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-petrol-950 leading-snug">{req.label}</p>
                    <p
                      className={`mt-0.5 text-xs leading-snug truncate ${
                        doc ? 'text-emerald-800 font-medium' : 'text-petrol-800/70'
                      }`}
                    >
                      {isUploading ? 'Envoi…' : doc ? `Ajouté : ${doc.fileName}` : 'Non fourni'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <input
                    id={inputId}
                    type="file"
                    accept="image/*,application/pdf"
                    disabled={Boolean(busy)}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (file) void upload(req.kind, req.label, file);
                    }}
                    className="sr-only"
                  />
                  <label
                    htmlFor={inputId}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition whitespace-nowrap ${
                      busy
                        ? 'border-petrol-200 bg-petrol-50 text-petrol-400 cursor-not-allowed'
                        : 'border-petrol-900/15 bg-white text-petrol-900 hover:bg-petrol-50 hover:border-petrol-700 cursor-pointer'
                    }`}
                  >
                    <Upload className="h-3.5 w-3.5 shrink-0" />
                    <span>{doc ? 'Remplacer' : 'Ajouter'}</span>
                  </label>
                  {doc && (
                    <button
                      type="button"
                      onClick={() => onChange((d) => ({ ...d, documents: d.documents.filter((x) => x.kind !== req.kind) }))}
                      aria-label={`Retirer ${req.label}`}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 text-xs font-bold text-rose-700 hover:bg-rose-50 transition cursor-pointer whitespace-nowrap"
                    >
                      <Trash2 className="h-3.5 w-3.5 shrink-0" />
                      <span>Retirer</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
          <span>{error}</span>
        </div>
      )}
    </fieldset>
  );
}
