#include "controllers/RedemptionController.h"
#include "middleware/JwtFilter.h"
#include "utils/JsonHelper.h"
#include "utils/UuidGenerator.h"
#include "repositories/Database.h"
#include <sqlite3.h>

void RedemptionController::createRedemption(const drogon::HttpRequestPtr &req,
                                             std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    auto user = getCurrentUser(req);
    auto& dbInst = Database::getInstance();
    auto* db = dbInst.getConnection();

    // 获取购物车
    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, "SELECT id FROM shopping_carts WHERE user_id = ?", -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, user.user_id.c_str(), -1, SQLITE_TRANSIENT);
    std::string cartId;
    if (sqlite3_step(stmt) == SQLITE_ROW) cartId = reinterpret_cast<const char*>(sqlite3_column_text(stmt, 0));
    sqlite3_finalize(stmt);

    if (cartId.empty()) { callback(JsonHelper::errorResponse("购物车为空")); return; }

    // 获取购物车项
    sqlite3_prepare_v2(db, "SELECT ci.product_id, p.name, ci.quantity, ci.points_per_item FROM cart_items ci JOIN products p ON ci.product_id = p.id WHERE ci.cart_id = ?", -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, cartId.c_str(), -1, SQLITE_TRANSIENT);

    struct Item { std::string productId, name; int qty, ppi; };
    std::vector<Item> items;
    int totalPoints = 0, totalItems = 0;
    while (sqlite3_step(stmt) == SQLITE_ROW) {
        Item it;
        it.productId = reinterpret_cast<const char*>(sqlite3_column_text(stmt, 0));
        it.name = reinterpret_cast<const char*>(sqlite3_column_text(stmt, 1));
        it.qty = sqlite3_column_int(stmt, 2);
        it.ppi = sqlite3_column_int(stmt, 3);
        totalPoints += it.qty * it.ppi;
        totalItems += it.qty;
        items.push_back(it);
    }
    sqlite3_finalize(stmt);

    if (items.empty()) { callback(JsonHelper::errorResponse("购物车为空")); return; }

    // 检查积分余额
    sqlite3_prepare_v2(db, "SELECT current_balance FROM credit_balances WHERE user_id = ?", -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, user.user_id.c_str(), -1, SQLITE_TRANSIENT);
    int balance = 0;
    if (sqlite3_step(stmt) == SQLITE_ROW) balance = sqlite3_column_int(stmt, 0);
    sqlite3_finalize(stmt);

    if (balance < totalPoints) { callback(JsonHelper::errorResponse("积分不足")); return; }

    // 开始事务
    dbInst.beginTransaction();
    try {
        std::string redemptionId = UuidGenerator::generate();

        // 创建兑换订单
        sqlite3_prepare_v2(db, "INSERT INTO redemptions (id, user_id, total_points, total_items, status, created_at, updated_at) VALUES (?, ?, ?, ?, 'pending', datetime('now'), datetime('now'))", -1, &stmt, nullptr);
        sqlite3_bind_text(stmt, 1, redemptionId.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_bind_text(stmt, 2, user.user_id.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_bind_int(stmt, 3, totalPoints);
        sqlite3_bind_int(stmt, 4, totalItems);
        sqlite3_step(stmt); sqlite3_finalize(stmt);

        // 创建兑换项
        for (auto& it : items) {
            std::string itemId = UuidGenerator::generate();
            sqlite3_prepare_v2(db, "INSERT INTO redemption_items (id, redemption_id, product_id, product_name, quantity, points_per_item, total_points) VALUES (?, ?, ?, ?, ?, ?, ?)", -1, &stmt, nullptr);
            sqlite3_bind_text(stmt, 1, itemId.c_str(), -1, SQLITE_TRANSIENT);
            sqlite3_bind_text(stmt, 2, redemptionId.c_str(), -1, SQLITE_TRANSIENT);
            sqlite3_bind_text(stmt, 3, it.productId.c_str(), -1, SQLITE_TRANSIENT);
            sqlite3_bind_text(stmt, 4, it.name.c_str(), -1, SQLITE_TRANSIENT);
            sqlite3_bind_int(stmt, 5, it.qty);
            sqlite3_bind_int(stmt, 6, it.ppi);
            sqlite3_bind_int(stmt, 7, it.qty * it.ppi);
            sqlite3_step(stmt); sqlite3_finalize(stmt);
        }

        // 扣除积分
        int newBalance = balance - totalPoints;
        sqlite3_prepare_v2(db, "UPDATE credit_balances SET current_balance = ?, total_spent = total_spent + ?, updated_at = datetime('now') WHERE user_id = ?", -1, &stmt, nullptr);
        sqlite3_bind_int(stmt, 1, newBalance);
        sqlite3_bind_int(stmt, 2, totalPoints);
        sqlite3_bind_text(stmt, 3, user.user_id.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_step(stmt); sqlite3_finalize(stmt);

        // 记录积分交易
        std::string txId = UuidGenerator::generate();
        sqlite3_prepare_v2(db, "INSERT INTO credit_transactions (id, user_id, transaction_type, amount, balance_after, reason, reference_id, reference_type, created_at) VALUES (?, ?, 'spend', ?, ?, '积分兑换', ?, 'redemption', datetime('now'))", -1, &stmt, nullptr);
        sqlite3_bind_text(stmt, 1, txId.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_bind_text(stmt, 2, user.user_id.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_bind_int(stmt, 3, -totalPoints);
        sqlite3_bind_int(stmt, 4, newBalance);
        sqlite3_bind_text(stmt, 5, redemptionId.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_step(stmt); sqlite3_finalize(stmt);

        // 清空购物车
        sqlite3_prepare_v2(db, "DELETE FROM cart_items WHERE cart_id = ?", -1, &stmt, nullptr);
        sqlite3_bind_text(stmt, 1, cartId.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_step(stmt); sqlite3_finalize(stmt);

        dbInst.commitTransaction();

        rapidjson::Document data(rapidjson::kObjectType);
        auto& a = data.GetAllocator();
        rapidjson::Value r(rapidjson::kObjectType);
        r.AddMember("id", rapidjson::Value(redemptionId.c_str(), a), a);
        r.AddMember("total_points", totalPoints, a);
        r.AddMember("total_items", totalItems, a);
        r.AddMember("status", "pending", a);
        data.AddMember("redemption", r, a);
        callback(JsonHelper::successResponseWithData(data, "兑换订单创建成功"));
    } catch (...) {
        dbInst.rollbackTransaction();
        callback(JsonHelper::errorResponse("兑换失败", drogon::k500InternalServerError));
    }
}

void RedemptionController::getRedemptions(const drogon::HttpRequestPtr &req,
                                           std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    auto user = getCurrentUser(req);
    auto* db = Database::getInstance().getConnection();
    int page = req->getParameter("page").empty() ? 1 : std::stoi(std::string(req->getParameter("page")));
    int limit = req->getParameter("limit").empty() ? 20 : std::stoi(std::string(req->getParameter("limit")));
    auto status = std::string(req->getParameter("status"));

    std::string sql = "SELECT id, total_points, total_items, status, created_at, updated_at FROM redemptions WHERE user_id = ?";
    if (!status.empty()) sql += " AND status = ?";
    sql += " ORDER BY created_at DESC LIMIT ? OFFSET ?";

    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, sql.c_str(), -1, &stmt, nullptr);
    int idx = 1;
    sqlite3_bind_text(stmt, idx++, user.user_id.c_str(), -1, SQLITE_TRANSIENT);
    if (!status.empty()) sqlite3_bind_text(stmt, idx++, status.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_bind_int(stmt, idx++, limit);
    sqlite3_bind_int(stmt, idx++, (page - 1) * limit);

    rapidjson::Document data(rapidjson::kObjectType);
    auto& a = data.GetAllocator();
    rapidjson::Value redemptions(rapidjson::kArrayType);
    while (sqlite3_step(stmt) == SQLITE_ROW) {
        rapidjson::Value r(rapidjson::kObjectType);
        r.AddMember("id", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 0)), a), a);
        r.AddMember("total_points", sqlite3_column_int(stmt, 1), a);
        r.AddMember("total_items", sqlite3_column_int(stmt, 2), a);
        r.AddMember("status", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 3)), a), a);
        r.AddMember("created_at", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 4)), a), a);
        r.AddMember("updated_at", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 5)), a), a);
        redemptions.PushBack(r, a);
    }
    sqlite3_finalize(stmt);
    data.AddMember("redemptions", redemptions, a);

    rapidjson::Value pagination(rapidjson::kObjectType);
    pagination.AddMember("page", page, a);
    pagination.AddMember("limit", limit, a);
    pagination.AddMember("total", static_cast<int>(data["redemptions"].GetArray().Size()), a);
    data.AddMember("pagination", pagination, a);

    callback(JsonHelper::successResponseWithData(data));
}

void RedemptionController::getRedemptionDetails(const drogon::HttpRequestPtr &req,
                                                  std::function<void(const drogon::HttpResponsePtr &)> &&callback, std::string id) {
    // 简化实现 - 返回兑换订单和项目
    auto* db = Database::getInstance().getConnection();
    auto user = getCurrentUser(req);
    sqlite3_stmt* stmt;

    sqlite3_prepare_v2(db, "SELECT id, user_id, total_points, total_items, status, created_at, updated_at FROM redemptions WHERE id = ?", -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, id.c_str(), -1, SQLITE_TRANSIENT);
    if (sqlite3_step(stmt) != SQLITE_ROW) { sqlite3_finalize(stmt); callback(JsonHelper::errorResponse("兑换订单不存在", drogon::k404NotFound)); return; }

    std::string userId = reinterpret_cast<const char*>(sqlite3_column_text(stmt, 1));
    if (user.role != "admin" && user.user_id != userId) { sqlite3_finalize(stmt); callback(JsonHelper::errorResponse("无权查看此订单", drogon::k403Forbidden)); return; }

    rapidjson::Document data(rapidjson::kObjectType);
    auto& a = data.GetAllocator();
    rapidjson::Value r(rapidjson::kObjectType);
    r.AddMember("id", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 0)), a), a);
    r.AddMember("user_id", rapidjson::Value(userId.c_str(), a), a);
    r.AddMember("total_points", sqlite3_column_int(stmt, 2), a);
    r.AddMember("total_items", sqlite3_column_int(stmt, 3), a);
    r.AddMember("status", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 4)), a), a);
    r.AddMember("created_at", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 5)), a), a);
    r.AddMember("updated_at", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 6)), a), a);
    data.AddMember("redemption", r, a);
    sqlite3_finalize(stmt);

    callback(JsonHelper::successResponseWithData(data));
}

void RedemptionController::confirmRedemption(const drogon::HttpRequestPtr &req,
                                              std::function<void(const drogon::HttpResponsePtr &)> &&callback, std::string id) {
    auto* db = Database::getInstance().getConnection();
    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, "UPDATE redemptions SET status = 'confirmed', updated_at = datetime('now') WHERE id = ? AND status = 'pending'", -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, id.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_step(stmt);
    int changes = sqlite3_changes(db);
    sqlite3_finalize(stmt);
    if (changes == 0) { callback(JsonHelper::errorResponse("兑换订单不存在", drogon::k404NotFound)); return; }

    rapidjson::Document data(rapidjson::kObjectType);
    auto& a = data.GetAllocator();
    rapidjson::Value r(rapidjson::kObjectType);
    r.AddMember("id", rapidjson::Value(id.c_str(), a), a);
    r.AddMember("status", "confirmed", a);
    data.AddMember("redemption", r, a);
    callback(JsonHelper::successResponseWithData(data, "兑换订单已确认"));
}

void RedemptionController::cancelRedemption(const drogon::HttpRequestPtr &req,
                                             std::function<void(const drogon::HttpResponsePtr &)> &&callback, std::string id) {
    auto user = getCurrentUser(req);
    auto& dbInst = Database::getInstance();
    auto* db = dbInst.getConnection();
    sqlite3_stmt* stmt;

    // 查询订单
    sqlite3_prepare_v2(db, "SELECT user_id, total_points, status FROM redemptions WHERE id = ?", -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, id.c_str(), -1, SQLITE_TRANSIENT);
    if (sqlite3_step(stmt) != SQLITE_ROW) { sqlite3_finalize(stmt); callback(JsonHelper::errorResponse("兑换订单不存在", drogon::k404NotFound)); return; }

    std::string ownerId = reinterpret_cast<const char*>(sqlite3_column_text(stmt, 0));
    int totalPoints = sqlite3_column_int(stmt, 1);
    std::string status = reinterpret_cast<const char*>(sqlite3_column_text(stmt, 2));
    sqlite3_finalize(stmt);

    if (user.role != "admin" && user.user_id != ownerId) { callback(JsonHelper::errorResponse("无权取消此订单", drogon::k403Forbidden)); return; }
    if (status != "pending") { callback(JsonHelper::errorResponse("只能取消待处理的订单")); return; }

    dbInst.beginTransaction();
    try {
        // 更新状态
        sqlite3_prepare_v2(db, "UPDATE redemptions SET status = 'cancelled', updated_at = datetime('now') WHERE id = ?", -1, &stmt, nullptr);
        sqlite3_bind_text(stmt, 1, id.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_step(stmt); sqlite3_finalize(stmt);

        // 退还积分
        sqlite3_prepare_v2(db, "UPDATE credit_balances SET current_balance = current_balance + ?, total_spent = total_spent - ?, updated_at = datetime('now') WHERE user_id = ?", -1, &stmt, nullptr);
        sqlite3_bind_int(stmt, 1, totalPoints);
        sqlite3_bind_int(stmt, 2, totalPoints);
        sqlite3_bind_text(stmt, 3, ownerId.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_step(stmt); sqlite3_finalize(stmt);

        // 查询新余额
        sqlite3_prepare_v2(db, "SELECT current_balance FROM credit_balances WHERE user_id = ?", -1, &stmt, nullptr);
        sqlite3_bind_text(stmt, 1, ownerId.c_str(), -1, SQLITE_TRANSIENT);
        int newBalance = 0;
        if (sqlite3_step(stmt) == SQLITE_ROW) newBalance = sqlite3_column_int(stmt, 0);
        sqlite3_finalize(stmt);

        // 记录交易
        std::string txId = UuidGenerator::generate();
        sqlite3_prepare_v2(db, "INSERT INTO credit_transactions (id, user_id, transaction_type, amount, balance_after, reason, reference_id, reference_type, created_at) VALUES (?, ?, 'earn', ?, ?, '兑换取消退还', ?, 'redemption', datetime('now'))", -1, &stmt, nullptr);
        sqlite3_bind_text(stmt, 1, txId.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_bind_text(stmt, 2, ownerId.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_bind_int(stmt, 3, totalPoints);
        sqlite3_bind_int(stmt, 4, newBalance);
        sqlite3_bind_text(stmt, 5, id.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_step(stmt); sqlite3_finalize(stmt);

        dbInst.commitTransaction();

        rapidjson::Document data(rapidjson::kObjectType);
        auto& a = data.GetAllocator();
        rapidjson::Value r(rapidjson::kObjectType);
        r.AddMember("id", rapidjson::Value(id.c_str(), a), a);
        r.AddMember("status", "cancelled", a);
        data.AddMember("redemption", r, a);
        callback(JsonHelper::successResponseWithData(data, "兑换订单已取消"));
    } catch (...) {
        dbInst.rollbackTransaction();
        callback(JsonHelper::errorResponse("取消失败", drogon::k500InternalServerError));
    }
}

void RedemptionController::getCreditBalance(const drogon::HttpRequestPtr &req,
                                             std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    auto user = getCurrentUser(req);
    auto* db = Database::getInstance().getConnection();
    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, "SELECT current_balance, total_earned, total_spent FROM credit_balances WHERE user_id = ?", -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, user.user_id.c_str(), -1, SQLITE_TRANSIENT);

    rapidjson::Document data(rapidjson::kObjectType);
    auto& a = data.GetAllocator();
    rapidjson::Value summary(rapidjson::kObjectType);
    if (sqlite3_step(stmt) == SQLITE_ROW) {
        summary.AddMember("current_balance", sqlite3_column_int(stmt, 0), a);
        summary.AddMember("total_earned", sqlite3_column_int(stmt, 1), a);
        summary.AddMember("total_spent", sqlite3_column_int(stmt, 2), a);
    } else {
        summary.AddMember("current_balance", 0, a);
        summary.AddMember("total_earned", 0, a);
        summary.AddMember("total_spent", 0, a);
    }
    sqlite3_finalize(stmt);
    data.AddMember("credit_summary", summary, a);
    callback(JsonHelper::successResponseWithData(data));
}

void RedemptionController::getCreditTransactions(const drogon::HttpRequestPtr &req,
                                                  std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    auto user = getCurrentUser(req);
    auto* db = Database::getInstance().getConnection();
    int page = req->getParameter("page").empty() ? 1 : std::stoi(std::string(req->getParameter("page")));
    int limit = req->getParameter("limit").empty() ? 20 : std::stoi(std::string(req->getParameter("limit")));
    auto txType = std::string(req->getParameter("transaction_type"));

    std::string sql = "SELECT id, transaction_type, amount, balance_after, reason, created_at FROM credit_transactions WHERE user_id = ?";
    if (!txType.empty()) sql += " AND transaction_type = ?";
    sql += " ORDER BY created_at DESC LIMIT ? OFFSET ?";

    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, sql.c_str(), -1, &stmt, nullptr);
    int idx = 1;
    sqlite3_bind_text(stmt, idx++, user.user_id.c_str(), -1, SQLITE_TRANSIENT);
    if (!txType.empty()) sqlite3_bind_text(stmt, idx++, txType.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_bind_int(stmt, idx++, limit);
    sqlite3_bind_int(stmt, idx++, (page - 1) * limit);

    rapidjson::Document data(rapidjson::kObjectType);
    auto& a = data.GetAllocator();
    rapidjson::Value transactions(rapidjson::kArrayType);
    while (sqlite3_step(stmt) == SQLITE_ROW) {
        rapidjson::Value t(rapidjson::kObjectType);
        t.AddMember("id", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 0)), a), a);
        t.AddMember("transaction_type", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 1)), a), a);
        t.AddMember("amount", sqlite3_column_int(stmt, 2), a);
        t.AddMember("balance_after", sqlite3_column_int(stmt, 3), a);
        t.AddMember("reason", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 4)), a), a);
        t.AddMember("created_at", rapidjson::Value(reinterpret_cast<const char*>(sqlite3_column_text(stmt, 5)), a), a);
        transactions.PushBack(t, a);
    }
    sqlite3_finalize(stmt);
    data.AddMember("transactions", transactions, a);

    rapidjson::Value pagination(rapidjson::kObjectType);
    pagination.AddMember("page", page, a);
    pagination.AddMember("limit", limit, a);
    pagination.AddMember("total", static_cast<int>(data["transactions"].GetArray().Size()), a);
    data.AddMember("pagination", pagination, a);
    callback(JsonHelper::successResponseWithData(data));
}

void RedemptionController::adjustCredits(const drogon::HttpRequestPtr &req,
                                          std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    auto admin = getCurrentUser(req);
    rapidjson::Document body;
    if (!JsonHelper::parseRequestBody(req, body)) { callback(JsonHelper::errorResponse("无效的请求体")); return; }

    std::string userId = body["user_id"].GetString();
    int amount = body["amount"].GetInt();
    std::string reason = body["reason"].GetString();

    auto& dbInst = Database::getInstance();
    auto* db = dbInst.getConnection();
    sqlite3_stmt* stmt;

    sqlite3_prepare_v2(db, "SELECT current_balance FROM credit_balances WHERE user_id = ?", -1, &stmt, nullptr);
    sqlite3_bind_text(stmt, 1, userId.c_str(), -1, SQLITE_TRANSIENT);
    if (sqlite3_step(stmt) != SQLITE_ROW) { sqlite3_finalize(stmt); callback(JsonHelper::errorResponse("用户不存在", drogon::k404NotFound)); return; }
    int balance = sqlite3_column_int(stmt, 0);
    sqlite3_finalize(stmt);

    int newBalance = balance + amount;

    dbInst.beginTransaction();
    try {
        sqlite3_prepare_v2(db, "UPDATE credit_balances SET current_balance = ?, total_earned = CASE WHEN ? > 0 THEN total_earned + ? ELSE total_earned END, updated_at = datetime('now') WHERE user_id = ?", -1, &stmt, nullptr);
        sqlite3_bind_int(stmt, 1, newBalance);
        sqlite3_bind_int(stmt, 2, amount);
        sqlite3_bind_int(stmt, 3, amount);
        sqlite3_bind_text(stmt, 4, userId.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_step(stmt); sqlite3_finalize(stmt);

        std::string txId = UuidGenerator::generate();
        sqlite3_prepare_v2(db, "INSERT INTO credit_transactions (id, user_id, transaction_type, amount, balance_after, reason, created_at) VALUES (?, ?, 'adjust', ?, ?, ?, datetime('now'))", -1, &stmt, nullptr);
        sqlite3_bind_text(stmt, 1, txId.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_bind_text(stmt, 2, userId.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_bind_int(stmt, 3, amount);
        sqlite3_bind_int(stmt, 4, newBalance);
        sqlite3_bind_text(stmt, 5, reason.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_step(stmt); sqlite3_finalize(stmt);

        dbInst.commitTransaction();

        rapidjson::Document data(rapidjson::kObjectType);
        auto& a = data.GetAllocator();
        rapidjson::Value t(rapidjson::kObjectType);
        t.AddMember("id", rapidjson::Value(txId.c_str(), a), a);
        t.AddMember("amount", amount, a);
        t.AddMember("balance_after", newBalance, a);
        t.AddMember("reason", rapidjson::Value(reason.c_str(), a), a);
        data.AddMember("transaction", t, a);
        callback(JsonHelper::successResponseWithData(data, "积分调整成功"));
    } catch (...) {
        dbInst.rollbackTransaction();
        callback(JsonHelper::errorResponse("积分调整失败", drogon::k500InternalServerError));
    }
}
