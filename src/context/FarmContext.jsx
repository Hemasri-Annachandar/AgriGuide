import React, { createContext, useContext, useState } from 'react';

const FarmContext = createContext();

export const useFarm = () => useContext(FarmContext);

export const FarmProvider = ({ children }) => {
  const [activeCrops, setActiveCrops] = useState([
    {
      id: 1,
      name: 'Wheat',
      plantedAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
      expectedYield: '2.5 - 3.0 tons per hectare',
      status: 'healthy'
    }
  ]);

  const addCrop = (cropData) => {
    const newCrop = {
      id: Date.now(),
      name: cropData.primaryCrop,
      plantedAt: new Date().toISOString(),
      expectedYield: cropData.expectedYield,
      status: 'healthy' // Initial status
    };
    setActiveCrops(prev => [...prev, newCrop]);
  };

  const updateCropStatus = (id, newStatus) => {
    setActiveCrops(prev => prev.map(crop => 
      crop.id === id ? { ...crop, status: newStatus } : crop
    ));
  };

  return (
    <FarmContext.Provider value={{ activeCrops, addCrop, updateCropStatus }}>
      {children}
    </FarmContext.Provider>
  );
};
