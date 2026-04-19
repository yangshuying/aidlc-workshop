#pragma once
#include <sqlite3.h>
#include <string>
#include <stdexcept>

class Database {
public:
    static Database& getInstance();
    void initialize(const std::string& dbPath);
    sqlite3* getConnection();
    void beginTransaction();
    void commitTransaction();
    void rollbackTransaction();

private:
    Database() = default;
    ~Database();
    Database(const Database&) = delete;
    Database& operator=(const Database&) = delete;

    void createTables();
    void exec(const std::string& sql);

    sqlite3* db_ = nullptr;
    std::string currentTimestamp();
};
