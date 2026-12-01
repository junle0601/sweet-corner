import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { RequireAuth, RequireTenant } from './components/ProtectedRoute';
import './App.css'
import Navbar from './components/Navbar';
import Footer from './components/Footer';
const Home = lazy(() => import('./pages/Home'));
const Calendar = lazy(() => import('./pages/Calendar'));
const Activity = lazy(() => import('./pages/Activity'));
const ActivityDetail = lazy(() => import('./pages/ActivityDetail'));
const Secret = lazy(() => import('./pages/Secret'));
const Gallery = lazy(() => import('./pages/Gallery'));
const Login = lazy(() => import('./pages/Login'));
const Onboarding = lazy(() => import('./pages/Onboarding'));

function App() {

  return (
    <>
    <div className="page-shell">
      <Navbar/>
      <main className="page-content">
        <Suspense fallback={<p role="status" className="route-loading">加载中…</p>}>
        <Routes>
          <Route path='/' element={<Home/>}></Route>
          <Route path='/login' element={<Login />} />
          <Route 
            path='/onboarding'
            element={
              <RequireAuth>
                <Onboarding/>
              </RequireAuth>
            }
          />
          <Route
            path='/calendar'
            element={
              <RequireTenant>
                <Calendar/>
              </RequireTenant>
            }>
          </Route>
          <Route
            path='/activity'
            element={
              <RequireTenant>
                <Activity/>
              </RequireTenant>
            }>
          </Route>
          <Route
          // :id creates a dynamic variable slot in URL
          // matches useParams() call, letting ActivityDetail component extract whatever string passed in that slot.
            path='/activity/:id'
            element={
              <RequireTenant>
                <ActivityDetail/>
              </RequireTenant>
            }
          />
          <Route
            path="/secret"
            element={
              <RequireTenant>
                <Secret/>
              </RequireTenant>
            }
          />
          <Route
            path='/gallery'
            element={
              <RequireTenant>
                <Gallery/>
              </RequireTenant>
            }
          />
        </Routes>
        </Suspense>
      </main>
      <Footer/>
    </div>
    </>
  )
}

export default App
