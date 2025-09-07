import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App'
import Main from './component/main/main'
import reportWebVitals from './reportWebVitals'
import Ware from './component/warehouse/warehouse'

const root = ReactDOM.createRoot(document.getElementById('root'))
root.render(
  <React.StrictMode>
    <Router>
      <Routes>
        <Route path='/' element={<App />} />
        <Route path='/main' element={<Main />} />
        <Route path='/ware' element={<Ware/>}/>
      </Routes>
    </Router>
  </React.StrictMode>
)

reportWebVitals()
