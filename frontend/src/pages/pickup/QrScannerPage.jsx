import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { ArrowLeft, CheckCircle2, QrCode, XCircle } from 'lucide-react';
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
    <div className="max-w-xl mx-auto px-4 py-6 space-y-5">
      <div className="card-3d p-5 flex items-center justify-between gap-4">
        <div>
          <Link
            to="/pickup/queue"
            className="inline-flex items-center gap-1 text-xs font-heading font-bold text-[#9A3412] hover:text-[#EA580C] mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Queue
          </Link>
          <h1 className="text-title-1 flex items-center gap-2">
            <QrCode className="w-5 h-5 text-[#EA580C]" />
            QR Scanner
          </h1>
        </div>
      </div>

      {result && (
        <div className="card-3d bg-emerald-50 border-emerald-300 p-5 space-y-2">
          <div className="flex items-center gap-2 text-emerald-900 font-heading font-bold text-base">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            Verified | <span className="font-mono">{result.orderRef}</span>
          </div>
          <ul className="text-xs font-semibold text-emerald-900 list-disc pl-6 space-y-1">
            {result.items?.map((i) => (
              <li key={i.id}>
                {i.itemNameSnapshot} × {i.quantity}
              </li>
            ))}
          </ul>
        </div>
      )}

      {error && (
        <div className="card-3d bg-rose-50 border-rose-300 p-4 flex items-center gap-2.5 text-rose-900 text-sm font-heading font-bold">
          <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
          {error}
        </div>
      )}

      <div className="card-3d p-4">
        <div id="qr-reader" className="w-full rounded-xl overflow-hidden" />
      </div>

      <form onSubmit={handleManualSubmit} className="card-3d p-5 space-y-3">
        <label className="block text-xs font-heading font-bold text-[#7C2D12]">
          Token Input (Demo: <span className="font-mono text-[#EA580C]">DEMO_QR_TOKEN_BS_1001</span>)
        </label>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            value={manualToken}
            onChange={(e) => setManualToken(e.target.value)}
            placeholder="Pickup token"
            className="input-3d font-mono flex-1"
          />
          <button type="submit" className="btn-3d-primary text-sm px-5 shrink-0">
            Verify Pass
          </button>
        </div>
      </form>
    </div>
  );
}
