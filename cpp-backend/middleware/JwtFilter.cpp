#include "middleware/JwtFilter.h"
#include "services/AuthService.h"
#include "utils/JsonHelper.h"

void JwtFilter::doFilter(const drogon::HttpRequestPtr &req,
                         drogon::FilterCallback &&fcb,
                         drogon::FilterChainCallback &&fccb) {
    std::string authHeader(req->getHeader("Authorization"));
    if (authHeader.empty() || authHeader.substr(0, 7) != "Bearer ") {
        auto resp = JsonHelper::errorResponse("无效的认证令牌", drogon::k401Unauthorized);
        resp->addHeader("WWW-Authenticate", "Bearer");
        fcb(resp);
        return;
    }

    std::string token = authHeader.substr(7);
    AuthService authService;
    auto userInfo = authService.verifyToken(token);

    if (!userInfo) {
        auto resp = JsonHelper::errorResponse("无效的认证令牌", drogon::k401Unauthorized);
        resp->addHeader("WWW-Authenticate", "Bearer");
        fcb(resp);
        return;
    }

    // 将用户信息存入请求头（内部传递）
    // Drogon 不支持直接在 request 上存属性，用内部 header 传递
    const_cast<drogon::HttpRequestPtr&>(req)->addHeader("X-User-Id", userInfo->user_id);
    const_cast<drogon::HttpRequestPtr&>(req)->addHeader("X-User-Email", userInfo->email);
    const_cast<drogon::HttpRequestPtr&>(req)->addHeader("X-User-Name", userInfo->full_name);
    const_cast<drogon::HttpRequestPtr&>(req)->addHeader("X-User-Department", userInfo->department);
    const_cast<drogon::HttpRequestPtr&>(req)->addHeader("X-User-Role", userInfo->role);

    fccb();
}

void AdminFilter::doFilter(const drogon::HttpRequestPtr &req,
                           drogon::FilterCallback &&fcb,
                           drogon::FilterChainCallback &&fccb) {
    // 先执行 JWT 验证
    std::string authHeader(req->getHeader("Authorization"));
    if (authHeader.empty() || authHeader.substr(0, 7) != "Bearer ") {
        fcb(JsonHelper::errorResponse("无效的认证令牌", drogon::k401Unauthorized));
        return;
    }

    std::string token = authHeader.substr(7);
    AuthService authService;
    auto userInfo = authService.verifyToken(token);

    if (!userInfo) {
        fcb(JsonHelper::errorResponse("无效的认证令牌", drogon::k401Unauthorized));
        return;
    }

    if (userInfo->role != "admin") {
        fcb(JsonHelper::errorResponse("需要管理员权限", drogon::k403Forbidden));
        return;
    }

    const_cast<drogon::HttpRequestPtr&>(req)->addHeader("X-User-Id", userInfo->user_id);
    const_cast<drogon::HttpRequestPtr&>(req)->addHeader("X-User-Email", userInfo->email);
    const_cast<drogon::HttpRequestPtr&>(req)->addHeader("X-User-Name", userInfo->full_name);
    const_cast<drogon::HttpRequestPtr&>(req)->addHeader("X-User-Department", userInfo->department);
    const_cast<drogon::HttpRequestPtr&>(req)->addHeader("X-User-Role", userInfo->role);

    fccb();
}
