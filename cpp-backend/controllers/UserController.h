#pragma once
#include <drogon/HttpController.h>

class UserController : public drogon::HttpController<UserController> {
public:
    METHOD_LIST_BEGIN
    ADD_METHOD_TO(UserController::getEmployees, "/api/users", drogon::Get, "AdminFilter");
    ADD_METHOD_TO(UserController::getProfile, "/api/users/profile", drogon::Get, "JwtFilter");
    ADD_METHOD_TO(UserController::updateProfile, "/api/users/profile", drogon::Put, "JwtFilter");
    ADD_METHOD_TO(UserController::createEmployee, "/api/users", drogon::Post, "AdminFilter");
    ADD_METHOD_TO(UserController::updateEmployee, "/api/users/{id}", drogon::Put, "JwtFilter");
    ADD_METHOD_TO(UserController::deleteEmployee, "/api/users/{id}", drogon::Delete, "AdminFilter");
    ADD_METHOD_TO(UserController::getDepartments, "/api/users/departments/list", drogon::Get, "JwtFilter");
    METHOD_LIST_END

    void getEmployees(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback);
    void getProfile(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback);
    void updateProfile(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback);
    void createEmployee(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback);
    void updateEmployee(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback, std::string id);
    void deleteEmployee(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback, std::string id);
    void getDepartments(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback);
};
