import { useState } from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Patients() {
  const { clinicId } = useAuth();

  // Search state
  const [phone, setPhone] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [notFound, setNotFound] = useState(false);

  // New owner form state
  const [showOwnerForm, setShowOwnerForm] = useState(false);
  const [ownerForm, setOwnerForm] = useState({
    name: '', phone: '', email: '', address: ''
  });

  // New pet form state
  const [showPetForm, setShowPetForm] = useState(false);
  const [petForm, setPetForm] = useState({
    name: '', species: '', breed: '', weight: ''
  });
  const [savedOwnerId, setSavedOwnerId] = useState(null);

  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Search owner by phone number
  const handleSearch = async () => {
    setNotFound(false);
    setSearchResult(null);
    setSuccessMessage('');
    setShowOwnerForm(false);
    setShowPetForm(false);

    try {
      const res = await api.get(`/api/owners/search?phone=${phone}`);
      setSearchResult(res.data);
    } catch (err) {
      if (err.response?.status === 404) {
        setNotFound(true);
      }
    }
  };

  // Register new owner
  const handleRegisterOwner = async () => {
    setLoading(true);
    try {
      const res = await api.post('/api/owners', {
        ...ownerForm,
        clinicId: parseInt(clinicId),
      });
      setSavedOwnerId(res.data.id);
      setSuccessMessage(`✅ Owner ${res.data.name} registered! Now add their pet.`);
      setShowOwnerForm(false);
      setShowPetForm(true);
    } catch (err) {
      alert('Error registering owner. Phone may already exist.');
    } finally {
      setLoading(false);
    }
  };

  // Register new pet linked to owner
  const handleRegisterPet = async () => {
    setLoading(true);
    try {
      const res = await api.post('/api/pets', {
        ...petForm,
        weight: parseFloat(petForm.weight),
        owner: { id: savedOwnerId },
      });
      setSuccessMessage(
        `✅ Pet ${res.data.name} registered successfully! You can now log a visit.`
      );
      setShowPetForm(false);
    } catch (err) {
      alert('Error registering pet.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-3xl mx-auto px-6 py-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Patients</h2>

        {/* Search Bar */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <h3 className="font-semibold text-gray-700 mb-4">
            Search Owner by Phone
          </h3>
          <div className="flex gap-3">
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter 10-digit mobile number"
              maxLength={10}
              className="flex-1 border border-gray-300 rounded-lg px-4 py-2
                         focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <button
              onClick={handleSearch}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg
                         hover:bg-blue-700 transition font-medium"
            >
              Search
            </button>
          </div>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="bg-green-50 text-green-700 px-4 py-3 rounded-xl mb-6 text-sm">
            {successMessage}
          </div>
        )}

        {/* Owner Found */}
        {searchResult && (
          <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
            <h3 className="font-semibold text-gray-700 mb-4">Owner Found</h3>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <p className="text-xs text-gray-400">Name</p>
                <p className="font-medium text-gray-800">{searchResult.name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Phone</p>
                <p className="font-medium text-gray-800">{searchResult.phone}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Email</p>
                <p className="font-medium text-gray-800">
                  {searchResult.email || '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Address</p>
                <p className="font-medium text-gray-800">
                  {searchResult.address || '—'}
                </p>
              </div>
            </div>

            {/* Add Pet to Existing Owner */}
            {!showPetForm && (
              <button
                onClick={() => {
                  setSavedOwnerId(searchResult.id);
                  setShowPetForm(true);
                }}
                className="text-sm text-blue-600 hover:underline font-medium"
              >
                + Add another pet for this owner
              </button>
            )}
          </div>
        )}

        {/* Owner Not Found */}
        {notFound && !showOwnerForm && (
          <div className="bg-yellow-50 border border-yellow-200
                          rounded-2xl p-6 mb-6 text-center">
            <p className="text-gray-600 mb-3">
              No owner found with this phone number.
            </p>
            <button
              onClick={() => {
                setShowOwnerForm(true);
                setOwnerForm({ ...ownerForm, phone });
              }}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg
                         hover:bg-blue-700 transition font-medium"
            >
              Register New Owner
            </button>
          </div>
        )}

        {/* New Owner Form */}
        {showOwnerForm && (
          <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
            <h3 className="font-semibold text-gray-700 mb-4">
              Register New Owner
            </h3>
            <div className="space-y-3">
              <input
                placeholder="Full Name *"
                value={ownerForm.name}
                onChange={(e) =>
                  setOwnerForm({ ...ownerForm, name: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2
                           focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <input
                placeholder="Phone Number *"
                value={ownerForm.phone}
                onChange={(e) =>
                  setOwnerForm({ ...ownerForm, phone: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2
                           focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <input
                placeholder="Email (optional)"
                value={ownerForm.email}
                onChange={(e) =>
                  setOwnerForm({ ...ownerForm, email: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2
                           focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <input
                placeholder="Address (optional)"
                value={ownerForm.address}
                onChange={(e) =>
                  setOwnerForm({ ...ownerForm, address: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2
                           focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <button
                onClick={handleRegisterOwner}
                disabled={loading}
                className="w-full bg-blue-600 text-white py-2 rounded-lg
                           hover:bg-blue-700 transition font-medium
                           disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Register Owner'}
              </button>
            </div>
          </div>
        )}

        {/* New Pet Form */}
        {showPetForm && (
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-700 mb-4">
              Register Pet
            </h3>
            <div className="space-y-3">
              <input
                placeholder="Pet Name *"
                value={petForm.name}
                onChange={(e) =>
                  setPetForm({ ...petForm, name: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2
                           focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <select
                value={petForm.species}
                onChange={(e) =>
                  setPetForm({ ...petForm, species: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2
                           focus:outline-none focus:ring-2 focus:ring-blue-400
                           text-gray-600"
              >
                <option value="">Select Species *</option>
                <option value="Dog">Dog</option>
                <option value="Cat">Cat</option>
                <option value="Rabbit">Rabbit</option>
                <option value="Bird">Bird</option>
                <option value="Other">Other</option>
              </select>
              <input
                placeholder="Breed (optional)"
                value={petForm.breed}
                onChange={(e) =>
                  setPetForm({ ...petForm, breed: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2
                           focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <input
                placeholder="Weight in kg (optional)"
                type="number"
                value={petForm.weight}
                onChange={(e) =>
                  setPetForm({ ...petForm, weight: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2
                           focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <button
                onClick={handleRegisterPet}
                disabled={loading}
                className="w-full bg-green-600 text-white py-2 rounded-lg
                           hover:bg-green-700 transition font-medium
                           disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Register Pet'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}