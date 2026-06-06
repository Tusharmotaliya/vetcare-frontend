import { useState } from 'react';
import Navbar from '../components/Navbar';
import api from '../api/axios';

export default function NewVisit() {

  // Step tracker — which step is the doctor on?
  const [step, setStep] = useState(1);

  // Step 1 — search
  const [phone, setPhone] = useState('');
  const [owner, setOwner] = useState(null);
  const [pets, setPets] = useState([]);
  const [selectedPet, setSelectedPet] = useState(null);
  const [searchError, setSearchError] = useState('');

  // Step 2 — visit details
  const [visitForm, setVisitForm] = useState({
    symptoms: '',
    diagnosis: '',
    notes: '',
    nextVisitDate: '',
  });

  // Step 3 — prescriptions
  const [prescriptions, setPrescriptions] = useState([
    { medicineName: '', dosage: '', duration: '', instructions: '' }
  ]);

  const [saving, setSaving] = useState(false);
  const [savedVisit, setSavedVisit] = useState(null);

  // ─── Step 1: Search owner by phone ───────────────────────────
  const handleSearch = async () => {
    setSearchError('');
    setOwner(null);
    setPets([]);
    setSelectedPet(null);

    try {
      // First find the owner
      const ownerRes = await api.get(`/api/owners/search?phone=${phone}`);
      setOwner(ownerRes.data);

      // Then get all pets for that owner's clinic
      // Filter client-side to show only this owner's pets
      const petsRes = await api.get(`/api/pets`);
      const ownerPets = petsRes.data.filter(
        (pet) => pet.owner.id === ownerRes.data.id
      );
      setPets(ownerPets);

      if (ownerPets.length === 0) {
        setSearchError(
          'Owner found but has no pets registered. Please register a pet first.'
        );
      }
    } catch (err) {
      setSearchError('No owner found with this phone number. Please register them first.');
    }
  };

  // ─── Step 3: Prescription helpers ────────────────────────────
  const addPrescriptionRow = () => {
    setPrescriptions([
      ...prescriptions,
      { medicineName: '', dosage: '', duration: '', instructions: '' }
    ]);
  };

  const removePrescriptionRow = (index) => {
    setPrescriptions(prescriptions.filter((_, i) => i !== index));
  };

  const updatePrescription = (index, field, value) => {
    const updated = [...prescriptions];
    updated[index][field] = value;
    setPrescriptions(updated);
  };

  // ─── Final Save ───────────────────────────────────────────────
  const handleSaveVisit = async () => {
    setSaving(true);
    try {
      // Filter out empty prescription rows
      const filledPrescriptions = prescriptions.filter(
        (p) => p.medicineName.trim() !== ''
      );

      const visitPayload = {
        pet: { id: selectedPet.id },
        symptoms: visitForm.symptoms,
        diagnosis: visitForm.diagnosis,
        notes: visitForm.notes,
        nextVisitDate: visitForm.nextVisitDate || null,
        prescriptions: filledPrescriptions,
      };

      const res = await api.post('/api/visits', visitPayload);
      setSavedVisit(res.data);
      setStep(4); // success screen
    } catch (err) {
      alert('Error saving visit. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  // ─── Reset everything for next patient ───────────────────────
  const handleNewVisit = () => {
    setStep(1);
    setPhone('');
    setOwner(null);
    setPets([]);
    setSelectedPet(null);
    setVisitForm({ symptoms: '', diagnosis: '', notes: '', nextVisitDate: '' });
    setPrescriptions([
      { medicineName: '', dosage: '', duration: '', instructions: '' }
    ]);
    setSavedVisit(null);
    setSearchError('');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-3xl mx-auto px-6 py-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">New Visit</h2>

        {/* Progress Steps */}
        {step < 4 && (
          <div className="flex items-center gap-2 mb-8">
            {['Find Patient', 'Visit Details', 'Medicines'].map((label, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center
                                 text-sm font-bold
                                 ${step > i + 1
                                   ? 'bg-green-500 text-white'
                                   : step === i + 1
                                   ? 'bg-blue-600 text-white'
                                   : 'bg-gray-200 text-gray-400'}`}>
                  {step > i + 1 ? '✓' : i + 1}
                </div>
                <span className={`text-sm font-medium
                                  ${step === i + 1
                                    ? 'text-blue-600'
                                    : 'text-gray-400'}`}>
                  {label}
                </span>
                {i < 2 && <div className="w-8 h-px bg-gray-300 mx-1" />}
              </div>
            ))}
          </div>
        )}

        {/* ── STEP 1: Find Patient ── */}
        {step === 1 && (
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-700 mb-4">
              Search Owner by Phone
            </h3>
            <div className="flex gap-3 mb-4">
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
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

            {searchError && (
              <p className="text-red-500 text-sm mb-4">{searchError}</p>
            )}

            {/* Owner + Pet Selection */}
            {owner && pets.length > 0 && (
              <div>
                {/* Owner info */}
                <div className="bg-blue-50 rounded-xl px-4 py-3 mb-4">
                  <p className="font-medium text-gray-800">{owner.name}</p>
                  <p className="text-sm text-gray-500">{owner.phone}</p>
                </div>

                {/* Pet selection */}
                <p className="text-sm font-medium text-gray-600 mb-2">
                  Select Pet:
                </p>
                <div className="space-y-2 mb-4">
                  {pets.map((pet) => (
                    <div
                      key={pet.id}
                      onClick={() => setSelectedPet(pet)}
                      className={`border-2 rounded-xl px-4 py-3 cursor-pointer
                                  transition
                                  ${selectedPet?.id === pet.id
                                    ? 'border-blue-500 bg-blue-50'
                                    : 'border-gray-200 hover:border-blue-300'}`}
                    >
                      <p className="font-medium text-gray-800">
                        {pet.name}
                        <span className="text-gray-400 text-sm ml-2">
                          {pet.species} {pet.breed ? `· ${pet.breed}` : ''}
                        </span>
                      </p>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => setStep(2)}
                  disabled={!selectedPet}
                  className="w-full bg-blue-600 text-white py-2 rounded-lg
                             hover:bg-blue-700 transition font-medium
                             disabled:opacity-40"
                >
                  Continue with {selectedPet ? selectedPet.name : '...'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* ── STEP 2: Visit Details ── */}
        {step === 2 && (
          <div className="bg-white rounded-2xl shadow-sm p-6">

            {/* Selected pet reminder */}
            <div className="bg-blue-50 rounded-xl px-4 py-3 mb-6">
              <p className="text-sm text-gray-500">Patient</p>
              <p className="font-semibold text-gray-800">
                {selectedPet.name}
                <span className="text-gray-400 font-normal text-sm ml-2">
                  · {owner.name} · {owner.phone}
                </span>
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Symptoms *
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Not eating since 2 days, mild fever, lethargy"
                  value={visitForm.symptoms}
                  onChange={(e) =>
                    setVisitForm({ ...visitForm, symptoms: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2
                             focus:outline-none focus:ring-2 focus:ring-blue-400
                             resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Diagnosis *
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Viral fever with mild dehydration"
                  value={visitForm.diagnosis}
                  onChange={(e) =>
                    setVisitForm({ ...visitForm, diagnosis: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2
                             focus:outline-none focus:ring-2 focus:ring-blue-400
                             resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes (optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Any extra notes for this visit"
                  value={visitForm.notes}
                  onChange={(e) =>
                    setVisitForm({ ...visitForm, notes: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2
                             focus:outline-none focus:ring-2 focus:ring-blue-400
                             resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Next Visit Date (optional)
                </label>
                <input
                  type="date"
                  value={visitForm.nextVisitDate}
                  onChange={(e) =>
                    setVisitForm({ ...visitForm, nextVisitDate: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2
                             focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setStep(1)}
                className="flex-1 border border-gray-300 text-gray-600 py-2
                           rounded-lg hover:bg-gray-50 transition font-medium"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={!visitForm.symptoms || !visitForm.diagnosis}
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg
                           hover:bg-blue-700 transition font-medium
                           disabled:opacity-40"
              >
                Next: Add Medicines
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 3: Prescriptions ── */}
        {step === 3 && (
          <div className="bg-white rounded-2xl shadow-sm p-6">

            <div className="bg-blue-50 rounded-xl px-4 py-3 mb-6">
              <p className="text-sm text-gray-500">
                {selectedPet.name} · {visitForm.diagnosis}
              </p>
            </div>

            <h3 className="font-semibold text-gray-700 mb-4">
              Prescribed Medicines
            </h3>

            <div className="space-y-4 mb-4">
              {prescriptions.map((prescription, index) => (
                <div key={index}
                  className="border border-gray-200 rounded-xl p-4">
                  <div className="flex justify-between items-center mb-3">
                    <p className="text-sm font-medium text-gray-600">
                      Medicine {index + 1}
                    </p>
                    {prescriptions.length > 1 && (
                      <button
                        onClick={() => removePrescriptionRow(index)}
                        className="text-red-400 hover:text-red-600 text-sm"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <input
                      placeholder="Medicine name *"
                      value={prescription.medicineName}
                      onChange={(e) =>
                        updatePrescription(index, 'medicineName', e.target.value)}
                      className="col-span-2 border border-gray-300 rounded-lg
                                 px-3 py-2 text-sm focus:outline-none
                                 focus:ring-2 focus:ring-blue-400"
                    />
                    <input
                      placeholder="Dosage (e.g. 250mg)"
                      value={prescription.dosage}
                      onChange={(e) =>
                        updatePrescription(index, 'dosage', e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2
                                 text-sm focus:outline-none
                                 focus:ring-2 focus:ring-blue-400"
                    />
                    <input
                      placeholder="Duration (e.g. 5 days)"
                      value={prescription.duration}
                      onChange={(e) =>
                        updatePrescription(index, 'duration', e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2
                                 text-sm focus:outline-none
                                 focus:ring-2 focus:ring-blue-400"
                    />
                    <input
                      placeholder="Instructions (e.g. after food)"
                      value={prescription.instructions}
                      onChange={(e) =>
                        updatePrescription(index, 'instructions', e.target.value)}
                      className="col-span-2 border border-gray-300 rounded-lg
                                 px-3 py-2 text-sm focus:outline-none
                                 focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={addPrescriptionRow}
              className="text-blue-600 text-sm font-medium hover:underline mb-6"
            >
              + Add another medicine
            </button>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(2)}
                className="flex-1 border border-gray-300 text-gray-600 py-2
                           rounded-lg hover:bg-gray-50 transition font-medium"
              >
                Back
              </button>
              <button
                onClick={handleSaveVisit}
                disabled={saving}
                className="flex-1 bg-green-600 text-white py-2 rounded-lg
                           hover:bg-green-700 transition font-medium
                           disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Visit'}
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 4: Success Screen ── */}
        {step === 4 && savedVisit && (
          <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
            <div className="text-5xl mb-4">✅</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">
              Visit Saved!
            </h3>
            <p className="text-gray-500 mb-6">
              {selectedPet.name}'s visit has been recorded successfully.
            </p>

            {/* Visit Summary */}
            <div className="bg-gray-50 rounded-xl p-4 text-left mb-6">
              <p className="text-sm text-gray-500 mb-1">Diagnosis</p>
              <p className="font-medium text-gray-800 mb-3">
                {savedVisit.diagnosis}
              </p>

              {savedVisit.prescriptions?.length > 0 && (
                <>
                  <p className="text-sm text-gray-500 mb-1">Medicines</p>
                  {savedVisit.prescriptions.map((p, i) => (
                    <p key={i} className="text-sm text-gray-700">
                      • {p.medicineName} — {p.dosage}, {p.duration}
                    </p>
                  ))}
                </>
              )}

              {savedVisit.nextVisitDate && (
                <p className="text-sm text-blue-600 mt-3 font-medium">
                  📅 Next visit: {savedVisit.nextVisitDate}
                </p>
              )}
            </div>

            <button
              onClick={handleNewVisit}
              className="w-full bg-blue-600 text-white py-2 rounded-lg
                         hover:bg-blue-700 transition font-medium"
            >
              Start Next Patient
            </button>
          </div>
        )}
      </div>
    </div>
  );
}