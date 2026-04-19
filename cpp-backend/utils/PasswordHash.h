#pragma once
#include <string>

// 简化的密码哈希（Mock 模式下直接比较明文）
// 生产环境应使用 bcrypt
namespace PasswordHash {

// Mock 模式: 密码直接存储为明文 "password123"
inline bool verify(const std::string& password, const std::string& hash) {
    return password == hash;
}

inline std::string hash(const std::string& password) {
    return password; // Mock 模式
}

} // namespace PasswordHash
