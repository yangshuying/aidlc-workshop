#pragma once
#include "models/User.h"
#include <optional>
#include <string>

class AuthService {
public:
    std::optional<UserInfo> authenticateUser(const std::string& email, const std::string& password);
    std::string generateToken(const UserInfo& user);
    std::optional<UserInfo> verifyToken(const std::string& token);

private:
    // Mock 用户数据（开发模式）
    struct MockUser {
        std::string id;
        std::string email;
        std::string password;
        std::string full_name;
        std::string department;
        std::string role;
    };
    std::optional<MockUser> findMockUser(const std::string& email);
};
