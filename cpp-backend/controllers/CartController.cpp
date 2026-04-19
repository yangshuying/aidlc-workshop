#include "controllers/CartController.h"
#include "middleware/JwtFilter.h"
#include "utils/JsonHelper.h"
#include "utils/UuidGenerator.h"
#include "repositories/Database.h"
#include <sqlite3.h>

// 辅助: 确保用户有购物车，返回 cart_id
static std::string ensureCart(sqlite3* db, const std::string& userId) {
    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, "SELECT id FROM shopping_carts WHERE user_id = ?", -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, userId.c_str(), -1, SQLITE_TRANSIENT);
    std::string cartId;
    if (sqlite3_step(stmt) == SQLITE_ROW) {
        cartId = reinterpret_cast<const char*>(sqlite3_column_text(stmt, 0));
    }
    sqlite3_finalize(stmt);

    if (cartId.empty()) {
        cartId = UuidGenerator::generate();
        sqlite3_prepare_v2(db, "INSERT INTO shopping_carts (id, user_id, created_at, updated_at) VALUES (?, ?, datetime('now'), datetime('now'))", -1, &stmt, nullptr);
        sqlite3_bind_text(stmt, 1, cartId.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_bind_text(stmt, 2, userId.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_step(stmt);
        sqlite3_finalize(stmt);
    }
    return cartId;
}

void CartController::getCart(const drogon::HttpRequestPtr &req,
                              std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    auto user = getCurrentUser(req);
    auto* db = Database::getInstance().getConnection();
    std::string cartId = ensureCart(db, user.user_id);

    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, R"(
        SELECT ci.product_id, p.name, ci.points_per_item, ci.quantity,
               ci.points_per_item * ci.quantity as total_points, p.stock_quantity, ci.added_at
        FROM cart_items ci JOIN products p ON ci.product_id = p.id
        WHERE ci.cart_id = ?
    )", -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, cartId.c_str(), -1, SQLITE_TRANSIENT);

    rapidjson::Document data(rapidjson::kObjectType);
    auto& a = data.GetAllocator();
    rapidjson::Value items(rapidjson::kArrayType);
    int totalItems = 0, totalPoints = 0;

    while (sqlite3_step(stmt) == SQLITE_ROW) {
        rapidjson::Value item(rapidjson::kObjectType);
        item.AddMember("product_id", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 0)), a), a);
        item.AddMember("product_name", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 1)), a), a);
        item.AddMember("points_per_item", sqlite3_column_int(stmt, 2), a);
        int qty = sqlite3_column_int(stmt, 3);
        item.AddMember("quantity", qty, a);
        int tp = sqlite3_column_int(stmt, 4);
        item.AddMember("total_points", tp, a);
        item.AddMember("stock_available", sqlite3_column_int(stmt, 5), a);
        item.AddMember("added_at", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 6)), a), a);
        items.PushBack(item, a);
        totalItems += qty;
        totalPoints += tp;
    }
    sqlite3_finalize(stmt);

    data.AddMember("items", items, a);
    rapidjson::Value summary(rapidjson::kObjectType);
    summary.AddMember("total_items", totalItems, a);
    summary.AddMember("total_points", totalPoints, a);
    summary.AddMember("item_count", static_cast<int>(data["items"].GetArray().Size()), a);
    data.AddMember("summary", summary, a);

    callback(JsonHelper::successResponseWithData(data));
}

void CartController::addToCart(const drogon::HttpRequestPtr &req,
                                std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    auto user = getCurrentUser(req);
    rapidjson::Document body;
    if (!JsonHelper::parseRequestBody(req, body) || !body.HasMember("product_id")) {
        callback(JsonHelper::errorResponse("请提供 product_id"));
        return;
    }

    std::string productId = body["product_id"].GetString();
    int quantity = body.HasMember("quantity") ? body["quantity"].GetInt() : 1;
    if (quantity <= 0) {
        callback(JsonHelper::errorResponse("数量必须大于0"));
        return;
    }

    auto* db = Database::getInstance().getConnection();

    // 检查产品是否存在且活跃
    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, "SELECT points_required FROM products WHERE id = ? AND status = 'active'", -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, productId.c_str(), -1, SQLITE_TRANSIENT);
    if (sqlite3_step(stmt) != SQLITE_ROW) {
        sqlite3_finalize(stmt);
        callback(JsonHelper::errorResponse("产品不存在", drogon::k404NotFound));
        return;
    }
    int pointsRequired = sqlite3_column_int(stmt, 0);
    sqlite3_finalize(stmt);

    std::string cartId = ensureCart(db, user.user_id);

    // 检查是否已在购物车中
    sqlite3_prepare_v2(db, "SELECT id, quantity FROM cart_items WHERE cart_id = ? AND product_id = ?", -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, cartId.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_bind_text(stmt, 2, productId.c_str(), -1, SQLITE_TRANSIENT);

    if (sqlite3_step(stmt) == SQLITE_ROW) {
        // 已存在，更新数量
        std::string itemId = reinterpret_cast<const char*>(sqlite3_column_text(stmt, 0));
        int existingQty = sqlite3_column_int(stmt, 1);
        sqlite3_finalize(stmt);

        sqlite3_prepare_v2(db, "UPDATE cart_items SET quantity = ? WHERE id = ?", -1, &stmt, nullptr);
        sqlite3_bind_int(stmt, 1, existingQty + quantity);
        sqlite3_bind_text(stmt, 2, itemId.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_step(stmt);
        sqlite3_finalize(stmt);
    } else {
        sqlite3_finalize(stmt);
        // 新增
        std::string itemId = UuidGenerator::generate();
        sqlite3_prepare_v2(db, "INSERT INTO cart_items (id, cart_id, product_id, quantity, points_per_item, added_at) VALUES (?, ?, ?, ?, ?, datetime('now'))", -1, &stmt, nullptr);
        sqlite3_bind_text(stmt, 1, itemId.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_bind_text(stmt, 2, cartId.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_bind_text(stmt, 3, productId.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_bind_int(stmt, 4, quantity);
        sqlite3_bind_int(stmt, 5, pointsRequired);
        sqlite3_step(stmt);
        sqlite3_finalize(stmt);
    }

    callback(JsonHelper::successResponse("商品已添加到购物车"));
}

void CartController::updateCartItem(const drogon::HttpRequestPtr &req,
                                     std::function<void(const drogon::HttpResponsePtr &)> &&callback, std::string productId) {
    auto user = getCurrentUser(req);
    rapidjson::Document body;
    if (!JsonHelper::parseRequestBody(req, body) || !body.HasMember("quantity")) {
        callback(JsonHelper::errorResponse("请提供 quantity"));
        return;
    }
    int quantity = body["quantity"].GetInt();
    if (quantity < 0) {
        callback(JsonHelper::errorResponse("数量不能为负数"));
        return;
    }

    auto* db = Database::getInstance().getConnection();
    std::string cartId = ensureCart(db, user.user_id);

    if (quantity == 0) {
        sqlite3_stmt* stmt;
        sqlite3_prepare_v2(db, "DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?", -1, &stmt, nullptr);
        sqlite3_bind_text(stmt, 1, cartId.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_bind_text(stmt, 2, productId.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_step(stmt);
        sqlite3_finalize(stmt);
        callback(JsonHelper::successResponse("商品已从购物车移除"));
    } else {
        sqlite3_stmt* stmt;
        sqlite3_prepare_v2(db, "UPDATE cart_items SET quantity = ? WHERE cart_id = ? AND product_id = ?", -1, &stmt, nullptr);
        sqlite3_bind_int(stmt, 1, quantity);
        sqlite3_bind_text(stmt, 2, cartId.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_bind_text(stmt, 3, productId.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_step(stmt);
        sqlite3_finalize(stmt);
        callback(JsonHelper::successResponse("购物车已更新"));
    }
}

void CartController::removeFromCart(const drogon::HttpRequestPtr &req,
                                     std::function<void(const drogon::HttpResponsePtr &)> &&callback, std::string productId) {
    auto user = getCurrentUser(req);
    auto* db = Database::getInstance().getConnection();
    std::string cartId = ensureCart(db, user.user_id);

    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, "DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?", -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, cartId.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_bind_text(stmt, 2, productId.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_step(stmt);
    int changes = sqlite3_changes(db);
    sqlite3_finalize(stmt);

    if (changes == 0) {
        callback(JsonHelper::errorResponse("购物车商品不存在", drogon::k404NotFound));
        return;
    }
    callback(JsonHelper::successResponse("商品已从购物车移除"));
}

void CartController::clearCart(const drogon::HttpRequestPtr &req,
                                std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    auto user = getCurrentUser(req);
    auto* db = Database::getInstance().getConnection();
    std::string cartId = ensureCart(db, user.user_id);

    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, "DELETE FROM cart_items WHERE cart_id = ?", -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, cartId.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_step(stmt);
    sqlite3_finalize(stmt);

    callback(JsonHelper::successResponse("购物车已清空"));
}
