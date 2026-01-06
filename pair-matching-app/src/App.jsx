import { Routes, Route } from "react-router-dom";
import TopicsMenu from "./components/TopicsMenu.jsx";
import BiblicalMatching from "./components/BiblicalMatching.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<TopicsMenu />} />
      <Route path="/BiblicalMatching" element={<BiblicalMatching />} />
    </Routes>
  );
}
