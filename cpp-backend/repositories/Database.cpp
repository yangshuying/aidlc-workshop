#include "repositories/Database.h"
#include <iostream>
#include <ctime>
#include <iomanip>
#include <sstream>

Database& Database::getInstance() {
    static Database instance;
    return instance;
}

Database::~Database() {
    if (db_) sqlite3_close(db_);
}

void Database::initialize(const std::string& dbPath) {
    int rc = sqlite3_open(dbPath.c_str(), &db_);
    if (rc != SQLITE_OK) {
        throw std::runtime_error("无法打开数据库: " + std::string(sqlite3_errmsg(db_)));
    }
    // 启用 WAL 模式
    exec("PRAGMA journal_mode=WAL;");
    exec("PRAGMA foreign_keys=ON;");
    createTables();
}

sqlite3* Database::getConnection() { return db_; }

void Database::beginTransaction() { exec("BEGIN TRANSACTION;"); }
void Database::commitTransaction() { exec("COMMIT;"); }
void Database::rollbackTransaction() { exec("ROLLBACK;"); }

void Database::exec(const std::string& sql) {
    char* errMsg = nullptr;
    int rc = sqlite3_exec(db_, sql.c_str(), nullptr, nullptr, &errMsg);
    if (rc != SQLITE_OK) {
        std::string err = errMsg ? errMsg : "未知错误";
        sqlite3_free(errMsg);
        throw std::runtime_error("SQL 执行错误: " + err);
    }
}

void Database::createTables() {
    exec(R"(
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            cognito_user_id TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            full_name TEXT NOT NULL,
            department TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'employee',
            location TEXT,
            status TEXT DEFAULT 'active',
            password_hash TEXT,
            created_at TEXT DEFAULT (datetime('now')),
            updated_at TEXT DEFAULT (datetime('now')),
            deleted_at TEXT
        );
    )");
    exec(R"(
        CREATE TABLE IF NOT EXISTS credit_balances (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL REFERENCES users(id),
            current_balance INTEGER DEFAULT 100,
            total_earned INTEGER DEFAULT 100,
            total_spent INTEGER DEFAULT 0,
            updated_at TEXT DEFAULT (datetime('now'))
        );
    )");
    exec(R"(
        CREATE TABLE IF NOT EXISTS credit_transactions (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL REFERENCES users(id),
            transaction_type TEXT NOT NULL,
            amount INTEGER NOT NULL,
            balance_after INTEGER NOT NULL,
            reason TEXT NOT NULL,
            reference_id TEXT,
            reference_type TEXT,
            created_at TEXT DEFAULT (datetime('now'))
        );
    )");
    exec(R"(
        CREATE TABLE IF NOT EXISTS products (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT,
            points_required INTEGER NOT NULL,
            category TEXT NOT NULL,
            image_s3_path TEXT,
            stock_quantity INTEGER DEFAULT 0,
            status TEXT DEFAULT 'active',
            created_at TEXT DEFAULT (datetime('now')),
            updated_at TEXT DEFAULT (datetime('now')),
            deleted_at TEXT
        );
    )");
    exec(R"(
        CREATE TABLE IF NOT EXISTS shopping_carts (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL REFERENCES users(id),
            created_at TEXT DEFAULT (datetime('now')),
            updated_at TEXT DEFAULT (datetime('now'))
        );
    )");
    exec(R"(
        CREATE TABLE IF NOT EXISTS cart_items (
            id TEXT PRIMARY KEY,
            cart_id TEXT NOT NULL REFERENCES shopping_carts(id),
            product_id TEXT NOT NULL REFERENCES products(id),
            quantity INTEGER NOT NULL,
            points_per_item INTEGER NOT NULL,
            added_at TEXT DEFAULT (datetime('now'))
        );
    )");
    exec(R"(
        CREATE TABLE IF NOT EXISTS redemptions (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL REFERENCES users(id),
            total_points INTEGER NOT NULL,
            total_items INTEGER NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending',
            created_at TEXT DEFAULT (datetime('now')),
            updated_at TEXT DEFAULT (datetime('now'))
        );
    )");
    exec(R"(
        CREATE TABLE IF NOT EXISTS redemption_items (
            id TEXT PRIMARY KEY,
            redemption_id TEXT NOT NULL REFERENCES redemptions(id),
            product_id TEXT NOT NULL REFERENCES products(id),
            product_name TEXT NOT NULL,
            quantity INTEGER NOT NULL,
            points_per_item INTEGER NOT NULL,
            total_points INTEGER NOT NULL
        );
    )");
}
