#include "services/AuthService.h"
#include "utils/Config.h"
#include "utils/PasswordHash.h"
#include "repositories/Database.h"
#include <jwt-cpp/jwt.h>
#include <jwt-cpp/traits/kazuho-picojson/defaults.h>
#include <chrono>
#include <sqlite3.h>

std::optional<AuthService::MockUser> AuthService::findMockUser(const std::string& email) {
    // 从数据库查找用户
    auto* db = Database::getInstance().getConnection();
    sqlite3_stmt* stmt;
    const char* sql = "SELECT id, email, password_hash, full_name, department, role FROM users WHERE email = ? AND status = 'active'";
    
    if (sqlite3_prepare_v2(db, sql, -1, &stmt, nullptr) != SQLITE_OK) return std::nullopt;
    sqlite3_bind_text(stmt, 1, email.c_str(), -1, SQLITE_TRANSIENT);

    std::optional<MockUser> user;
    if (sqlite3_step(stmt) == SQLITE_ROW) {
        MockUser u;
        u.id = reinterpret_cast<const char*>(sqlite3_column_text(stmt, 0));
        u.email = reinterpret_cast<const char*>(sqlite3_column_text(stmt, 1));
        u.password = sqlite3_column_text(stmt, 2) ? reinterpret_cast<const char*>(sqlite3_column_text(stmt, 2)) : "password123";
        u.full_name = reinterpret_cast<const char*>(sqlite3_column_text(stmt, 3));
        u.department = reinterpret_cast<const char*>(sqlite3_column_text(stmt, 4));
        u.role = reinterpret_cast<const char*>(sqlite3_column_text(stmt, 5));
        user = u;
    }
    sqlite3_finalize(stmt);
    return user;
}

std::optional<UserInfo> AuthService::authenticateUser(const std::string& email, const std::string& password) {
    auto mockUser = findMockUser(email);
    if (!mockUser) return std::nullopt;

    if (!PasswordHash::verify(password, mockUser->password)) return std::nullopt;

    UserInfo info;
    info.user_id = mockUser->id;
    info.email = mockUser->email;
    info.full_name = mockUser->full_name;
    info.department = mockUser->department;
    info.role = mockUser->role;
    return info;
}

std::string AuthService::generateToken(const UserInfo& user) {
    auto& config = Config::getInstance();
    auto now = std::chrono::system_clock::now();
    auto exp = now + std::chrono::minutes(config.getJwtExpireMinutes());

    auto token = jwt::create<jwt::traits::kazuho_picojson>()
        .set_issuer("awsomeshop")
        .set_subject(user.user_id)
        .set_issued_at(now)
        .set_expires_at(exp)
        .set_payload_claim("user_id", jwt::basic_claim<jwt::traits::kazuho_picojson>(user.user_id))
        .set_payload_claim("email", jwt::basic_claim<jwt::traits::kazuho_picojson>(user.email))
        .set_payload_claim("full_name", jwt::basic_claim<jwt::traits::kazuho_picojson>(user.full_name))
        .set_payload_claim("department", jwt::basic_claim<jwt::traits::kazuho_picojson>(user.department))
        .set_payload_claim("role", jwt::basic_claim<jwt::traits::kazuho_picojson>(user.role))
        .sign(jwt::algorithm::hs256{config.getJwtSecret()});

    return token;
}

std::optional<UserInfo> AuthService::verifyToken(const std::string& token) {
    try {
        auto& config = Config::getInstance();
        auto verifier = jwt::verify<jwt::traits::kazuho_picojson>()
            .allow_algorithm(jwt::algorithm::hs256{config.getJwtSecret()})
            .with_issuer("awsomeshop");

        auto decoded = jwt::decode<jwt::traits::kazuho_picojson>(token);
        verifier.verify(decoded);

        UserInfo info;
        info.user_id = decoded.get_payload_claim("user_id").as_string();
        info.email = decoded.get_payload_claim("email").as_string();
        info.full_name = decoded.get_payload_claim("full_name").as_string();
        info.department = decoded.get_payload_claim("department").as_string();
        info.role = decoded.get_payload_claim("role").as_string();
        return info;
    } catch (...) {
        return std::nullopt;
    }
}
