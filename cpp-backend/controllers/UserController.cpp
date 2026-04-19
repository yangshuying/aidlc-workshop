#include "controllers/UserController.h"
#include "middleware/JwtFilter.h"
#include "utils/JsonHelper.h"
#include "utils/UuidGenerator.h"
#include "repositories/Database.h"
#include <sqlite3.h>

void UserController::getEmployees(const drogon::HttpRequestPtr &req,
                                   std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    auto* db = Database::getInstance().getConnection();
    int page = req->getParameter("page").empty() ? 1 : std::stoi(std::string(req->getParameter("page")));
    int limit = req->getParameter("limit").empty() ? 20 : std::stoi(std::string(req->getParameter("limit")));
    auto dept = std::string(req->getParameter("department"));
    auto role = std::string(req->getParameter("role"));
    auto status = std::string(req->getParameter("status"));
    if (status.empty()) status = "active";

    std::string sql = "SELECT id, email, full_name, department, role, location, status, created_at FROM users WHERE status = ?";
    if (!dept.empty()) sql += " AND department = '" + dept + "'";
    if (!role.empty()) sql += " AND role = '" + role + "'";
    sql += " LIMIT ? OFFSET ?";

    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, sql.c_str(), -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, status.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_bind_int(stmt, 2, limit);
    sqlite3_bind_int(stmt, 3, (page - 1) * limit);

    rapidjson::Document data(rapidjson::kObjectType);
    auto& a = data.GetAllocator();
    rapidjson::Value employees(rapidjson::kArrayType);
    while (sqlite3_step(stmt) == SQLITE_ROW) {
        rapidjson::Value e(rapidjson::kObjectType);
        e.AddMember("id", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 0)), a), a);
        e.AddMember("email", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 1)), a), a);
        auto fn = reinterpret_cast<const char*>(sqlite3_column_text(stmt, 2));
        e.AddMember("name", rapidjson::Value(fn, a), a);
        e.AddMember("full_name", rapidjson::Value(fn, a), a);
        e.AddMember("department", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 3)), a), a);
        e.AddMember("role", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 4)), a), a);
        auto loc = sqlite3_column_text(stmt, 5);
        e.AddMember("location", loc ? rapidjson::Value(reinterpret_cast<const char*>(loc), a) : rapidjson::Value(rapidjson::kNullType), a);
        e.AddMember("status", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 6)), a), a);
        e.AddMember("created_at", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 7)), a), a);
        employees.PushBack(e, a);
    }
    sqlite3_finalize(stmt);
    // 同时提供 users 和 employees 字段，保持与 Python 版本 API 兼容
    int total = static_cast<int>(employees.GetArray().Size());
    rapidjson::Value employeesCopy(employees, a);
    data.AddMember("users", employees, a);
    data.AddMember("employees", employeesCopy, a);
    rapidjson::Value pagination(rapidjson::kObjectType);
    pagination.AddMember("page", page, a);
    pagination.AddMember("limit", limit, a);
    pagination.AddMember("total", total, a);
    data.AddMember("pagination", pagination, a);
    callback(JsonHelper::successResponseWithData(data));
}

void UserController::getProfile(const drogon::HttpRequestPtr &req,
                                 std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    auto user = getCurrentUser(req);
    auto* db = Database::getInstance().getConnection();
    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, "SELECT u.id, u.email, u.full_name, u.department, u.role, u.location, u.status, u.created_at, COALESCE(cb.current_balance, 0) FROM users u LEFT JOIN credit_balances cb ON u.id = cb.user_id WHERE u.id = ?", -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, user.user_id.c_str(), -1, SQLITE_TRANSIENT);

    if (sqlite3_step(stmt) != SQLITE_ROW) { sqlite3_finalize(stmt); callback(JsonHelper::errorResponse("用户不存在", drogon::k404NotFound)); return; }

    rapidjson::Document data(rapidjson::kObjectType);
    auto& a = data.GetAllocator();
    rapidjson::Value userObj(rapidjson::kObjectType);
    userObj.AddMember("id", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 0)), a), a);
    userObj.AddMember("email", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 1)), a), a);
    userObj.AddMember("full_name", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 2)), a), a);
    userObj.AddMember("name", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 2)), a), a);
    userObj.AddMember("department", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 3)), a), a);
    userObj.AddMember("role", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 4)), a), a);
    auto loc = sqlite3_column_text(stmt, 5);
    userObj.AddMember("location", loc ? rapidjson::Value(reinterpret_cast<const char*>(loc), a) : rapidjson::Value(rapidjson::kNullType), a);
    userObj.AddMember("status", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 6)), a), a);
    userObj.AddMember("credit_balance", sqlite3_column_int(stmt, 8), a);
    userObj.AddMember("created_at", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 7)), a), a);
    data.AddMember("user", userObj, a);
    sqlite3_finalize(stmt);
    callback(JsonHelper::successResponseWithData(data));
}

void UserController::updateProfile(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    auto user = getCurrentUser(req);
    rapidjson::Document body;
    if (!JsonHelper::parseRequestBody(req, body)) { callback(JsonHelper::errorResponse("无效的请求体")); return; }
    auto* db = Database::getInstance().getConnection();
    std::string sql = "UPDATE users SET updated_at = datetime('now')";
    if (body.HasMember("full_name")) sql += ", full_name = '" + std::string(body["full_name"].GetString()) + "'";
    if (body.HasMember("location")) sql += ", location = '" + std::string(body["location"].GetString()) + "'";
    sql += " WHERE id = ?";
    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, sql.c_str(), -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, user.user_id.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_step(stmt); sqlite3_finalize(stmt);
    callback(JsonHelper::successResponse("资料更新成功"));
}

void UserController::createEmployee(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    rapidjson::Document body;
    if (!JsonHelper::parseRequestBody(req, body)) { callback(JsonHelper::errorResponse("无效的请求体")); return; }

    // 校验必填字段
    if (!body.HasMember("email") || !body.HasMember("full_name") || !body.HasMember("department")) {
        callback(JsonHelper::errorResponse("缺少必填字段: email, full_name, department"));
        return;
    }
    auto* db = Database::getInstance().getConnection();
    std::string id = UuidGenerator::generate();
    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, "INSERT INTO users (id, cognito_user_id, email, full_name, department, role, location, password_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'password123', datetime('now'), datetime('now'))", -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, id.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_bind_text(stmt, 2, id.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_bind_text(stmt, 3, body["email"].GetString(), -1, SQLITE_TRANSIENT);
    sqlite3_bind_text(stmt, 4, body["full_name"].GetString(), -1, SQLITE_TRANSIENT);
    sqlite3_bind_text(stmt, 5, body["department"].GetString(), -1, SQLITE_TRANSIENT);
    sqlite3_bind_text(stmt, 6, body.HasMember("role") ? body["role"].GetString() : "employee", -1, SQLITE_TRANSIENT);
    sqlite3_bind_text(stmt, 7, body.HasMember("location") ? body["location"].GetString() : "", -1, SQLITE_TRANSIENT);
    int rc = sqlite3_step(stmt);
    sqlite3_finalize(stmt);

    if (rc != SQLITE_DONE) {
        std::string errMsg = sqlite3_errmsg(db);
        if (errMsg.find("UNIQUE") != std::string::npos) {
            callback(JsonHelper::errorResponse("邮箱已存在", drogon::k400BadRequest));
        } else {
            callback(JsonHelper::errorResponse("员工创建失败: " + errMsg, drogon::k500InternalServerError));
        }
        return;
    }

    // 创建积分余额
    std::string cbId = UuidGenerator::generate();
    sqlite3_prepare_v2(db, "INSERT INTO credit_balances (id, user_id, updated_at) VALUES (?, ?, datetime('now'))", -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, cbId.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_bind_text(stmt, 2, id.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_step(stmt); sqlite3_finalize(stmt);

    rapidjson::Document data(rapidjson::kObjectType);
    auto& a = data.GetAllocator();
    rapidjson::Value e(rapidjson::kObjectType);
    e.AddMember("id", rapidjson::Value(id.c_str(), a), a);
    e.AddMember("email", rapidjson::Value(body["email"].GetString(), a), a);
    e.AddMember("full_name", rapidjson::Value(body["full_name"].GetString(), a), a);
    e.AddMember("department", rapidjson::Value(body["department"].GetString(), a), a);
    e.AddMember("role", rapidjson::Value(body.HasMember("role") ? body["role"].GetString() : "employee", a), a);
    e.AddMember("status", "active", a);
    data.AddMember("employee", e, a);
    callback(JsonHelper::successResponseWithData(data, "员工创建成功"));
}

void UserController::updateEmployee(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback, std::string id) {
    auto user = getCurrentUser(req);
    if (user.role != "admin" && user.user_id != id) { callback(JsonHelper::errorResponse("只能更新自己的信息", drogon::k403Forbidden)); return; }
    rapidjson::Document body;
    if (!JsonHelper::parseRequestBody(req, body)) { callback(JsonHelper::errorResponse("无效的请求体")); return; }
    if (user.role != "admin" && body.HasMember("status")) { callback(JsonHelper::errorResponse("无权更新状态", drogon::k403Forbidden)); return; }

    auto* db = Database::getInstance().getConnection();
    std::string sql = "UPDATE users SET updated_at = datetime('now')";
    if (body.HasMember("full_name")) sql += ", full_name = '" + std::string(body["full_name"].GetString()) + "'";
    if (body.HasMember("department")) sql += ", department = '" + std::string(body["department"].GetString()) + "'";
    if (body.HasMember("location")) sql += ", location = '" + std::string(body["location"].GetString()) + "'";
    if (body.HasMember("status")) sql += ", status = '" + std::string(body["status"].GetString()) + "'";
    sql += " WHERE id = ?";
    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, sql.c_str(), -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, id.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_step(stmt);
    int changes = sqlite3_changes(db);
    sqlite3_finalize(stmt);
    if (changes == 0) { callback(JsonHelper::errorResponse("员工不存在", drogon::k404NotFound)); return; }
    callback(JsonHelper::successResponse("员工信息更新成功"));
}

void UserController::deleteEmployee(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback, std::string id) {
    auto* db = Database::getInstance().getConnection();
    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, "UPDATE users SET status = 'inactive', deleted_at = datetime('now') WHERE id = ?", -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, id.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_step(stmt);
    int changes = sqlite3_changes(db);
    sqlite3_finalize(stmt);
    if (changes == 0) { callback(JsonHelper::errorResponse("员工不存在", drogon::k404NotFound)); return; }
    callback(JsonHelper::successResponse("员工删除成功"));
}

void UserController::getDepartments(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    auto* db = Database::getInstance().getConnection();
    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, "SELECT DISTINCT department FROM users WHERE status = 'active' ORDER BY department", -1, &stmt, nullptr);
    rapidjson::Document data(rapidjson::kObjectType);
    auto& a = data.GetAllocator();
    rapidjson::Value depts(rapidjson::kArrayType);
    while (sqlite3_step(stmt) == SQLITE_ROW) {
        depts.PushBack(rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 0)), a), a);
    }
    sqlite3_finalize(stmt);
    data.AddMember("departments", depts, a);
    callback(JsonHelper::successResponseWithData(data));
}
