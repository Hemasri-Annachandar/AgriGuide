import React, { useState, useRef } from 'react';
import { UploadCloud, ShieldCheck, Loader2, AlertCircle } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

const DiseaseDetection = () => {
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResult(null);
      setError(null);
    }
  };

  const analyzeImage = async () => {
    if (!image) return;
    setLoading(true);
    setError(null);

    if (!ai) {
      setError("API Key not found. Please add VITE_GEMINI_API_KEY to your .env file.");
      setLoading(false);
      return;
    }

    try {
      // Convert image to base64
      const base64Data = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          // Remove the data:image/jpeg;base64, prefix
          const base64 = reader.result.split(',')[1];
          resolve(base64);
        };
        reader.readAsDataURL(image);
      });

      const prompt = `You are an expert plant pathologist. Analyze this image of a plant leaf. 
Return your response as a strict JSON object with these exact keys:
{"disease": "name of disease or 'Healthy'", "confidence": "percentage", "remedy": "actionable steps to treat or maintain"}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          prompt,
          {
            inlineData: {
              data: base64Data,
              mimeType: image.type
            }
          }
        ],
        config: {
          responseMimeType: 'application/json',
        }
      });

      const data = JSON.parse(response.text);
      setResult(data);
    } catch (err) {
      console.error(err);
      setError("Failed to analyze image. Please ensure the image is clear and your API key is valid.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2>Plant Disease Detection</h2>
          <p className="text-muted">Upload an image of a plant leaf for AI analysis.</p>
        </div>
        
        {error && <div className="warning-box mb-4" style={{borderLeftColor: 'red'}}><p style={{color: 'red', margin: 0}}>{error}</p></div>}

        <input 
          type="file" 
          accept="image/*" 
          style={{ display: 'none' }} 
          ref={fileInputRef}
          onChange={handleFileSelect}
        />

        {!previewUrl ? (
          <div 
            onClick={() => fileInputRef.current.click()}
            style={{
              border: '2px dashed var(--color-primary)',
              borderRadius: 'var(--radius-lg)',
              padding: '4rem 2rem',
              textAlign: 'center',
              backgroundColor: 'rgba(16, 185, 129, 0.05)',
              cursor: 'pointer',
              transition: 'all var(--transition-fast)'
            }}
          >
            <UploadCloud size={48} className="text-primary" style={{ margin: '0 auto 1rem' }} />
            <h3 style={{ marginBottom: '0.5rem' }}>Click to Upload Image</h3>
            <p className="text-muted mb-4">Supports JPG, PNG, WEBP</p>
            <button className="btn btn-primary">Select Image</button>
          </div>
        ) : (
          <div style={{ textAlign: 'center' }}>
            <img 
              src={previewUrl} 
              alt="Plant leaf preview" 
              style={{ maxWidth: '100%', maxHeight: '300px', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', boxShadow: 'var(--shadow-md)' }} 
            />
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button className="btn btn-secondary" onClick={() => { setPreviewUrl(null); setImage(null); setResult(null); }}>
                Choose Another
              </button>
              <button className="btn btn-primary" onClick={analyzeImage} disabled={loading}>
                {loading ? <><Loader2 className="spinner" size={20} /> Analyzing...</> : 'Analyze with AI'}
              </button>
            </div>
          </div>
        )}
        
        <div className="mt-4" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center', color: 'var(--color-text-muted)' }}>
          <ShieldCheck size={18} />
          <span style={{ fontSize: '0.875rem' }}>Powered by Gemini Vision AI for accurate detection.</span>
        </div>
      </div>

      {result && (
        <div className="glass-panel animate-fade-in">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem' }}>
            <AlertCircle size={32} className={result.disease.toLowerCase() === 'healthy' ? 'text-primary' : 'text-secondary'} />
            <div>
              <h3 style={{ margin: 0 }}>Analysis Result</h3>
              <p className="text-muted" style={{ margin: 0 }}>Confidence: {result.confidence}</p>
            </div>
          </div>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Detected Status</h4>
            <h2 className={result.disease.toLowerCase() === 'healthy' ? 'text-primary' : 'text-secondary'}>
              {result.disease}
            </h2>
          </div>
          
          <div>
            <h4 style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Actionable Remedy</h4>
            <div style={{ background: 'var(--color-surface)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
              <p style={{ margin: 0 }}>{result.remedy}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DiseaseDetection;
