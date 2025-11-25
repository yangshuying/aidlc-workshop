import { Routes, Route } from 'react-router-dom'
import { useState, useEffect } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { Card } from '@/components/ui/Card'
import Dashboard from '@/pages/reports/Dashboard'
import Reports from '@/pages/reports/Reports'
import ProductsPage from '@/pages/products/ProductsPage'
import CartPage from '@/pages/cart/CartPage'
import ProfilePage from '@/pages/profile/ProfilePage'
import AdminDashboard from '@/pages/admin/AdminDashboard'
import ProductManagement from '@/pages/admin/ProductManagement'
import EmployeeManagement from '@/pages/admin/EmployeeManagement'
import { ROUTES } from '@/constants'
import { creditService } from '@/services/credit'
import { cartService } from '@/services/cart'
import type { CreditBalance, CartSummary } from '@/types'

function Home() {
  const [creditBalance, setCreditBalance] = useState<CreditBalance | null>(null)
  const [cartSummary, setCartSummary] = useState<CartSummary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [credits, cart] = await Promise.all([
          creditService.getCreditBalance(),
          cartService.getCartSummary()
        ])
        setCreditBalance(credits)
        setCartSummary(cart)
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return <div>加载中...</div>
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">欢迎使用 AWSomeShop</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card title="我的积分">
          <div className="text-3xl font-bold text-blue-600">
            {creditBalance?.current_balance || 0}
          </div>
          <div className="text-gray-500">可用积分</div>
        </Card>
        <Card title="购物车">
          <div className="text-3xl font-bold text-green-600">
            {cartSummary?.total_items || 0}
          </div>
          <div className="text-gray-500">商品数量</div>
        </Card>
        <Card title="兑换记录">
          <div className="text-3xl font-bold text-purple-600">12</div>
          <div className="text-gray-500">历史兑换</div>
        </Card>
        <Card title="本月排名">
          <div className="text-3xl font-bold text-orange-600">#5</div>
          <div className="text-gray-500">部门排名</div>
        </Card>
      </div>
    </div>
  )
}

function Products() {
  return <ProductsPage />
}

function Cart() {
  return <CartPage />
}

function Profile() {
  return <ProfilePage />
}

export function DashboardPage() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path={ROUTES.PRODUCTS} element={<Products />} />
        <Route path={ROUTES.CART} element={<Cart />} />
        <Route path={ROUTES.PROFILE} element={<Profile />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/products" element={<ProductManagement />} />
        <Route path="/admin/employees" element={<EmployeeManagement />} />
        <Route path="/admin/reports" element={<Reports />} />
      </Routes>
    </AppLayout>
  )
}

export default DashboardPage
