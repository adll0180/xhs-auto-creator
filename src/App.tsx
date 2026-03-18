import { Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout";
import Dashboard from "./pages/Dashboard";
import NoteAnalyzer from "./pages/NoteAnalyzer";
import HotSearch from "./pages/HotSearch";
import ReviewAnalyzer from "./pages/ReviewAnalyzer";
import NoteManager from "./pages/NoteManager";
import Settings from "./pages/Settings";
import { ToastContainer } from "./components/common/Toast";

function App() {
  return (
    <>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/analyzer" element={<NoteAnalyzer />} />
          <Route path="/hot-search" element={<HotSearch />} />
          <Route path="/reviews" element={<ReviewAnalyzer />} />
          <Route path="/notes" element={<NoteManager />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Layout>
      <ToastContainer />
    </>
  );
}

export default App;
