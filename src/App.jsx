import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import CropRecommender from './pages/CropRecommender';
import DiseaseDetection from './pages/DiseaseDetection';
import GuidanceHub from './pages/GuidanceHub';
import Chatbot from './pages/Chatbot';
import { FarmProvider } from './context/FarmContext';

function App() {
  return (
    <FarmProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/recommend" element={<CropRecommender />} />
            <Route path="/disease" element={<DiseaseDetection />} />
            <Route path="/guidance" element={<GuidanceHub />} />
            <Route path="/chat" element={<Chatbot />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </Router>
    </FarmProvider>
  );
}

export default App;
