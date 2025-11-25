import { useState, useEffect } from 'react'
import { Card, Input, Select, Button, Space } from 'antd'
import { SearchOutlined, ClearOutlined } from '@ant-design/icons'
import { productService } from '@/services/product'
import { debounce } from '@/utils'
import type { ProductFilters } from '@/services/product'

const { Search } = Input
const { Option } = Select

interface ProductFilterProps {
  onFiltersChange: (filters: ProductFilters) => void
  initialFilters?: ProductFilters
}

export function ProductFilter({ onFiltersChange, initialFilters = {} }: ProductFilterProps) {
  const [filters, setFilters] = useState<ProductFilters>(initialFilters)
  const [categories, setCategories] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  // 防抖搜索
  const debouncedSearch = debounce((searchValue: string) => {
    const newFilters = { ...filters, search: searchValue || undefined }
    setFilters(newFilters)
    onFiltersChange(newFilters)
  }, 500)

  useEffect(() => {
    loadCategories()
  }, [])

  const loadCategories = async () => {
    try {
      const categoryList = await productService.getCategories()
      setCategories(categoryList)
    } catch (error) {
      console.error('加载类别失败:', error)
    }
  }

  const handleSearchChange = (value: string) => {
    debouncedSearch(value)
  }

  const handleCategoryChange = (category: string | undefined) => {
    const newFilters = { ...filters, category }
    setFilters(newFilters)
    onFiltersChange(newFilters)
  }

  const handleStatusChange = (status: string | undefined) => {
    const newFilters = { ...filters, status }
    setFilters(newFilters)
    onFiltersChange(newFilters)
  }

  const handleClearFilters = () => {
    const clearedFilters: ProductFilters = {}
    setFilters(clearedFilters)
    onFiltersChange(clearedFilters)
  }

  const hasActiveFilters = filters.search || filters.category || filters.status

  return (
    <Card className="mb-6">
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Search
              placeholder="搜索产品名称或描述..."
              allowClear
              enterButton={<SearchOutlined />}
              size="large"
              defaultValue={filters.search}
              onChange={(e) => handleSearchChange(e.target.value)}
              onSearch={handleSearchChange}
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-1 sm:flex-none sm:w-48">
            <label className="block text-sm font-medium mb-1">产品类别</label>
            <Select
              placeholder="选择类别"
              allowClear
              className="w-full"
              value={filters.category}
              onChange={handleCategoryChange}
            >
              {categories.map(category => (
                <Option key={category} value={category}>
                  {category}
                </Option>
              ))}
            </Select>
          </div>

          <div className="flex-1 sm:flex-none sm:w-32">
            <label className="block text-sm font-medium mb-1">状态</label>
            <Select
              placeholder="状态"
              allowClear
              className="w-full"
              value={filters.status}
              onChange={handleStatusChange}
            >
              <Option value="active">上架中</Option>
              <Option value="inactive">已下架</Option>
            </Select>
          </div>

          {hasActiveFilters && (
            <Button
              icon={<ClearOutlined />}
              onClick={handleClearFilters}
            >
              清除筛选
            </Button>
          )}
        </div>

        {hasActiveFilters && (
          <div className="text-sm text-gray-500">
            当前筛选: 
            {filters.search && <span className="ml-1">搜索"{filters.search}"</span>}
            {filters.category && <span className="ml-1">类别"{filters.category}"</span>}
            {filters.status && <span className="ml-1">状态"{filters.status === 'active' ? '上架中' : '已下架'}"</span>}
          </div>
        )}
      </div>
    </Card>
  )
}

export default ProductFilter
