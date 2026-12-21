import { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { CheckCircle2, XCircle } from 'lucide-react';
import { pickupApi } from '../../api/endpoints';

export default function QrScannerPage() {
  const [manualToken, setManualToken] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const scannerRef = useRef(null);

  const verifyToken = async (token) => {
    setError('');
    setResult(null);
    try {
      const res = await pickupApi.verifyQr(token);
      setResult(res.data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      'qr-reader',
      { fps: 10, qrbox: { width: 220, height: 220 } },
      false
    );
    scanner.render(
      (decodedText) => {
        verifyToken(decodedText);
      },
      () => {}
    );
    scannerRef.current = scanner;
    return () => {
      scanner.clear().catch(() => {});
    };
  }, []);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (manualToken.trim()) {
      verifyToken(manualToken.trim());
    }
  };

  return (
    <div className="max-w-lg mx-auto p-4 space-y-4">
      <h1 className="text-xl font-bold text-slate-900">QR Pickup Verification</h1>

      {result && (
        <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-emerald-800 font-bold">
            <CheckCircle2 className="w-5 h-5" />
            Verified & Collected — {result.orderRef}
          </div>
          <ul className="text-xs text-emerald-900 list-disc pl-5">
            {result.items?.map((i) => (
              <li key={i.id}>
                {i.itemNameSnapshot} × {i.quantity}
              </li>
            ))}
          </ul>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-300 rounded-xl p-4 flex items-center gap-2 text-red-800 text-sm font-semibold">
          <XCircle className="w-5 h-5 shrink-0" />
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div id="qr-reader" className="w-full" />
      </div>

      <form onSubmit={handleManualSubmit} className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
        <label className="block text-xs font-semibold text-slate-700">Manual Token Fallback</label>
        <div className="flex gap-2">
          <input
            value={manualToken}
            onChange={(e) => setManualToken(e.target.value)}
            placeholder="Paste student pickup token..."
            className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono"
          />
          <button type="submit" className="bg-swiggy-orange text-white font-semibold px-4 py-2 rounded-lg text-sm">
            Verify
          </button>
        </div>
      </form>
    </div>
  );
}

