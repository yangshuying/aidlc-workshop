#include "controllers/ReportController.h"
#include "middleware/JwtFilter.h"
#include "utils/JsonHelper.h"
#include "repositories/Database.h"
#include <sqlite3.h>

void ReportController::getDashboardStats(const drogon::HttpRequestPtr &req,
                                          std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    auto* db = Database::getInstance().getConnection();
    rapidjson::Document data(rapidjson::kObjectType);
    auto& a = data.GetAllocator();
    rapidjson::Value stats(rapidjson::kObjectType);

    // 用户统计
    sqlite3_stmt* stmt;
    rapidjson::Value users(rapidjson::kObjectType);
    sqlite3_prepare_v2(db, "SELECT COUNT(*) FROM users", -1, &stmt, nullptr);
    sqlite3_step(stmt); users.AddMember("total", sqlite3_column_int(stmt, 0), a); sqlite3_finalize(stmt);
    sqlite3_prepare_v2(db, "SELECT COUNT(*) FROM users WHERE status='active'", -1, &stmt, nullptr);
    sqlite3_step(stmt); users.AddMember("active", sqlite3_column_int(stmt, 0), a); sqlite3_finalize(stmt);
    sqlite3_prepare_v2(db, "SELECT COUNT(*) FROM users WHERE status='inactive'", -1, &stmt, nullptr);
    sqlite3_step(stmt); users.AddMember("inactive", sqlite3_column_int(stmt, 0), a); sqlite3_finalize(stmt);
    stats.AddMember("users", users, a);

    // 产品统计
    rapidjson::Value products(rapidjson::kObjectType);
    sqlite3_prepare_v2(db, "SELECT COUNT(*) FROM products", -1, &stmt, nullptr);
    sqlite3_step(stmt); products.AddMember("total", sqlite3_column_int(stmt, 0), a); sqlite3_finalize(stmt);
    sqlite3_prepare_v2(db, "SELECT COUNT(*) FROM products WHERE status='active'", -1, &stmt, nullptr);
    sqlite3_step(stmt); products.AddMember("active", sqlite3_column_int(stmt, 0), a); sqlite3_finalize(stmt);
    sqlite3_prepare_v2(db, "SELECT COUNT(*) FROM products WHERE status='inactive'", -1, &stmt, nullptr);
    sqlite3_step(stmt); products.AddMember("inactive", sqlite3_column_int(stmt, 0), a); sqlite3_finalize(stmt);
    stats.AddMember("products", products, a);

    // 兑换统计
    rapidjson::Value redemptions(rapidjson::kObjectType);
    sqlite3_prepare_v2(db, "SELECT COUNT(*) FROM redemptions", -1, &stmt, nullptr);
    sqlite3_step(stmt); redemptions.AddMember("total", sqlite3_column_int(stmt, 0), a); sqlite3_finalize(stmt);
    sqlite3_prepare_v2(db, "SELECT COUNT(*) FROM redemptions WHERE status='pending'", -1, &stmt, nullptr);
    sqlite3_step(stmt); redemptions.AddMember("pending", sqlite3_column_int(stmt, 0), a); sqlite3_finalize(stmt);
    sqlite3_prepare_v2(db, "SELECT COUNT(*) FROM redemptions WHERE status='confirmed'", -1, &stmt, nullptr);
    sqlite3_step(stmt); redemptions.AddMember("completed", sqlite3_column_int(stmt, 0), a); sqlite3_finalize(stmt);
    stats.AddMember("redemptions", redemptions, a);

    // 积分消费
    rapidjson::Value points(rapidjson::kObjectType);
    sqlite3_prepare_v2(db, "SELECT COALESCE(SUM(total_spent), 0) FROM credit_balances", -1, &stmt, nullptr);
    sqlite3_step(stmt); points.AddMember("total_spent", sqlite3_column_int(stmt, 0), a); sqlite3_finalize(stmt);
    stats.AddMember("points", points, a);

    data.AddMember("dashboard_stats", stats, a);
    callback(JsonHelper::successResponseWithData(data));
}

void ReportController::getRedemptionTrends(const drogon::HttpRequestPtr &req,
                                            std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    int days = req->getParameter("days").empty() ? 30 : std::stoi(std::string(req->getParameter("days")));
    auto* db = Database::getInstance().getConnection();
    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, "SELECT date(created_at) as d, COUNT(*) FROM redemptions WHERE created_at >= date('now', '-' || ? || ' days') GROUP BY d ORDER BY d", -1, &stmt, nullptr);
    sqlite3_bind_int(stmt, 1, days);

    rapidjson::Document data(rapidjson::kObjectType);
    auto& a = data.GetAllocator();
    rapidjson::Value trends(rapidjson::kArrayType);
    while (sqlite3_step(stmt) == SQLITE_ROW) {
        rapidjson::Value t(rapidjson::kObjectType);
        auto d = reinterpret_cast<const char*>(sqlite3_column_text(stmt, 0));
        t.AddMember("label", rapidjson::Value(d, a), a);
        t.AddMember("count", sqlite3_column_int(stmt, 1), a);
        t.AddMember("date", rapidjson::Value(d, a), a);
        trends.PushBack(t, a);
    }
    sqlite3_finalize(stmt);
    data.AddMember("redemption_trends", trends, a);
    callback(JsonHelper::successResponseWithData(data));
}

void ReportController::getPopularProducts(const drogon::HttpRequestPtr &req,
                                           std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    int limit = req->getParameter("limit").empty() ? 10 : std::stoi(std::string(req->getParameter("limit")));
    auto* db = Database::getInstance().getConnection();
    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, "SELECT product_id, product_name, SUM(quantity) as cnt, SUM(total_points) as tp FROM redemption_items GROUP BY product_id ORDER BY cnt DESC LIMIT ?", -1, &stmt, nullptr);
    sqlite3_bind_int(stmt, 1, limit);

    rapidjson::Document data(rapidjson::kObjectType);
    auto& a = data.GetAllocator();
    rapidjson::Value products(rapidjson::kArrayType);
    while (sqlite3_step(stmt) == SQLITE_ROW) {
        rapidjson::Value p(rapidjson::kObjectType);
        p.AddMember("product_id", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 0)), a), a);
        p.AddMember("product_name", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 1)), a), a);
        p.AddMember("redemption_count", sqlite3_column_int(stmt, 2), a);
        p.AddMember("total_points", sqlite3_column_int(stmt, 3), a);
        products.PushBack(p, a);
    }
    sqlite3_finalize(stmt);
    data.AddMember("popular_products", products, a);
    callback(JsonHelper::successResponseWithData(data));
}

void ReportController::getDepartmentStats(const drogon::HttpRequestPtr &req,
                                           std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    auto* db = Database::getInstance().getConnection();
    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, "SELECT u.department, COUNT(DISTINCT u.id), COALESCE(SUM(cb.total_spent), 0), COUNT(DISTINCT r.id) FROM users u LEFT JOIN credit_balances cb ON u.id = cb.user_id LEFT JOIN redemptions r ON u.id = r.user_id WHERE u.status = 'active' GROUP BY u.department", -1, &stmt, nullptr);

    rapidjson::Document data(rapidjson::kObjectType);
    auto& a = data.GetAllocator();
    rapidjson::Value stats(rapidjson::kArrayType);
    while (sqlite3_step(stmt) == SQLITE_ROW) {
        rapidjson::Value s(rapidjson::kObjectType);
        s.AddMember("department", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 0)), a), a);
        s.AddMember("employee_count", sqlite3_column_int(stmt, 1), a);
        s.AddMember("total_spent", sqlite3_column_int(stmt, 2), a);
        s.AddMember("total_redemptions", sqlite3_column_int(stmt, 3), a);
        stats.PushBack(s, a);
    }
    sqlite3_finalize(stmt);
    data.AddMember("department_stats", stats, a);
    callback(JsonHelper::successResponseWithData(data));
}

void ReportController::getUserActivity(const drogon::HttpRequestPtr &req,
                                        std::function<void(const drogon::HttpResponsePtr &)> &&callback, std::string userId) {
    auto user = getCurrentUser(req);
    if (user.role != "admin" && user.user_id != userId) {
        callback(JsonHelper::errorResponse("只能查看自己的活动报告", drogon::k403Forbidden));
        return;
    }
    auto* db = Database::getInstance().getConnection();
    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, "SELECT u.full_name, COUNT(r.id), COALESCE(cb.total_spent, 0), COALESCE(cb.current_balance, 0) FROM users u LEFT JOIN credit_balances cb ON u.id = cb.user_id LEFT JOIN redemptions r ON u.id = r.user_id WHERE u.id = ? GROUP BY u.id", -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, userId.c_str(), -1, SQLITE_TRANSIENT);

    if (sqlite3_step(stmt) != SQLITE_ROW) { sqlite3_finalize(stmt); callback(JsonHelper::errorResponse("用户不存在", drogon::k404NotFound)); return; }

    rapidjson::Document data(rapidjson::kObjectType);
    auto& a = data.GetAllocator();
    rapidjson::Value report(rapidjson::kObjectType);
    report.AddMember("user_id", rapidjson::Value(userId.c_str(), a), a);
    report.AddMember("full_name", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 0)), a), a);
    report.AddMember("total_redemptions", sqlite3_column_int(stmt, 1), a);
    report.AddMember("total_points_spent", sqlite3_column_int(stmt, 2), a);
    report.AddMember("current_balance", sqlite3_column_int(stmt, 3), a);
    sqlite3_finalize(stmt);
    data.AddMember("user_activity_report", report, a);
    callback(JsonHelper::successResponseWithData(data));
}

void ReportController::getMyActivity(const drogon::HttpRequestPtr &req,
                                      std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    auto user = getCurrentUser(req);
    getUserActivity(req, std::move(callback), user.user_id);
}
