import './App.css'
import { Route,Routes } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import ProtectedRoute from './components/ProtectedRoute'
import Dashboard from './pages/Dashboard'
import PublicRoute from './components/PublicRoute'

function App() {
  
  return (
    <Routes >
      <Route 
      path='/login' 
      element={
       <PublicRoute>
         <Login/>
       </PublicRoute>
      }/>
      <Route 
      path='/register' 
      element={
       <PublicRoute>
        <Register/>
       </PublicRoute>
      }/>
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
