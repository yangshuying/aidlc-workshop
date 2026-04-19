#pragma once
#include <drogon/HttpFilter.h>
#include "models/User.h"

// JWT 认证过滤器 - 验证 Bearer token 并将 UserInfo 存入请求属性
class JwtFilter : public drogon::HttpFilter<JwtFilter> {
public:
    void doFilter(const drogon::HttpRequestPtr &req,
                  drogon::FilterCallback &&fcb,
                  drogon::FilterChainCallback &&fccb) override;
};

// 管理员权限过滤器
class AdminFilter : public drogon::HttpFilter<AdminFilter> {
public:
    void doFilter(const drogon::HttpRequestPtr &req,
                  drogon::FilterCallback &&fcb,
                  drogon::FilterChainCallback &&fccb) override;
};

// 从请求中获取当前用户信息的辅助函数
inline UserInfo getCurrentUser(const drogon::HttpRequestPtr &req) {
    UserInfo info;
    info.user_id = std::string(req->getHeader("X-User-Id"));
    info.email = std::string(req->getHeader("X-User-Email"));
    info.full_name = std::string(req->getHeader("X-User-Name"));
    info.department = std::string(req->getHeader("X-User-Department"));
    info.role = std::string(req->getHeader("X-User-Role"));
    return info;
}
