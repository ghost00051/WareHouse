import openMenu from '../../img/menu-open.svg'
import tovar from '../../img/tovar.svg'
import wareHouse from '../../img/warehouse.svg'

function WareHouse () {
  return (
    <div>
      <div className='left-dashbord'>
        <div className='img-open-close'>
          <img src={openMenu} alt='Открыть меню' />
        </div>
        <div>
          <div>
            <img src={tovar} alt='Товари и категории' />
            <p>Товары и категории</p>
          </div>
          <div>
            <img src={wareHouse} alt='склады' />
            <p>Склады</p>
          </div>
        </div>ß
      </div>
      <div>
        <div>
            
        </div>
      </div>
    </div>
  )
}

export default WareHouse
