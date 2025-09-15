import LeftPanel from '../leftPanel/leftPanel'
import '../../css/addware.css'
import { useState } from 'react'

function AddWare () {
  const [name, setName] = useState('')
  const addWare = async event => {
    event.preventDefault()
    try {
      const response = await fetch('http://localhost:3001/api/warehouses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name
        })
      })
      const responseData = await response.json()
      console.log('Response Status', response.status)
      console.log('Response Data', responseData)
    } catch (error) {
      console.log(error)
    }
  }

  return (
    <div className='godOfWare'>
      <LeftPanel></LeftPanel>
      <div className='childOfWare'>
        <p className='input-god-of-names'>Добавить склад</p>
        <form onSubmit={addWare}>
          <div className='inputs-of-server-ware'>
            <label>Введите название склада</label>
            <input
              onChange={e => setName(e.target.value)}
              value={name}
              type='text'
              required
            />
          </div>
          <button>Добавить склад</button>
        </form>
      </div>
    </div>
  )
}

export default AddWare
