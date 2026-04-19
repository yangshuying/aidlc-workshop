#include "controllers/ProductController.h"
#include "middleware/JwtFilter.h"
#include "utils/JsonHelper.h"
#include "repositories/Database.h"
#include "utils/UuidGenerator.h"
#include <rapidjson/document.h>
#include <sqlite3.h>

void ProductController::getProducts(const drogon::HttpRequestPtr &req,
                                     std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    auto category = std::string(req->getParameter("category"));
    auto search = std::string(req->getParameter("search"));
    int page = req->getParameter("page").empty() ? 1 : std::stoi(std::string(req->getParameter("page")));
    int limit = req->getParameter("limit").empty() ? 20 : std::stoi(std::string(req->getParameter("limit")));
    int skip = (page - 1) * limit;

    auto* db = Database::getInstance().getConnection();
    std::string sql = "SELECT id, name, description, points_required, category, stock_quantity, status, created_at FROM products WHERE status = 'active'";
    if (!category.empty()) sql += " AND category = ?";
    if (!search.empty()) sql += " AND (name LIKE ? OR description LIKE ?)";
    sql += " LIMIT ? OFFSET ?";

    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, sql.c_str(), -1, &stmt, nullptr);

    int idx = 1;
    if (!category.empty()) sqlite3_bind_text(stmt, idx++, category.c_str(), -1, SQLITE_TRANSIENT);
    if (!search.empty()) {
        std::string pattern = "%" + search + "%";
        sqlite3_bind_text(stmt, idx++, pattern.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_bind_text(stmt, idx++, pattern.c_str(), -1, SQLITE_TRANSIENT);
    }
    sqlite3_bind_int(stmt, idx++, limit);
    sqlite3_bind_int(stmt, idx++, skip);

    rapidjson::Document data(rapidjson::kObjectType);
    auto& a = data.GetAllocator();
    rapidjson::Value products(rapidjson::kArrayType);

    while (sqlite3_step(stmt) == SQLITE_ROW) {
        rapidjson::Value p(rapidjson::kObjectType);
        p.AddMember("id", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 0)), a), a);
        p.AddMember("name", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 1)), a), a);
        auto desc = sqlite3_column_text(stmt, 2);
        p.AddMember("description", desc ? rapidjson::Value(reinterpret_cast<const char*>(desc), a) : rapidjson::Value(rapidjson::kNullType), a);
        p.AddMember("points_required", sqlite3_column_int(stmt, 3), a);
        p.AddMember("category", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 4)), a), a);
        p.AddMember("stock_quantity", sqlite3_column_int(stmt, 5), a);
        p.AddMember("status", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 6)), a), a);
        p.AddMember("created_at", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 7)), a), a);
        products.PushBack(p, a);
    }
    sqlite3_finalize(stmt);

    data.AddMember("products", products, a);
    rapidjson::Value pagination(rapidjson::kObjectType);
    pagination.AddMember("page", page, a);
    pagination.AddMember("limit", limit, a);
    pagination.AddMember("total", static_cast<int>(data["products"].GetArray().Size()), a);
    data.AddMember("pagination", pagination, a);

    callback(JsonHelper::successResponseWithData(data));
}

void ProductController::getProduct(const drogon::HttpRequestPtr &req,
                                    std::function<void(const drogon::HttpResponsePtr &)> &&callback, std::string id) {
    auto* db = Database::getInstance().getConnection();
    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, "SELECT id, name, description, points_required, category, stock_quantity, status, created_at, updated_at FROM products WHERE id = ?", -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, id.c_str(), -1, SQLITE_TRANSIENT);

    if (sqlite3_step(stmt) != SQLITE_ROW) {
        sqlite3_finalize(stmt);
        callback(JsonHelper::errorResponse("产品不存在", drogon::k404NotFound));
        return;
    }

    auto user = getCurrentUser(req);
    std::string status = reinterpret_cast<const char*>(sqlite3_column_text(stmt, 6));
    if (user.role != "admin" && status != "active") {
        sqlite3_finalize(stmt);
        callback(JsonHelper::errorResponse("产品不存在", drogon::k404NotFound));
        return;
    }

    rapidjson::Document data(rapidjson::kObjectType);
    auto& a = data.GetAllocator();
    rapidjson::Value p(rapidjson::kObjectType);
    p.AddMember("id", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 0)), a), a);
    p.AddMember("name", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 1)), a), a);
    auto desc = sqlite3_column_text(stmt, 2);
    p.AddMember("description", desc ? rapidjson::Value(reinterpret_cast<const char*>(desc), a) : rapidjson::Value(rapidjson::kNullType), a);
    p.AddMember("points_required", sqlite3_column_int(stmt, 3), a);
    p.AddMember("category", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 4)), a), a);
    p.AddMember("stock_quantity", sqlite3_column_int(stmt, 5), a);
    p.AddMember("status", rapidjson::Value(status.c_str(), a), a);
    p.AddMember("created_at", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 7)), a), a);
    p.AddMember("updated_at", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 8)), a), a);
    data.AddMember("product", p, a);
    sqlite3_finalize(stmt);

    callback(JsonHelper::successResponseWithData(data));
}

void ProductController::createProduct(const drogon::HttpRequestPtr &req,
                                       std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    rapidjson::Document body;
    if (!JsonHelper::parseRequestBody(req, body)) {
        callback(JsonHelper::errorResponse("无效的请求体"));
        return;
    }

    auto* db = Database::getInstance().getConnection();
    std::string id = UuidGenerator::generate();
    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, "INSERT INTO products (id, name, description, points_required, category, stock_quantity, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 'active', datetime('now'), datetime('now'))", -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, id.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_bind_text(stmt, 2, body["name"].GetString(), -1, SQLITE_TRANSIENT);
    sqlite3_bind_text(stmt, 3, body.HasMember("description") ? body["description"].GetString() : "", -1, SQLITE_TRANSIENT);
    sqlite3_bind_int(stmt, 4, body["points_required"].GetInt());
    sqlite3_bind_text(stmt, 5, body["category"].GetString(), -1, SQLITE_TRANSIENT);
    sqlite3_bind_int(stmt, 6, body.HasMember("stock_quantity") ? body["stock_quantity"].GetInt() : 0);
    int rc = sqlite3_step(stmt);
    sqlite3_finalize(stmt);

    if (rc != SQLITE_DONE) {
        callback(JsonHelper::errorResponse("产品创建失败: " + std::string(sqlite3_errmsg(db)), drogon::k500InternalServerError));
        return;
    }

    rapidjson::Document data(rapidjson::kObjectType);
    auto& a = data.GetAllocator();
    rapidjson::Value p(rapidjson::kObjectType);
    p.AddMember("id", rapidjson::Value(id.c_str(), a), a);
    p.AddMember("name", rapidjson::Value(body["name"].GetString(), a), a);
    p.AddMember("points_required", body["points_required"].GetInt(), a);
    p.AddMember("category", rapidjson::Value(body["category"].GetString(), a), a);
    p.AddMember("status", "active", a);
    data.AddMember("product", p, a);

    callback(JsonHelper::successResponseWithData(data, "产品创建成功"));
}

void ProductController::updateProduct(const drogon::HttpRequestPtr &req,
                                       std::function<void(const drogon::HttpResponsePtr &)> &&callback, std::string id) {
    rapidjson::Document body;
    if (!JsonHelper::parseRequestBody(req, body)) {
        callback(JsonHelper::errorResponse("无效的请求体"));
        return;
    }

    auto* db = Database::getInstance().getConnection();
    // 构建动态 UPDATE SQL
    std::string sql = "UPDATE products SET updated_at = datetime('now')";
    if (body.HasMember("name")) sql += ", name = '" + std::string(body["name"].GetString()) + "'";
    if (body.HasMember("description")) sql += ", description = '" + std::string(body["description"].GetString()) + "'";
    if (body.HasMember("points_required")) sql += ", points_required = " + std::to_string(body["points_required"].GetInt());
    if (body.HasMember("category")) sql += ", category = '" + std::string(body["category"].GetString()) + "'";
    if (body.HasMember("stock_quantity")) sql += ", stock_quantity = " + std::to_string(body["stock_quantity"].GetInt());
    if (body.HasMember("status")) sql += ", status = '" + std::string(body["status"].GetString()) + "'";
    sql += " WHERE id = ?";

    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, sql.c_str(), -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, id.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_step(stmt);
    int changes = sqlite3_changes(db);
    sqlite3_finalize(stmt);

    if (changes == 0) {
        callback(JsonHelper::errorResponse("产品不存在", drogon::k404NotFound));
        return;
    }

    callback(JsonHelper::successResponse("产品更新成功"));
}

void ProductController::deleteProduct(const drogon::HttpRequestPtr &req,
                                       std::function<void(const drogon::HttpResponsePtr &)> &&callback, std::string id) {
    auto* db = Database::getInstance().getConnection();
    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, "UPDATE products SET status = 'inactive', deleted_at = datetime('now') WHERE id = ?", -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, id.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_step(stmt);
    int changes = sqlite3_changes(db);
    sqlite3_finalize(stmt);

    if (changes == 0) {
        callback(JsonHelper::errorResponse("产品不存在", drogon::k404NotFound));
        return;
    }
    callback(JsonHelper::successResponse("产品删除成功"));
}

void ProductController::getCategories(const drogon::HttpRequestPtr &req,
                                       std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    auto* db = Database::getInstance().getConnection();
    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, "SELECT DISTINCT category FROM products WHERE status = 'active' ORDER BY category", -1, &stmt, nullptr);

    rapidjson::Document data(rapidjson::kObjectType);
    auto& a = data.GetAllocator();
    rapidjson::Value categories(rapidjson::kArrayType);
    while (sqlite3_step(stmt) == SQLITE_ROW) {
        rapidjson::Value catObj(rapidjson::kObjectType);
        catObj.AddMember("name", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 0)), a), a);
        categories.PushBack(catObj, a);
    }
    sqlite3_finalize(stmt);
    data.AddMember("categories", categories, a);

    callback(JsonHelper::successResponseWithData(data));
}
