import { Route, Routes } from 'react-router-dom';
import ModuleRoute from '../modules/module-route';

export const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/*" element={<ModuleRoute />}></Route>
      <Route path="/404" element={<ModuleRoute />}></Route>
    </Routes>
  );
};
