import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App'
import Main from './component/main/main'
import reportWebVitals from './reportWebVitals'
import Ware from './component/warehouse/warehouse'
import AddProducts from './component/addProducts/addProducts'
import AddWare from './component/addWare/addWare'
import AddCaregories from './component/addCategories/addCategories'

const root = ReactDOM.createRoot(document.getElementById('root'))
root.render(
  <React.StrictMode>
    <Router>
      <Routes>
        <Route path='/' element={<App />} />
        <Route path='/main' element={<Main />} />
        <Route path='/ware' element={<Ware />} />
        <Route path='/addProducts' element={<AddProducts />} />
        <Route path='/addWare' element={<AddWare />} />
        <Route path='/addCategories' element={<AddCaregories />} />
      </Routes>
    </Router>
  </React.StrictMode>
)

reportWebVitals()
