#include "controllers/AuthController.h"
#include "services/AuthService.h"
#include "middleware/JwtFilter.h"
#include "utils/JsonHelper.h"
#include <rapidjson/document.h>

void AuthController::login(const drogon::HttpRequestPtr &req,
                           std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    rapidjson::Document body;
    if (!JsonHelper::parseRequestBody(req, body) ||
        !body.HasMember("email") || !body.HasMember("password")) {
        callback(JsonHelper::errorResponse("请提供邮箱和密码"));
        return;
    }

    std::string email = body["email"].GetString();
    std::string password = body["password"].GetString();

    AuthService authService;
    auto userInfo = authService.authenticateUser(email, password);
    if (!userInfo) {
        callback(JsonHelper::errorResponse("邮箱或密码错误", drogon::k401Unauthorized));
        return;
    }

    std::string token = authService.generateToken(*userInfo);

    rapidjson::Document data(rapidjson::kObjectType);
    auto& a = data.GetAllocator();
    data.AddMember("access_token", rapidjson::Value(token.c_str(), a), a);
    data.AddMember("token_type", "bearer", a);

    rapidjson::Value userObj(rapidjson::kObjectType);
    userObj.AddMember("id", rapidjson::Value(userInfo->user_id.c_str(), a), a);
    userObj.AddMember("email", rapidjson::Value(userInfo->email.c_str(), a), a);
    userObj.AddMember("name", rapidjson::Value(userInfo->full_name.c_str(), a), a);
    userObj.AddMember("department", rapidjson::Value(userInfo->department.c_str(), a), a);
    userObj.AddMember("role", rapidjson::Value(userInfo->role.c_str(), a), a);
    data.AddMember("user", userObj, a);

    callback(JsonHelper::successResponseWithData(data, "登录成功"));
}

void AuthController::me(const drogon::HttpRequestPtr &req,
                        std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    auto user = getCurrentUser(req);

    rapidjson::Document data(rapidjson::kObjectType);
    auto& a = data.GetAllocator();
    rapidjson::Value userObj(rapidjson::kObjectType);
    userObj.AddMember("id", rapidjson::Value(user.user_id.c_str(), a), a);
    userObj.AddMember("email", rapidjson::Value(user.email.c_str(), a), a);
    userObj.AddMember("name", rapidjson::Value(user.full_name.c_str(), a), a);
    userObj.AddMember("department", rapidjson::Value(user.department.c_str(), a), a);
    userObj.AddMember("role", rapidjson::Value(user.role.c_str(), a), a);
    data.AddMember("user", userObj, a);

    callback(JsonHelper::successResponseWithData(data));
}

void AuthController::logout(const drogon::HttpRequestPtr &req,
                            std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    callback(JsonHelper::successResponse("登出成功"));
}

void AuthController::refresh(const drogon::HttpRequestPtr &req,
                             std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    auto user = getCurrentUser(req);
    AuthService authService;
    std::string newToken = authService.generateToken(user);

    rapidjson::Document data(rapidjson::kObjectType);
    auto& a = data.GetAllocator();
    data.AddMember("access_token", rapidjson::Value(newToken.c_str(), a), a);
    data.AddMember("token_type", "bearer", a);

    callback(JsonHelper::successResponseWithData(data, "令牌刷新成功"));
}
