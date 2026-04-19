# 构建指令

## 前置条件

### 系统要求
- **操作系统**: macOS (Apple Silicon 或 Intel)
- **编译器**: clang++ (Xcode Command Line Tools)
- **CMake**: 3.16+
- **Conan**: 2.x
- **Python**: 3.x (Conan 依赖)

### 安装依赖工具

```bash
# 安装 Xcode Command Line Tools（如果未安装）
xcode-select --install

# 安装 CMake
brew install cmake

# 安装 Conan
pip3 install conan

# 检测 Conan profile（首次使用）
conan profile detect
```

## 构建步骤

### 1. 安装 C++ 依赖

```bash
cd cpp-backend

# 使用 Conan 安装所有依赖
conan install . --output-folder=build --build=missing
```

这会下载并编译以下依赖：
- Drogon 1.9.1（Web 框架）
- RapidJSON（JSON 处理）
- SQLite3 3.44.2（数据库）
- jwt-cpp 0.7.0（JWT 处理）
- OpenSSL 3.2.0（加密）

首次构建可能需要 5-10 分钟（编译 Drogon 和 OpenSSL）。

### 2. 配置 CMake

```bash
cmake -B build -DCMAKE_TOOLCHAIN_FILE=build/conan_toolchain.cmake -DCMAKE_BUILD_TYPE=Release
```

### 3. 编译

```bash
cmake --build build -j$(sysctl -n hw.ncpu)
```

### 4. 验证构建成功

- **预期输出**: 编译完成无错误，生成 `build/awsomeshop-server` 可执行文件
- **构建产物**: `cpp-backend/build/awsomeshop-server`
- **可接受的警告**: Drogon 内部的弃用警告可以忽略

### 5. 导入测试数据

```bash
# 确保数据目录存在
mkdir -p ../data

# 启动服务器（会自动创建表）
./build/awsomeshop-server &
sleep 2

# 导入测试数据
sqlite3 ../data/awsomeshop.db < scripts/mock_data.sql

# 停止服务器
kill %1
```

### 6. 一键构建和运行

```bash
# 从项目根目录
bash start-cpp-backend.sh
```

## 运行

```bash
cd cpp-backend/build
./awsomeshop-server
```

服务器启动后：
- API 地址: http://127.0.0.1:8000
- 健康检查: http://127.0.0.1:8000/api/health

## 故障排除

### Conan 依赖安装失败
```bash
# 清理 Conan 缓存
conan remove "*" -c
# 重新安装
conan install . --output-folder=build --build=missing
```

### CMake 找不到依赖
```bash
# 确保使用 Conan 生成的 toolchain
cmake -B build -DCMAKE_TOOLCHAIN_FILE=build/conan_toolchain.cmake
```

### 编译错误: 找不到头文件
```bash
# 检查 Conan 是否正确安装
conan list "*"
# 重新安装依赖
conan install . --output-folder=build --build=missing
```

### 运行时: 数据库打开失败
```bash
# 确保 data 目录存在且有写权限
mkdir -p data
chmod 755 data
```
