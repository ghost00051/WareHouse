import { useState, useEffect } from 'react'

const CategoryTree = ({ categories, onCategorySelect, productsCount }) => {
  const buildTree = items => {
    const itemMap = {}
    const tree = []
    items.forEach(item => {
      itemMap[item.id] = { ...item, children: [] }
    })

    items.forEach(item => {
      if (item.parent_id && itemMap[item.parent_id]) {
        itemMap[item.parent_id].children.push(itemMap[item.id])
      } else {
        tree.push(itemMap[item.id])
      }
    })
    return tree
  }

  const TreeNode = ({ node }) => {
    const nodeLevel = node.level || 1
    const [isExpanded, setIsExpanded] = useState(nodeLevel < 3) 
    const hasChildren = node.children && node.children.length > 0
    const isGroup = nodeLevel === 1

    return (
      <div className={`tree-node level-${nodeLevel}`}>
        <div className='node-content' onClick={() => onCategorySelect?.(node)}>
          {hasChildren && nodeLevel >= 2 && ( 
            <span
              className='toggle-icon'
              onClick={e => {
                e.stopPropagation()
                setIsExpanded(!isExpanded)
              }}
            >
              {isExpanded ? '▼' : '►'}
            </span>
          )}
          {hasChildren && nodeLevel < 2 && (
            <span className='toggle-icon static'>▼</span>
          )}
          {!hasChildren && (
            <span className='toggle-icon-placeholder'>•</span>
          )}
          <span className='node-name'>
            {node.name}
            {productsCount && productsCount[node.id] > 0 && (
              <span className='product-count'> ({productsCount[node.id]})</span>
            )}
          </span>
          <span className='node-info'>
            (ID: {node.id}, {isGroup ? 'Группа' : 'Подгруппа'})
          </span>
        </div>
        {hasChildren && (nodeLevel < 2 || isExpanded) && (
          <div className='node-children'>
            {node.children.map(child => (
              <TreeNode key={child.id} node={child} />
            ))}
          </div>
        )}
      </div>
    )
  }

  const treeData = buildTree(categories)
  
  return (
    <div className='categories-tree'>
      <p className='VisionOfCategories'>Дерево категорий</p>
      {treeData.length > 0 ? (
        treeData.map(node => <TreeNode key={node.id} node={node} />)
      ) : (
        <p>Нет категорий для отображения</p>
      )}
    </div>
  )
}

export default CategoryTree