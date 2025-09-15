import { useState } from 'react'
import CategoryManager from './CategoryManager'
import LeftPanel from '../leftPanel/leftPanel'
import '../../css/addProducts.css'

function AddProducts ({ onProductAdded }) {
  const [photo, setPhoto] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    decription: '',
    category_id: null,
    unit: ''
  })
  const productsGoToServer = async event => {
    event.preventDefault()
    const formDataToSend = new FormData()
    formDataToSend.append('name', formData.name)
    formDataToSend.append('decription', formData.description)
    formDataToSend.append('category_id', formData.category_id)
    formDataToSend.append('unit', formData.unit)

    if (photo) {
      formDataToSend.append('photo', photo)
    }
    if (!formData.category_id) {
      alert('Выберите или создайте категорию')
      return
    }
    setIsLoading(true)
    try {
      const response = await fetch('http://localhost:3001/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: formDataToSend
      })
      if (response.ok) {
        const result = await response.json()
        alert('Товар успешно добавлен!')
        setFormData({ name: '', description: '', category_id: null, unit: '' })
        setPhoto(null)
        onProductAdded(result.product)
      } else {
      }
      const responseData = await response.json()
      console.log('Response Status:', response.status)
      console.log('Response Data:', responseData)
    } catch (error) {
      console.log('error')
    }
  }

  const handleCategorySelect = categoryId => {
    setFormData(prev => ({ ...prev, category_id: categoryId }))
  }

  const handleCategoryCreated = newCategory => {
    setFormData(prev => ({ ...prev, category_id: newCategory.id }))
  }

  return (
    <div className='god-of-add'>
      <div className='aded-link'>
        <LeftPanel></LeftPanel>
      </div>
      <div>
        <form onSubmit={productsGoToServer}>
          <div>
            <label>Введите название товара</label>
            <input
              type='text'
              value={formData.name}
              onChange={e =>
                setFormData(prev => ({ ...prev, name: e.target.value }))
              }
            />
          </div>
          <div>
            <label>Введите опсиания товара</label>
            <textarea
              value={formData.decription}
              onChange={e =>
                setFormData(prev => ({ ...prev, decription: e.target.value }))
              }
              rows={3}
            />
          </div>
          <div>
            <CategoryManager
              onCategorySelect={handleCategorySelect}
              onCategoryCreated={handleCategoryCreated}
              selectedCategory={formData.category_id}
            />
          </div>
          <div>
            <label>Выберите единицу измерения</label>
            <select
              value={formData.unit}
              onChange={e =>
                setFormData(prev => ({ ...prev, unit: e.target.value }))
              }
            >
              <option value=''></option>
              <option value='шт'>Штуки</option>
              <option value='м'>Метра</option>
              <option value='кг'>Килограммы</option>
            </select>
          </div>
          <div>
            <input
              accept='image/*'
              type='file'
              onChange={e => setPhoto(e.target.files[0])}
            />
          </div>
          <button type='submit' disabled={isLoading}>
            Добавить
          </button>
        </form>
      </div>
    </div>
  )
}

export default AddProducts
