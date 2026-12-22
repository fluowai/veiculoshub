import { Proxy } from '../types';
import { formatDateBR } from './format';

export const openProxyPrintWindow = (proxy: Proxy): boolean => {
  const printWindow = window.open('', '_blank', 'width=820,height=960');
  if (!printWindow) return false;

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>Procuração - ${proxy.grantor}</title>
  <style>
    body { font-family: Georgia, 'Times New Roman', serif; color: #111827; padding: 48px; line-height: 1.7; max-width: 720px; margin: 0 auto; }
    h1 { text-align: center; font-size: 22px; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 8px; }
    .subtitle { text-align: center; color: #6b7280; font-size: 13px; margin-bottom: 36px; border-bottom: 2px solid #ea580c; padding-bottom: 12px; }
    .meta { background: #f9fafb; border: 1px solid #e5e7eb; padding: 16px; border-radius: 6px; margin-bottom: 28px; font-family: system-ui, sans-serif; font-size: 14px; }
    .meta p { margin: 4px 0; }
    .signatures { display: flex; justify-content: space-between; gap: 32px; margin-top: 72px; text-align: center; font-family: system-ui, sans-serif; font-size: 13px; }
    .sig-line { flex: 1; border-top: 1px solid #111827; padding-top: 8px; }
    .actions { margin-top: 40px; text-align: center; font-family: system-ui, sans-serif; }
    .btn { background: #ea580c; color: #fff; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-size: 14px; font-weight: 600; }
    @media print { .actions { display: none; } body { padding: 24px; } }
  </style>
</head>
<body>
  <h1>Procuração Particular</h1>
  <div class="subtitle">VeiculosHub — Gestão Documental de Concessionária</div>
  <div class="meta">
    <p><strong>Outorgante:</strong> ${proxy.grantor}</p>
    <p><strong>Outorgado:</strong> ${proxy.grantee}</p>
    <p><strong>Veículo Vinculado:</strong> ${proxy.linkedVehicle}</p>
    <p><strong>Emissão:</strong> ${formatDateBR(proxy.issueDate)} &nbsp;|&nbsp; <strong>Validade:</strong> ${formatDateBR(proxy.expiryDate)}</p>
    <p><strong>Status:</strong> ${proxy.status}</p>
  </div>
  <p>
    Pelo presente instrumento particular de procuração, <strong>${proxy.grantor}</strong> (Outorgante)
    nomeia e constitui como seu bastante procurador <strong>${proxy.grantee}</strong> (Outorgado),
    conferindo-lhe poderes específicos para representar o Outorgante perante os órgãos de trânsito
    (DETRAN/DENATRAN), cartórios e demais repartições competentes, com relação ao veículo
    <strong>${proxy.linkedVehicle}</strong>.
  </p>
  <p>
    Este documento é válido no período de <strong>${formatDateBR(proxy.issueDate)}</strong> a
    <strong>${formatDateBR(proxy.expiryDate)}</strong>.
    ${proxy.notes ? `<br/><br/><strong>Observações:</strong> ${proxy.notes}` : ''}
  </p>
  <div class="signatures">
    <div class="sig-line"><strong>${proxy.grantor}</strong><br/>Outorgante</div>
    <div class="sig-line"><strong>${proxy.grantee}</strong><br/>Outorgado</div>
  </div>
  <div class="actions">
    <button class="btn" onclick="window.print()">Imprimir / Salvar como PDF</button>
  </div>
</body>
</html>`;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
  return true;
};
