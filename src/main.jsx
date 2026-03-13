import './index.css'
import App from './App.jsx'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { CssBaseline, ThemeProvider } from '@mui/material'
import ProjectPage from "./components/ProjectPage.jsx"
import ContactForm from "./components/ContactForm.jsx"
import theme from './theme.js'

ReactDOM.createRoot(document.getElementById('root')).render(
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/project/:id" element={<ProjectPage />} />
        <Route path="/contact-us" element={<ContactForm />} />
      </Routes>
    </BrowserRouter>
  </ThemeProvider>
)
