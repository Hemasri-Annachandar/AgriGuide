import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Loader2, Sprout, Plus } from 'lucide-react';
import { useFarm } from '../context/FarmContext';
import { useNavigate } from 'react-router-dom';
import './CropRecommender.css';

// Initialize Gemini API with environment variable
// Users must add VITE_GEMINI_API_KEY to their .env file
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

const CropRecommender = () => {
  const { addCrop } = useFarm();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    soilType: '',
    season: '',
    location: '',
  });
  const [loading, setLoading] = useState(false);
  const [recommendation, setRecommendation] = useState(null);
  const [error, setError] = useState(null);

  const handleAddCrop = () => {
    if (recommendation) {
      addCrop(recommendation);
      navigate('/'); // Redirect to dashboard
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setRecommendation(null);
    
    if (!ai) {
      setError("API Key not found. Please add VITE_GEMINI_API_KEY to your .env file.");
      setLoading(false);
      return;
    }

    try {
      const prompt = `Act as an expert agricultural AI. 
Based on the following parameters:
- Soil Type: ${formData.soilType}
- Season: ${formData.season}
- Location: ${formData.location}

Recommend the best crop to plant. Provide the response as a strict JSON object with these exact keys: 
{"primaryCrop": "name", "reason": "why it's good", "expectedYield": "estimate", "risks": "potential risks", "alternatives": ["alt1", "alt2"]}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        }
      });
      
      const text = response.text;
      const data = JSON.parse(text);
      setRecommendation(data);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch recommendation. Ensure your API key is valid.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="recommender-container">
      <div className="glass-panel form-panel">
        <h2>Crop Recommender</h2>
        <p className="text-muted mb-6">Enter your farm details to get real AI-powered crop suggestions using Gemini API.</p>
        
        {error && <div className="warning-box mb-4" style={{borderLeftColor: 'red'}}><p style={{color: 'red', margin: 0}}>{error}</p></div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Soil Type</label>
            <select name="soilType" className="form-control" required onChange={handleInputChange} value={formData.soilType}>
              <option value="">Select soil type</option>
              <option value="loamy">Loamy</option>
              <option value="clay">Clay</option>
              <option value="sandy">Sandy</option>
              <option value="silt">Silt</option>
            </select>
          </div>
          
          <div className="form-group">
            <label className="form-label">Season</label>
            <select name="season" className="form-control" required onChange={handleInputChange} value={formData.season}>
              <option value="">Select season</option>
              <option value="summer">Summer (Kharif)</option>
              <option value="winter">Winter (Rabi)</option>
              <option value="monsoon">Monsoon</option>
              <option value="spring">Spring (Zaid)</option>
            </select>
          </div>
          
          <div className="form-group">
            <label className="form-label">Location (State/Region)</label>
            <input name="location" type="text" className="form-control" placeholder="e.g., California, Central Valley" required onChange={handleInputChange} value={formData.location} />
          </div>
          
          <button type="submit" className="btn btn-primary w-full mt-4" disabled={loading}>
            {loading ? <><Loader2 className="spinner" size={20} /> Analyzing Data...</> : 'Get Recommendations'}
          </button>
        </form>
      </div>

      {recommendation && (
        <div className="glass-panel result-panel animate-fade-in">
          <div className="result-header">
            <div className="icon-wrapper"><Sprout size={32} /></div>
            <div>
              <h3>Recommended Crop</h3>
              <h2 className="text-primary">{recommendation.primaryCrop}</h2>
            </div>
          </div>
          
          <div className="result-content">
            <div className="result-section">
              <h4>Why {recommendation.primaryCrop}?</h4>
              <p>{recommendation.reason}</p>
            </div>
            
            <div className="result-section">
              <h4>Expected Yield</h4>
              <p>{recommendation.expectedYield}</p>
            </div>
            
            <div className="result-section warning-box">
              <h4>Farming Risks</h4>
              <p>{recommendation.risks}</p>
            </div>
            
            <div className="result-section">
              <h4>Alternatives</h4>
              <div className="tags">
                {recommendation.alternatives.map((alt, i) => (
                  <span key={i} className="tag">{alt}</span>
                ))}
              </div>
            </div>

            <button className="btn btn-primary w-full mt-4" onClick={handleAddCrop}>
              <Plus size={20} /> Add to My Farm
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CropRecommender;
