import { BrowserRouter as Router, Routes, Route } from "react-router";
import HomePage from "@/react-app/pages/Home";
import PassengerPage from "@/react-app/pages/Passenger";
import DriverPage from "@/react-app/pages/Driver";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/passenger" element={<PassengerPage />} />
        <Route path="/driver" element={<DriverPage />} />
      </Routes>
    </Router>
  );
}
