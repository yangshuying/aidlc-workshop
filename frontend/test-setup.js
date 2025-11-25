#!/usr/bin/env node

/**
 * 前端基础设施测试脚本
 * 测试项目配置、依赖和基础功能
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

class FrontendTester {
  constructor() {
    this.testResults = []
  }

  test(name, testFn) {
    try {
      const result = testFn()
      this.testResults.push({ name, success: true, result })
      console.log(`✅ ${name}`)
      return true
    } catch (error) {
      this.testResults.push({ name, success: false, error: error.message })
      console.log(`❌ ${name}: ${error.message}`)
      return false
    }
  }

  testFileExists(name, filePath) {
    return this.test(name, () => {
      const fullPath = path.join(__dirname, filePath)
      if (!fs.existsSync(fullPath)) {
        throw new Error(`文件不存在: ${filePath}`)
      }
      return `文件存在: ${filePath}`
    })
  }

  testDirectoryExists(name, dirPath) {
    return this.test(name, () => {
      const fullPath = path.join(__dirname, dirPath)
      if (!fs.existsSync(fullPath)) {
        throw new Error(`目录不存在: ${dirPath}`)
      }
      return `目录存在: ${dirPath}`
    })
  }

  testPackageJson() {
    return this.test('package.json 配置', () => {
      const packagePath = path.join(__dirname, 'package.json')
      if (!fs.existsSync(packagePath)) {
        throw new Error('package.json 不存在')
      }

      const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'))
      
      // 检查必要的依赖
      const requiredDeps = ['react', 'react-dom', 'react-router-dom', 'antd']
      const missingDeps = requiredDeps.filter(dep => !packageJson.dependencies[dep])
      
      if (missingDeps.length > 0) {
        throw new Error(`缺少依赖: ${missingDeps.join(', ')}`)
      }

      // 检查脚本
      const requiredScripts = ['dev', 'build']
      const missingScripts = requiredScripts.filter(script => !packageJson.scripts[script])
      
      if (missingScripts.length > 0) {
        throw new Error(`缺少脚本: ${missingScripts.join(', ')}`)
      }

      return '配置正确'
    })
  }

  testTsConfig() {
    return this.test('TypeScript 配置', () => {
      const tsConfigPath = path.join(__dirname, 'tsconfig.json')
      if (!fs.existsSync(tsConfigPath)) {
        throw new Error('tsconfig.json 不存在')
      }

      const tsConfig = JSON.parse(fs.readFileSync(tsConfigPath, 'utf8'))
      
      if (!tsConfig.compilerOptions) {
        throw new Error('缺少 compilerOptions')
      }

      if (!tsConfig.compilerOptions.paths || !tsConfig.compilerOptions.paths['@/*']) {
        throw new Error('缺少路径别名配置')
      }

      return '配置正确'
    })
  }

  testViteConfig() {
    return this.test('Vite 配置', () => {
      const viteConfigPath = path.join(__dirname, 'vite.config.ts')
      if (!fs.existsSync(viteConfigPath)) {
        throw new Error('vite.config.ts 不存在')
      }

      const viteConfig = fs.readFileSync(viteConfigPath, 'utf8')
      
      if (!viteConfig.includes('@vitejs/plugin-react')) {
        throw new Error('缺少 React 插件配置')
      }

      if (!viteConfig.includes('alias')) {
        throw new Error('缺少路径别名配置')
      }

      if (!viteConfig.includes('proxy')) {
        throw new Error('缺少代理配置')
      }

      return '配置正确'
    })
  }

  testTailwindConfig() {
    return this.test('Tailwind CSS 配置', () => {
      const tailwindConfigPath = path.join(__dirname, 'tailwind.config.js')
      if (!fs.existsSync(tailwindConfigPath)) {
        throw new Error('tailwind.config.js 不存在')
      }

      const tailwindConfig = fs.readFileSync(tailwindConfigPath, 'utf8')
      
      if (!tailwindConfig.includes('content')) {
        throw new Error('缺少 content 配置')
      }

      if (!tailwindConfig.includes('./src/**/*.{js,ts,jsx,tsx}')) {
        throw new Error('缺少源文件路径配置')
      }

      return '配置正确'
    })
  }

  testSourceStructure() {
    const directories = [
      'src',
      'src/components',
      'src/components/ui',
      'src/components/layout',
      'src/components/common',
      'src/pages',
      'src/pages/auth',
      'src/services',
      'src/contexts',
      'src/utils',
      'src/types',
      'src/constants',
      'src/styles'
    ]

    directories.forEach(dir => {
      this.testDirectoryExists(`目录结构: ${dir}`, dir)
    })
  }

  testCoreFiles() {
    const files = [
      'src/main.tsx',
      'src/App.tsx',
      'src/styles/globals.css',
      'src/types/index.ts',
      'src/constants/index.ts',
      'src/utils/index.ts',
      'src/services/api.ts',
      'src/services/auth.ts',
      'src/contexts/AuthContext.tsx',
      'src/components/layout/AppLayout.tsx',
      'src/components/common/ProtectedRoute.tsx',
      'src/pages/auth/LoginPage.tsx'
    ]

    files.forEach(file => {
      this.testFileExists(`核心文件: ${path.basename(file)}`, file)
    })
  }

  testTypeDefinitions() {
    return this.test('TypeScript 类型定义', () => {
      const typesPath = path.join(__dirname, 'src/types/index.ts')
      const typesContent = fs.readFileSync(typesPath, 'utf8')
      
      const requiredTypes = ['User', 'Product', 'CartItem', 'ApiResponse']
      const missingTypes = requiredTypes.filter(type => !typesContent.includes(`interface ${type}`))
      
      if (missingTypes.length > 0) {
        throw new Error(`缺少类型定义: ${missingTypes.join(', ')}`)
      }

      return '类型定义完整'
    })
  }

  testConstants() {
    return this.test('常量定义', () => {
      const constantsPath = path.join(__dirname, 'src/constants/index.ts')
      const constantsContent = fs.readFileSync(constantsPath, 'utf8')
      
      const requiredConstants = ['API_BASE_URL', 'STORAGE_KEYS', 'ROUTES', 'USER_ROLES']
      const missingConstants = requiredConstants.filter(constant => !constantsContent.includes(constant))
      
      if (missingConstants.length > 0) {
        throw new Error(`缺少常量定义: ${missingConstants.join(', ')}`)
      }

      return '常量定义完整'
    })
  }

  runAllTests() {
    console.log('🚀 开始前端基础设施测试...\n')

    // 测试配置文件
    console.log('🔍 测试配置文件...')
    this.testPackageJson()
    this.testTsConfig()
    this.testViteConfig()
    this.testTailwindConfig()

    // 测试项目结构
    console.log('\n🔍 测试项目结构...')
    this.testSourceStructure()

    // 测试核心文件
    console.log('\n🔍 测试核心文件...')
    this.testCoreFiles()

    // 测试代码质量
    console.log('\n🔍 测试代码质量...')
    this.testTypeDefinitions()
    this.testConstants()

    // 统计结果
    const total = this.testResults.length
    const passed = this.testResults.filter(r => r.success).length
    const failed = total - passed

    console.log('\n' + '='.repeat(60))
    console.log('📊 前端基础设施测试结果:')
    console.log('='.repeat(60))
    console.log(`总测试数: ${total}`)
    console.log(`通过: ${passed} ✅`)
    console.log(`失败: ${failed} ❌`)
    console.log(`成功率: ${((passed / total) * 100).toFixed(1)}%`)

    if (failed > 0) {
      console.log('\n❌ 失败的测试:')
      this.testResults
        .filter(r => !r.success)
        .forEach(r => console.log(`  - ${r.name}: ${r.error}`))
    }

    return failed === 0
  }
}

// 运行测试
const tester = new FrontendTester()
const success = tester.runAllTests()

if (success) {
  console.log('\n🎉 所有基础设施测试通过！可以继续开发。')
} else {
  console.log('\n⚠️ 部分测试失败，请检查配置。')
}

process.exit(success ? 0 : 1)
