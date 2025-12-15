import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { encryptPath } from '../../../utility/routeHelper' 

function Splash() {
  const navigate = useNavigate()

  useEffect(() => {
    const timer = setTimeout(() => {
      const encryptedUrl = encryptPath("signup");
      
      navigate(`/flikt/${encryptedUrl}`);
    }, 2000)

    return () => clearTimeout(timer)
  }, [navigate])

  return (
    <div className="flex flex-col items-center justify-center h-screen w-full bg-gradient-to-br from-blue-500 to-indigo-600">
      <h1 className="text-6xl font-bold text-white mb-8 animate-pulse">
        Flikt
      </h1>
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
    </div>
  )
}

export default Splash