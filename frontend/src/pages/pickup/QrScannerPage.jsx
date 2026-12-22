import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { ArrowLeft, CheckCircle2, QrCode, XCircle } from 'lucide-react';
import { pickupApi } from '../../api/endpoints';
import AnimatedVideoBanner from '../../components/AnimatedVideoBanner';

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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8 space-y-5">
      <div className="card-3d p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-orange-50 text-[#EA580C] flex items-center justify-center border border-orange-200/80 shrink-0">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <Link
              to="/pickup/queue"
              className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-500 hover:text-[#EA580C] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Queue
            </Link>
            <h1 className="text-title-1">QR Scanner</h1>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left — Live Camera Scanner */}
        <div className="lg:col-span-7 card-3d p-4 sm:p-5">
          <div id="qr-reader" className="w-full rounded-xl overflow-hidden" />
        </div>

        {/* Right — Verification Result, Manual Token, & Visual Handover Card */}
        <div className="lg:col-span-5 space-y-4">
          {result && (
            <div className="card-3d bg-emerald-50 border-emerald-300 p-5 space-y-2">
              <div className="flex items-center gap-2 text-emerald-900 font-semibold text-base">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                Verified | <span className="font-mono">{result.orderRef}</span>
              </div>
              <ul className="text-xs font-medium text-emerald-900 list-disc pl-6 space-y-1">
                {result.items?.map((i) => (
                  <li key={i.id}>
                    {i.itemNameSnapshot} × {i.quantity}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {error && (
            <div className="card-3d bg-rose-50 border-rose-300 p-4 flex items-center gap-2.5 text-rose-900 text-sm font-semibold">
              <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleManualSubmit} className="card-3d p-5 space-y-3">
            <label className="block text-xs font-semibold text-zinc-700">
              Token Input (Demo: <span className="font-mono text-[#EA580C]">DEMO_QR_TOKEN_BS_1001</span>)
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                value={manualToken}
                onChange={(e) => setManualToken(e.target.value)}
                placeholder="Pickup token"
                className="input-3d font-mono flex-1"
              />
              <button type="submit" className="btn-3d-primary text-sm px-5 shrink-0 h-11">
                Verify Pass
              </button>
            </div>
          </form>

          <AnimatedVideoBanner
            variant="card"
            mp4Src="/media/pickup-scan-reel.mp4"
            posterSrc="/media/dishes/pickup-counter.jpg"
            badge="Express Handover"
            caption="Scan One-Time Student QR Pass"
          />
        </div>
      </div>
    </div>
  );
}
