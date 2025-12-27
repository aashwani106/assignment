
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import TraceList from './pages/dashboard/TraceList';
import TraceDetail from './pages/dashboard/TraceDetail';
import DemoRunner from './pages/demo/DemoRunner';

function App() {
  return (
    <Router>
      <div className="flex min-h-screen bg-neutral-950 text-neutral-200 font-sans selection:bg-blue-500/30">
        {/* Main Content Area */}
        <div className="flex-1 mr-80 relative z-0">
          <Routes>
            <Route path="/" element={<TraceList />} />
            <Route path="/trace/:id" element={<TraceDetail />} />
          </Routes>
        </div>

        {/* Fixed Right Sidebar for Demo Control */}
        <DemoRunner />
      </div>
    </Router>
  );
}

export default App;
