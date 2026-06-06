import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Dashboard() {
  const { clinicId } = useAuth();
  const [todayVisits, setTodayVisits] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [visitsRes, stockRes] = await Promise.all([
          api.get(`/api/visits/clinic/${clinicId}/today`),
          api.get(`/api/medicines/clinic/${clinicId}/low-stock`),
        ]);
        setTodayVisits(visitsRes.data);
        setLowStock(stockRes.data);
      } catch (err) {
        console.error('Dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };

    if (clinicId) fetchData();
  }, [clinicId]);

  if (loading) return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400">Loading...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-6 py-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          Good morning, Doctor 👋
        </h2>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <p className="text-gray-500 text-sm">Today's Visits</p>
            <p className="text-4xl font-bold text-blue-600 mt-1">
              {todayVisits.length}
            </p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <p className="text-gray-500 text-sm">Low Stock Medicines</p>
            <p className="text-4xl font-bold text-red-500 mt-1">
              {lowStock.length}
            </p>
          </div>
        </div>

        {/* Today's Visits List */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <h3 className="font-semibold text-gray-700 mb-4">Today's Visits</h3>
          {todayVisits.length === 0 ? (
            <p className="text-gray-400 text-sm">No visits logged today yet.</p>
          ) : (
            <div className="space-y-3">
              {todayVisits.map((visit) => (
                <div key={visit.id}
                  className="flex items-center justify-between
                             border border-gray-100 rounded-xl px-4 py-3">
                  <div>
                    <p className="font-medium text-gray-800">
                      {visit.pet.name}
                      <span className="text-gray-400 text-sm ml-2">
                        ({visit.pet.species})
                      </span>
                    </p>
                    <p className="text-sm text-gray-500">
                      {visit.pet.owner.name} · {visit.pet.owner.phone}
                    </p>
                  </div>
                  <span className="text-sm text-blue-500 font-medium bg-blue-50
                                   px-3 py-1 rounded-full">
                    {visit.diagnosis}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low Stock Alert */}
        {lowStock.length > 0 && (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-6">
            <h3 className="font-semibold text-red-700 mb-4">
              ⚠️ Low Stock Alert
            </h3>
            <div className="space-y-2">
              {lowStock.map((med) => (
                <div key={med.id}
                  className="flex items-center justify-between
                             bg-white rounded-xl px-4 py-3">
                  <p className="font-medium text-gray-800">{med.name}</p>
                  <span className="text-red-500 font-semibold text-sm">
                    {med.stockQuantity} {med.unit} left
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}