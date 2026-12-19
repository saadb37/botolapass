import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api/client";
import Loader from "../../components/Loader";

export default function Checkout() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [success, setSuccess] = useState(null);

  const load = async () => {
    try {
      const res = await api.get(`/orders/${orderId}`);
      setData(res.data.data);
    } catch (e) {
      setError(e.response?.data?.message || "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [orderId]);

  const confirm = async () => {
    setConfirming(true); setError("");
    try {
      const res = await api.post("/payments/ctm/confirm", { orderId });
      setSuccess(res.data.data);
    } catch (e) {
      setError(e.response?.data?.message || "Paiement échoué");
    } finally {
      setConfirming(false);
    }
  };

  if (loading) return <Loader />;
  if (error && !data) return <div className="max-w-3xl mx-auto p-4 mt-6 bg-red-50 text-red-700 rounded border">{error}</div>;

  const { order, payment } = data || {};
  if (success) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-white border rounded-lg p-8 text-center">
          <div className="text-green-700 text-5xl mb-3">✓</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Paiement confirmé</h1>
          <p className="text-gray-600 mb-6">Vos {success.tickets?.length || order?.quantity} ticket(s) ont été générés.</p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => navigate("/my-tickets")} className="bg-green-700 text-white rounded px-5 py-2 hover:bg-green-800">Voir mes tickets</button>
            <button onClick={() => navigate("/")} className="border rounded px-5 py-2 hover:bg-gray-50">Catalogue</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Paiement (CTM)</h1>
      <div className="bg-white border rounded-lg p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="text-gray-500">Match</span><div className="font-medium">{order?.match?.homeTeam} vs {order?.match?.awayTeam}</div></div>
          <div><span className="text-gray-500">Zone</span><div className="font-medium">{order?.zone?.name}</div></div>
          <div><span className="text-gray-500">Quantité</span><div className="font-medium">{order?.quantity}</div></div>
          <div><span className="text-gray-500">Total</span><div className="font-bold text-green-700">{order?.totalMAD} MAD</div></div>
        </div>

        <div className="border-t pt-4">
          <h2 className="font-semibold mb-2">Référence de paiement CTM</h2>
          <div className="bg-gray-50 border rounded p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="text-xs text-gray-500">Référence</div>
              <div className="font-mono text-lg">{payment?.reference || "—"}</div>
            </div>
            <div>
              <div className="text-xs text-gray-500">Code agence</div>
              <div className="font-mono text-lg">{payment?.agencyCode || "—"}</div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Simulation: cliquez sur "Confirmer le paiement" pour valider.</p>
        </div>

        {error && <div className="p-3 bg-red-50 text-red-700 rounded border border-red-200 text-sm">{error}</div>}

        <div className="flex gap-3">
          <button onClick={confirm} disabled={confirming || order?.status === "CONFIRMED"}
            className="bg-green-700 text-white rounded px-5 py-2 hover:bg-green-800 disabled:opacity-50">
            {confirming ? "Confirmation..." : "Confirmer le paiement"}
          </button>
          <button onClick={() => navigate("/")} className="border rounded px-5 py-2 hover:bg-gray-50">Annuler</button>
        </div>
      </div>
    </div>
  );
}
