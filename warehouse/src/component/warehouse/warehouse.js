import { useEffect } from 'react'


function WareHouse () {
  // useEffect(()=>{
  //   const fetchTree = async ()=>{
  //     const user = await getTree()
  //   }
  //   fetchTree()
  // })
  const getTree = async () => {
    try {
      const token = localStorage.getItem('token')

      const response = await fetch(
        'http://localhost:3001/api/categories/tree',
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          mode: 'cors'
        }
      )
      if (!response.ok) {
        throw new Error(`HTTP error! status:${response.status}`)
      }
      const data = await response.json()
      return data
    } catch (error) {
      console.error('Ошибка загрузки профиля:', error)
      return null
    }
  }
  getTree()

  return (
    <div>
      <div className='left-dashbord'>
        ß
      </div>
      <div>
        <div></div>
      </div>
    </div>
  )
}

export default WareHouse
