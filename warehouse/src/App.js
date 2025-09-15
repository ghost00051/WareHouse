import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './App.css'

function App () {
  const main = useNavigate()
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')

  const login = async event => {
    event.preventDefault()
    try {
      const response = await fetch('http://localhost:3001/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username,
          password
        })
      })
      const responseData = await response.json()
      console.log('Response Status:', response.status)
      console.log('Response Data:', responseData)
      if (response.ok) {
        localStorage.setItem('token', responseData.token)
        main('/main')
      } else{
        console.log('Ошибка регистрации')
      }
    } catch (error) {
      console.log('error')
    }
  }

  return (
    <div className='App'>
      <header className='App-header'>
        <p className='entrace-main'>Вход</p>
        <form onSubmit={login}>
          <div className='inputs-entr-form'>
            <label htmlFor='username'>Логин</label>
            <input
              onChange={e => setUsername(e.target.value)}
              value={username}
              type='text'
              name='login'
              required
            />
          </div>
          <div className='inputs-entr-form'>
            <label htmlFor='login'>Пароль</label>
            <input
              onChange={e => setPassword(e.target.value)}
              type='password'
              name='login'
              required
            />
          </div>
          <button>Войти</button>
        </form>
      </header>
    </div>
  )
}

export default App
