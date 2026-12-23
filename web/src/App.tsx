import { Route, Routes } from 'react-router-dom';
import { Landing } from './pages/Landing';
import { HostPage } from './pages/HostPage';
import { RunthroughPage } from './pages/RunthroughPage';
import { PlayerPage } from './pages/PlayerPage';
import { QuestionsPage } from './pages/QuestionsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PhotoPage } from './pages/PhotoPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/host" element={<HostPage />} />
      <Route path="/runthrough/:slide?" element={<RunthroughPage />} />
      <Route path="/play" element={<PlayerPage />} />
      <Route path="/play/:joinCode" element={<PlayerPage />} />
      <Route path="/questions" element={<QuestionsPage />} />
      <Route path="/photo" element={<PhotoPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
