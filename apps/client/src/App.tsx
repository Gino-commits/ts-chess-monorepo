import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import { lazy, Suspense } from 'react'

const SignUpPage = lazy(() => import('./pages/SignUpPage.jsx'))
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'))

function App() {
  return <Suspense fallback={<p>Loading...</p>}>
    <Routes>
      <Route path='/login' element={<LoginPage />}></Route>
      <Route path='signup' element={<SignUpPage />} />
    </Routes>
  </Suspense>

}

export default App
