// import openMenu from '../../img/menu-open.svg'
import tovar from '../../img/tovar.svg'
import wareHouse from '../../img/wareHouse.svg'
import main from '../../img/main.svg'
import addedProducts from '../../img/addedProducts.svg'
import { Link, useNavigate } from 'react-router-dom'
import '../../css/leftPanel.css'
import { useState } from 'react'

function LeftPanel () {
  const navigate = useNavigate()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const handleWareHouse = () => {
    navigate('/ware')
  }
  const handleAddProducts = () => {
    navigate('/addProducts')
    setIsMenuOpen(false)
  }

  const handleAddWareHouse = () => {
    navigate('/addWare')
    setIsMenuOpen(false)
  }

  const handleAddCatogories =() =>{
    navigate('/addCategories')
  }

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  //   const button = document.querySelector('.button')
  //   const menu = document.querySelector('.mennu')
  //   const menuLinks = document.querySelector('.menu-link')
  //   button.addEventListener('click', e => {
  //     button.classList.toggle('active')
  //     if (button.classList.contains('active')) {
  //       button.setAttribute('aria-expanded', 'true')
  //       menu.setAttribute('aria-hidden', 'false')
  //       menuLinks.forEach(link => link.setAttribute('tabindex', '0'))
  //     } else {
  //       button.setAttribute('aria-expanded', 'false')
  //       menu.setAttribute('aria-hidden', 'true')
  //       menuLinks.forEach(link => link.setAttribute('tabindex', '0'))
  //     }
  //   })

  return (
    <div className='god-od-leftPanel'>
      <div className='left-dashbord'>
        {/* <div className='img-open-close'>
          <img src={openMenu} alt='Открыть меню' />
        </div> */}
        <div>
          <div className='linkToHome'>
            <img src={main} alt='домой'/>
            <p>Домой</p>
          </div>
          <div className='productsCategories'>
            <img src={tovar} alt='Товари и категории' />
            <p>Товары и категории</p>
          </div>
          <div onClick={handleWareHouse} className='links-of-warehouse'>
            <img src={wareHouse} alt='склады' />
            <p>Склады</p>
          </div> 
          <div>
            <img src={addedProducts} alt='Добавить склад или товары'/>
            <button
              className={`button ${isMenuOpen ? 'active' : ''}`}
              onClick={toggleMenu}
              aria-expanded={isMenuOpen}
            >
              Управление
            </button>
            {isMenuOpen && (
              <div className='dropdown-menu'>
                <div className='menu-item'>
                  <p className='menu-link' onClick={handleAddProducts}>
                    Управление товарами
                  </p>
                </div>
                <div className='menu-item' onClick={handleAddWareHouse}>
                  <p className='menu-link'>Управления складами</p>
                </div>
                <div className='menu-item' onClick={handleAddCatogories}>
                  <p className='menu-link'>Управления категориями</p>
                </div>
              </div>
            )}
          </div>
          <div>
            <p>Что-то другое</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LeftPanel
