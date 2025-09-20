import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { SWOTEditor } from './SWOTEditor';
import { SWOTView } from './SWOTView';

export const SWOTAnalysis: React.FC = () => {
  return (
    <Routes>
      <Route path="new" element={<SWOTEditor />} />
      <Route path=":id" element={<SWOTView />} />
      <Route path=":id/edit" element={<SWOTEditor />} />
    </Routes>
  );
};