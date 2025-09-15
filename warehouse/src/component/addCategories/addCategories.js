import LeftPanel from '../leftPanel/leftPanel'
import '../../css/addCategories.css'
import { useEffect, useRef, useState } from 'react'
import Cross from '../../img/Cross.svg'
import CategoryTree from '../allCategories/allCategories'

function AddCategories () {
  const [nameEdit, setName] = useState('')
  const [parentIdEdit, setParentId] = useState('')
  const [nameSec, setNameSec] = useState('')
  const [secParentEdit, setSecParentEdit] = useState('')
  const [categories, setCategories] = useState([])
  const [isFormVisible, setIsFormVisible] = useState(false)
  const [isFormRelVisible, setIsFormRelVisible] = useState(false)
  const [isformDelVisible, setIsFormDelVisible] = useState(false)
  const [showNotificationOne, setShowNotificationOne] = useState(false)
  const [showNotificationSec, setShowNotificationSec] = useState(false)
  const [editingCategoryId, setEditingCategoryId] = useState('')
  const [deleteCategoryId, setDeleteCategoryId] = useState('')
  const [allCategories, setAllCategories] = useState([])
  const [timeLeft, setTimeLeft] = useState(0)
  const [subcategories, setSubCategories] = useState([])
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const timeRef = useRef(null)

  const getSubcaregories = async categoryId => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(
        `http://localhost:3001/api/categories/${categoryId}/subcategories`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      )
      if (response.ok) {
        const data = await response.json()
        setSubCategories(data)
      } else {
        throw new Error('Ошибка при получении подкатегорий')
      }
    } catch (error) {
      console.error('Ошибка при получении подкатегорий:', error)
    }
  }

  const deleteCategories = async event => {
    try {
      if (!deleteCategoryId) {
        alert('Выберите категорию для удаления', 'error')
        return
      }

      await getSubcaregories(deleteCategoryId)

      if (subcategories.length > 0) {
        setShowDeleteConfirm(true)
        return
      }
      await performDelete()
    } catch (error) {
      console.error('Ошибка при удаление категории:', error)
    }
  }

  const performDelete = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(
        `http://localhost:3001/api/categories/${deleteCategoryId}`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          credentials: 'include',
          mode: 'cors'
        }
      )
      if (!response.ok) {
        throw new Error(`HTTP error! status:${response.status}`)
      }
      if (!response.ok) {
        if (response.status === 400) {
          throw new Error(
            'Невозможно удалить категорию, так как в ней или её подкатегориях есть товары'
          )
        }
        throw new Error(`HTTP error! status:${response.status}`)
      }
      console.log('Категория успешно удалена')
      setDeleteCategoryId('')
      setSubCategories([])
      setShowDeleteConfirm(false)
      setShowDeleteConfirm(false)
      getTraaCategories()
    } catch (error) {
      console.error('Ошибка при удаление категории:', error)
    }
  }

  const editCategories = async event => {
    event.preventDefault()
    try {
      const name = nameSec
      const parent_id = secParentEdit === '' ? null : secParentEdit
      const token = localStorage.getItem('token')
      if (!editingCategoryId) {
        alert('Выберите категорию для редактирвоания')
        return
      }

      const response = await fetch(
        `http://localhost:3001/api/categories/${editingCategoryId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            name,
            parent_id
          })
        }
      )
      if (!response.ok) {
        throw new Error(`HTTP error! status:${response.status}`)
      }
      const data = await response.json()
      console.log('Категория успешно изменена')
      getTraaCategories()
      setIsFormRelVisible(false)
      setEditingCategoryId('')
      setNameSec('')
      setSecParentEdit('')
      setShowNotificationSec(true)
      setTimeLeft(5)
      if (timeRef.current) {
        clearInterval(timeRef.current)
      }
      timeRef.current = setInterval(() => {
        setTimeLeft(prevTime => {
          if (prevTime <= 1) {
            clearInterval(timeRef.current)
            setShowNotificationSec(false)
            return 0
          }
          return prevTime - 1
        })
      }, 1000)
      return data
    } catch (error) {
      console.error('Ошибка при редактирование поля', error)
      return null
    }
  }

  const addCategories = async event => {
    event.preventDefault()
    try {
      const name = nameEdit
      const parent_id = parentIdEdit === '' ? null : parentIdEdit
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:3001/api/categories', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name,
          parent_id
        })
      })
      const responseData = await response.json()
      console.log('Response Status:', response.status)
      console.log('Response Data:', responseData)
      getTraaCategories()
      setIsFormVisible(false)
      setName('')
      setParentId('')

      setShowNotificationOne(true)
      setTimeLeft(5)
      if (timeRef.current) {
        clearInterval(timeRef.current)
      }
      timeRef.current = setInterval(() => {
        setTimeLeft(prevTime => {
          if (prevTime <= 1) {
            clearInterval(timeRef.current)
            setShowNotificationOne(false)
            return 0
          }
          return prevTime - 1
        })
      }, 1000)
    } catch (error) {
      console.log('error')
    }
  }

  const getTraaCategories = async event => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(
        'http://localhost:3001/api/categories/tree',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          credentials: 'include',
          mode: 'cors'
        }
      )
      if (!response.ok) {
        throw new Error(`HTTP server status: ${response.status}`)
      }
      const data = await response.json()
      console.log('Status:', data)
      setCategories(data)
      setAllCategories(data)
    } catch (error) {
      console.log(error)
    }
  }
  const toggleAddedVisible = () => {
    setIsFormVisible(!isFormVisible)
  }

  const togleRelVisible = () => {
    setIsFormRelVisible(!isFormRelVisible)
  }

  const toggleDelVis = () => {
    setIsFormDelVisible(!isformDelVisible)
  }

  const closeform = () => {
    setIsFormVisible(false)
    setParentId('')
    setName('')
  }

  const closeRelForm = () => {
    setIsFormRelVisible(false)
  }

  const closeDelForm = () => {
    setIsFormDelVisible(false)
  }

  useEffect(() => {
    getTraaCategories()

    return () => {
      if (timeRef.current) {
        clearInterval(timeRef.current)
      }
    }
  }, [])

  // const getProductsCountByCategory = async () => {
  //   try {
  //     const token = localStorage.getItem('token')
  //     const response = await fetch(
  //       'http://localhost:3001/api/categories/tree',
  //       {
  //         method: 'GET',
  //         headers: {
  //           Authorization: `Bearer ${token}`,
  //           'Content-Type': 'application/json'
  //         }
  //       }
  //     )
  //     if (response.ok) {
  //       const data = await response.json()
  //       setProductsCount(data)
  //     }
  //   } catch (error) {}
  // }

  const levelOneCategories = categories.filter(category => category.level === 1)

  return (
    <div className='god-of-block-addCategories'>
      <LeftPanel></LeftPanel>
      <div className='other-panel'>
        <div>
          <p className='headerOfControl'>Управление категориями</p>
          <div className='blocks-for-administartion-tree'>
            <button className='styleOfButtonAdded' onClick={toggleAddedVisible}>
              Добавить категорию
            </button>
            <button className='styleOfButtonRel' onClick={togleRelVisible}>
              Редактрировать
            </button>
            <button className='styleOfButtonDel' onClick={toggleDelVis}>
              Удалить
            </button>
          </div>
        </div>
        <div className={`addToCategories ${isFormVisible ? 'vision' : ''}`}>
          <form onSubmit={addCategories}>
            <div className='removeWindow'>
              <img
                src={Cross}
                onClick={closeform}
                alt='Закрыть'
                className='imgOfCloseForm'
              />
            </div>
            <div className='nameOfCategories'>
              <label>Название категории</label>
              <input
                type='text'
                onChange={e => setName(e.target.value)}
                required
              />
            </div>
            <div className='parent-category-selector'>
              <label>Родительская категория (необязательно):</label>
              <select
                value={parentIdEdit}
                onChange={e => setParentId(e.target.value)}
              >
                <option value=''>
                  -- Без родительской категории (создать корневую) --
                </option>
                {allCategories.map(category => (
                  <option key={category.id} value={category.id}>
                    {/* ИЗМЕНИТЬ с category.label на category.path ИЛИ category.name */}
                    {category.path || category.name}
                  </option>
                ))}
              </select>
            </div>
            <button className='saveOfCategories'>Сохранить</button>
          </form>
        </div>

        <div
          className={`СategoryAdded ${showNotificationOne ? 'visible' : ''}`}
        >
          <p>Категория добавлена</p>
          <div className='timer-container'>
            <svg className='timer-svg' viewBox='0 0 100 100'>
              <circle className='timer-circle-bg' cx='50' cy='50' r='45' />
              <circle
                className='timer-circle'
                cx='50'
                cy='50'
                r='45'
                style={{
                  strokeDashoffset: 283 - (283 * timeLeft) / 5
                }}
              />
            </svg>
            <div className='timer-text'>{timeLeft}</div>
          </div>
        </div>

        <div className={`editCategories ${isFormRelVisible ? 'vision' : ''}`}>
          <form onSubmit={editCategories}>
            <div className='removeWindow'>
              <img
                src={Cross}
                onClick={closeRelForm}
                alt='Закрыть'
                className='imgOfCloseForm'
              />
            </div>
            <div className='TheСategoryToEdit'>
              <label>Выберите категорию для редактирования</label>
              <select
                value={editingCategoryId}
                onChange={e => setEditingCategoryId(e.target.value)}
              >
                <option value=''>-- Выберите --</option>
                {allCategories.map(category => (
                  <option key={category.id} value={category.id}>
                    {'→ '.repeat(category.level - 1)} {category.name}
                  </option>
                ))}
              </select>
            </div>
            <div className='entranceNewCategories'>
              <label>Введите новое название категории</label>
              <input
                value={nameSec}
                onChange={e => setNameSec(e.target.value)}
                type='text'
                required
              />
            </div>
            <div className='entranceNewParentsCategories'>
              <label>Выберите новую родительскую категорию</label>
              <select
                value={secParentEdit}
                onChange={e => setSecParentEdit(e.target.value)}
              >
                <option value=''>-- Без родительской категории --</option>
                {allCategories
                  .filter(category => category.id !== editingCategoryId)
                  .map(category => (
                    <option key={category.id} value={category.id}>
                      {'→ '.repeat(category.level - 1)} {category.name}
                    </option>
                  ))}
              </select>
            </div>
            <button className='saveOfAddCategories'>Сохранить изменения</button>
          </form>
        </div>

        <div
          className={`CategoriesEdit ${showNotificationSec ? 'visible' : ''}`}
        >
          <p>Категория отредактирована</p>
          <div className='timer-container'>
            <svg className='timer-svg' viewBox='0 0 100 100'>
              <circle className='timer-circle-bg' cx='50' cy='50' r='45' />
              <circle
                className='timer-circle'
                cx='50'
                cy='50'
                r='45'
                style={{
                  strokeDashoffset: 283 - (283 * timeLeft) / 5
                }}
              />
            </svg>
            <div className='timer-text'>{timeLeft}</div>
          </div>
        </div>

        <div className={`deleteCategories ${isformDelVisible ? 'vision' : ''}`}>
          <form
            onSubmit={e => {
              e.preventDefault()
              deleteCategories()
            }}
          >
            <div className='removeWindow'>
              <img
                src={Cross}
                onClick={closeDelForm}
                alt='Закрыть'
                className='imgOfCloseForm'
              />
            </div>
            <div className='TheСategoryToEdit'>
              <label>Выберите категорию для удаления</label>
              <select
                value={deleteCategoryId}
                onChange={async e => {
                  setDeleteCategoryId(e.target.value)
                  if (e.target.value) {
                    await getSubcaregories(e.target.value)
                  } else {
                    setSubCategories([])
                  }
                }}
              >
                <option value=''>-- Выберите --</option>
                {allCategories.map(category => (
                  <option key={category.id} value={category.id}>
                    {'→ '.repeat(category.level - 1)} {category.name}
                  </option>
                ))}
              </select>
            </div>
            {subcategories.length > 0 && (
              <div className='subcategories-warning'>
                <p>
                  ⚠️ Внимание! При удалении этой категории также будут удалены:
                </p>
                <ul>
                  {subcategories.map(subcat => (
                    <li key={subcat.id}>
                      {'→ '.repeat(subcat.level)} {subcat.name}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <button type='submit' className='deleteCategoriesGoToServer'>
              Удалить категорию
            </button>
          </form>
          {showDeleteConfirm && (
            <div className='delete-confirm-modal'>
              <div className='modal-content'>
                <p>Подтверждение удаления</p>
                <p>
                  Вы уверены, что хотите удалить эту категорию вместе со всеми
                  подкатегориями?
                </p>

                <div className='subcategories-list'>
                  <p>Будут удалены следующие категории:</p>
                  <ul>
                    <li>
                      {allCategories.find(c => c.id === deleteCategoryId)?.name}{' '}
                      (основная)
                    </li>
                    {subcategories.map(subcat => (
                      <li key={subcat.id}>
                        {'→ '.repeat(subcat.level)} {subcat.name}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className='modal-buttons'>
                  <button
                    onClick={() => performDelete()}
                    className='confirm-btn'
                  >
                    Да, удалить
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className='cancel-btn'
                  >
                    Отмена
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className='visionTree'>
          <CategoryTree categories={allCategories} />
        </div>
      </div>
    </div>
  )
}

export default AddCategories
