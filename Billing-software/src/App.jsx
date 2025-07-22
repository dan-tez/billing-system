import { useState } from 'react'
import './App.css'
import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import CaptivePortal from './captiveportal'
import PlanCheckout from './checkout'



function App() {

  return (
    <Router>
      <Routes>
        <Route path="/" element={<CaptivePortal />} />
        <Route path="/checkout/:planId" element={<PlanCheckout />} />
      </Routes>
    </Router>
  )
}

export default App
