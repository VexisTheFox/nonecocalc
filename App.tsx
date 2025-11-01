import React, { useState, useEffect } from 'react';
import Calculator from './components/Calculator';
import Modal from './components/Modal';

const App: React.FC = () => {
  const [showModal, setShowModal] = useState<boolean>(false);

  useEffect(() => {
    const hasVisited = localStorage.getItem('non-eco-calc-visited');
    if (!hasVisited) {
      setShowModal(true);
    }
  }, []);

  const handleCloseModal = () => {
    localStorage.setItem('non-eco-calc-visited', 'true');
    setShowModal(false);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center font-sans p-4">
      <main className="w-full max-w-md mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold text-center mb-2 text-emerald-400 tracking-wider">
          Non-Eco Calc
        </h1>
        <p className="text-center text-slate-400 mb-6">The world's most resource-intensive basic calculator.</p>
        <Calculator />
      </main>
      <Modal isOpen={showModal} onClose={handleCloseModal}>
        <h2 className="text-2xl font-bold mb-4 text-slate-800">Welcome to the Non-Eco Calc!</h2>
        <p className="text-slate-600 mb-4">
          Ever wondered about the environmental cost of convenience? This calculator gives you a playful, exaggerated glimpse.
        </p>
        <p className="text-slate-600">
          For every simple calculation you perform, we ask a powerful AI for the answer and then estimate how much water was hypothetically "used" in the process.
        </p>
      </Modal>
    </div>
  );
};

export default App;
