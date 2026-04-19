# 技术栈决策

## 核心技术栈

| 技术 | 选择 | 版本 | 理由 |
|------|------|------|------|
| 语言 | C++ | 17 | 稳定，广泛支持，足够现代特性 |
| Web 框架 | Drogon | 1.9.x | 高性能异步框架，类似 FastAPI 风格 |
| 数据库 | SQLite3 | 3.x | 与现有数据库兼容，C API 直接操作 |
| JSON | RapidJSON | cci.x | 高性能，用户选择 |
| JWT | jwt-cpp | 0.7.x | 纯头文件库，支持 HS256 |
| 构建 | CMake | 3.16+ | 最流行的 C++ 构建系统 |
| 包管理 | Conan | 2.x | 用户选择，去中心化包管理 |
| 编译器 | clang++ | macOS 自带 | Xcode Command Line Tools |

## Conan 依赖配置

```ini
[requires]
drogon/1.9.1
rapidjson/cci.20230929
sqlite3/3.44.2
jwt-cpp/0.7.0
bcrypt/1.0  # 或使用 openssl 的 bcrypt

[generators]
CMakeDeps
CMakeToolchain

[options]
drogon/*:with_sqlite3=True
```

## CMake 最低配置

```cmake
cmake_minimum_required(VERSION 3.16)
project(awsomeshop-backend CXX)
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

find_package(Drogon REQUIRED)
find_package(RapidJSON REQUIRED)
find_package(sqlite3 REQUIRED)
find_package(jwt-cpp REQUIRED)

add_executable(awsomeshop-server
    main.cpp
    # ... 所有源文件
)

target_link_libraries(awsomeshop-server
    Drogon::Drogon
    sqlite3::sqlite3
    jwt-cpp::jwt-cpp
)
```

## 编译和运行

```bash
# 安装依赖
conan install . --output-folder=build --build=missing

# 配置
cmake -B build -DCMAKE_TOOLCHAIN_FILE=build/conan_toolchain.cmake

# 编译
cmake --build build

# 运行
./build/awsomeshop-server
```

## 密码哈希方案

由于 bcrypt 在 Conan 中的可用性可能有限，备选方案：
1. **首选**: 使用 OpenSSL 的 bcrypt 支持（Drogon 已依赖 OpenSSL）
2. **备选**: 集成 libbcrypt 源码（单文件）
3. **简化**: 开发环境使用 SHA256 + salt（Mock 模式下密码验证可简化）

## UUID 生成方案

macOS 提供 `uuid/uuid.h` 系统头文件：
```cpp
#include <uuid/uuid.h>
std::string generateUuid() {
    uuid_t uuid;
    uuid_generate_random(uuid);
    char str[37];
    uuid_unparse_lower(uuid, str);
    return std::string(str);
}
```

## 配置文件格式 (config.json)

```json
{
  "app_name": "AWSomeShop Backend",
  "debug": true,
  "version": "1.0.0",
  "server": {
    "host": "0.0.0.0",
    "port": 8000
  },
  "database": {
    "path": "../data/awsomeshop.db"
  },
  "jwt": {
    "secret_key": "your-secret-key-change-in-production",
    "algorithm": "HS256",
    "expire_minutes": 30
  },
  "cors": {
    "origins": ["http://localhost:3000", "http://127.0.0.1:3000"]
  },
  "mock_auth": true
}
```
