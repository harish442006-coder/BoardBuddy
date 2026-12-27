import './App.css'
import { Route,Routes } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import ProtectedRoute from './components/ProtectedRoute'
import Dashboard from './pages/Dashboard'

function App() {
  
  return (
    <Routes >
      <Route path='/login' element={<Login/>}/>
      <Route path='/register' element={<Register/>}/>
      <Route 
      path='/'
      element={
        <ProtectedRoute>
          <Dashboard/>
        </ProtectedRoute>
      }
      />
      <Route
      path="/boards/:boardId"
      element={
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      }
/>
    </Routes>
  )
}
export default App
